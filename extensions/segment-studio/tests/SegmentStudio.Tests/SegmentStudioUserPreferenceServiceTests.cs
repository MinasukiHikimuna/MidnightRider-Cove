using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using SegmentStudio;

namespace SegmentStudio.Tests;

public sealed class SegmentStudioUserPreferenceServiceTests
{
    [Fact]
    public async Task ModeDefaultsToBasicAndPersistsIndependentlyPerUser()
    {
        await using var fixture = await PreferenceFixture.CreateAsync();

        Assert.Equal("editor", await SegmentStudioUserPreferenceService.GetModeAsync(
            fixture.Context, userId: 11, CancellationToken.None));

        Assert.Equal("review", await SegmentStudioUserPreferenceService.SetModeAsync(
            fixture.Context, userId: 11, mode: "full", CancellationToken.None));

        Assert.Equal("review", await SegmentStudioUserPreferenceService.GetModeAsync(
            fixture.Context, userId: 11, CancellationToken.None));
        Assert.Equal("editor", await SegmentStudioUserPreferenceService.GetModeAsync(
            fixture.Context, userId: 12, CancellationToken.None));
    }

    [Fact]
    public async Task InvalidModeIsRejectedWithoutChangingTheStoredPreference()
    {
        await using var fixture = await PreferenceFixture.CreateAsync();
        await SegmentStudioUserPreferenceService.SetModeAsync(
            fixture.Context, userId: 11, mode: "full", CancellationToken.None);

        await Assert.ThrowsAsync<ArgumentException>(() =>
            SegmentStudioUserPreferenceService.SetModeAsync(
                fixture.Context, userId: 11, mode: "unexpected", CancellationToken.None));

        Assert.Equal("review", await SegmentStudioUserPreferenceService.GetModeAsync(
            fixture.Context, userId: 11, CancellationToken.None));
    }

    [Fact]
    public async Task PlayOnSelectIsOffUntilChosenAndKeptApartFromTheModeOnPostgreSql()
    {
        var connectionString = Environment.GetEnvironmentVariable("COVE__Postgres__ConnectionString")
            ?? Environment.GetEnvironmentVariable("DATABASE_URL");
        if (string.IsNullOrWhiteSpace(connectionString))
            return;

        var schema = $"segment_studio_preference_test_{Guid.NewGuid():N}";
        await using var admin = new Npgsql.NpgsqlConnection(connectionString);
        await admin.OpenAsync();
        await using (var createSchema = new Npgsql.NpgsqlCommand($"CREATE SCHEMA \"{schema}\"", admin))
            await createSchema.ExecuteNonQueryAsync();
        try
        {
            var builder = new Npgsql.NpgsqlConnectionStringBuilder(connectionString) { SearchPath = schema };
            await using var db = new PreferenceDbContext(
                new DbContextOptionsBuilder<PreferenceDbContext>().UseNpgsql(builder.ConnectionString).Options);
            // The table as the baseline migration creates it, then the real play-on-select migration.
            await db.Database.ExecuteSqlRawAsync("""
                CREATE TABLE segment_studio_user_preferences (
                    user_id integer NOT NULL PRIMARY KEY,
                    mode character varying(32) DEFAULT 'editor'::character varying NOT NULL,
                    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
                    CONSTRAINT "CK_segment_studio_user_preferences_mode" CHECK (((mode)::text = ANY ((ARRAY['editor'::character varying, 'review'::character varying])::text[])))
                )
                """);
            await db.Database.ExecuteSqlRawAsync("INSERT INTO segment_studio_user_preferences (user_id, mode) VALUES (13, 'review')");
            await db.Database.ExecuteSqlRawAsync(ExtensionTests.CreateExtension().GetMigrations()
                .Single(migration => migration.Name == "008_play_on_select").UpSql);
            var ct = CancellationToken.None;

            // Nobody has it on: neither a user without a row nor one whose row predates the column.
            Assert.False((await SegmentStudioUserPreferenceService.GetPlaybackAsync(db, 11, ct)).PlayOnSelect);
            Assert.False((await SegmentStudioUserPreferenceService.GetPlaybackAsync(db, 13, ct)).PlayOnSelect);

            // Turning it on for a user without a row keeps the default mode.
            Assert.True((await SegmentStudioUserPreferenceService.SetPlaybackAsync(db, 11, new(true), ct)).PlayOnSelect);
            Assert.True((await SegmentStudioUserPreferenceService.GetPlaybackAsync(db, 11, ct)).PlayOnSelect);
            Assert.Equal("editor", await SegmentStudioUserPreferenceService.GetModeAsync(db, 11, ct));
            Assert.False((await SegmentStudioUserPreferenceService.GetPlaybackAsync(db, 12, ct)).PlayOnSelect);

            // Turning it on for a user with a row keeps that user's mode.
            await SegmentStudioUserPreferenceService.SetPlaybackAsync(db, 13, new(true), ct);
            Assert.Equal("review", await SegmentStudioUserPreferenceService.GetModeAsync(db, 13, ct));

            // Changing the mode keeps the choice, and turning it off again sticks.
            await SegmentStudioUserPreferenceService.SetModeAsync(db, 11, "full", ct);
            Assert.True((await SegmentStudioUserPreferenceService.GetPlaybackAsync(db, 11, ct)).PlayOnSelect);
            await SegmentStudioUserPreferenceService.SetPlaybackAsync(db, 11, new(false), ct);
            Assert.False((await SegmentStudioUserPreferenceService.GetPlaybackAsync(db, 11, ct)).PlayOnSelect);
            Assert.Equal("review", await SegmentStudioUserPreferenceService.GetModeAsync(db, 11, ct));
            Assert.True((await SegmentStudioUserPreferenceService.GetPlaybackAsync(db, 13, ct)).PlayOnSelect);
        }
        finally
        {
            await using var dropSchema = new Npgsql.NpgsqlCommand($"DROP SCHEMA \"{schema}\" CASCADE", admin);
            await dropSchema.ExecuteNonQueryAsync();
        }
    }

    private sealed class PreferenceFixture : IAsyncDisposable
    {
        private readonly SqliteConnection _connection;

        private PreferenceFixture(SqliteConnection connection, PreferenceDbContext context)
        {
            _connection = connection;
            Context = context;
        }

        public PreferenceDbContext Context { get; }

        public static async Task<PreferenceFixture> CreateAsync()
        {
            var connection = new SqliteConnection("Data Source=:memory:");
            await connection.OpenAsync();
            var options = new DbContextOptionsBuilder<PreferenceDbContext>()
                .UseSqlite(connection)
                .Options;
            var context = new PreferenceDbContext(options);
            await context.Database.EnsureCreatedAsync();
            return new PreferenceFixture(connection, context);
        }

        public async ValueTask DisposeAsync()
        {
            await Context.DisposeAsync();
            await _connection.DisposeAsync();
        }
    }

    private sealed class PreferenceDbContext(DbContextOptions<PreferenceDbContext> options)
        : DbContext(options)
    {
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.Entity<SegmentStudioUserPreference>(builder =>
            {
                builder.ToTable("segment_studio_user_preferences");
                builder.HasKey(preference => preference.UserId);
                builder.Property(preference => preference.UserId).HasColumnName("user_id");
                builder.Property(preference => preference.Mode).HasColumnName("mode");
                builder.Property(preference => preference.PlayOnSelect).HasColumnName("play_on_select");
                builder.Property(preference => preference.UpdatedAt).HasColumnName("updated_at");
            });
        }
    }
}
