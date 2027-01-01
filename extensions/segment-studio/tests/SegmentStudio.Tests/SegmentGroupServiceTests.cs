namespace SegmentStudio.Tests;

using Cove.Core.Entities;
using Cove.Core.Auth;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;

public sealed class SegmentGroupServiceTests
{
    [Fact]
    public async Task StableItemModelMapsNativeAndOwnedReferenceDeleteBehavior()
    {
        await using var fixture = await SegmentGroupFixture.CreateAsync();

        var item = fixture.Context.Model.FindEntityType(typeof(SegmentStudioItem));
        Assert.NotNull(item);
        var foreignKeys = item.GetForeignKeys().ToDictionary(
            foreignKey => Assert.Single(foreignKey.Properties).Name,
            foreignKey => foreignKey);

        Assert.Equal(DeleteBehavior.Cascade, foreignKeys[nameof(SegmentStudioItem.NativeSegmentId)].DeleteBehavior);
        Assert.Equal(typeof(Segment), foreignKeys[nameof(SegmentStudioItem.NativeSegmentId)].PrincipalEntityType.ClrType);
        Assert.Equal(DeleteBehavior.Cascade, foreignKeys[nameof(SegmentStudioItem.VideoId)].DeleteBehavior);
        Assert.Equal(typeof(Video), foreignKeys[nameof(SegmentStudioItem.VideoId)].PrincipalEntityType.ClrType);
        Assert.Equal(DeleteBehavior.Cascade, foreignKeys[nameof(SegmentStudioItem.TagId)].DeleteBehavior);
        Assert.Equal(typeof(Tag), foreignKeys[nameof(SegmentStudioItem.TagId)].PrincipalEntityType.ClrType);
    }

    [Fact]
    public async Task OwnershipTransitionUpdatesItemBeforeDeletingTrackedNativeSegment()
    {
        await using var connection = new SqliteConnection("Data Source=:memory:");
        await connection.OpenAsync();
        var options = new DbContextOptionsBuilder<SegmentGroupDbContext>().UseSqlite(connection).Options;
        await using var db = new SegmentGroupDbContext(options);
        await db.Database.EnsureCreatedAsync();
        var segment = new Segment
        {
            Id = 500,
            HostType = SegmentHostType.Video,
            HostId = 100,
            StartSec = 1,
            TagId = 200,
            Kind = "tag",
            SourceKey = "user",
        };
        var item = new SegmentStudioItem
        {
            NativeSegmentId = segment.Id,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow,
        };
        db.AddRange(new Video { Id = 100 }, new Tag { Id = 200, Name = "Activity" }, segment, item);
        await db.SaveChangesAsync();

        item.NativeSegmentId = null;
        item.ReviewState = "rejected";
        item.VideoId = 100;
        item.StartSec = 1;
        item.TagId = 200;
        item.Kind = "tag";
        item.SourceKey = "user";
        item.UpdatedAt = DateTime.UtcNow;
        db.Remove(segment);
        await db.SaveChangesAsync();

        db.ChangeTracker.Clear();
        var restored = Assert.Single(await db.Set<SegmentStudioItem>().ToListAsync());
        Assert.Null(restored.NativeSegmentId);
        Assert.Equal("rejected", restored.ReviewState);
    }

    [Fact]
    public async Task ListingPreservesNewlyCreatedEmptyGroups()
    {
        await using var fixture = await SegmentGroupFixture.CreateAsync();

        var created = await SegmentGroupService.CreateAsync(fixture.Context, "Empty", CancellationToken.None);

        var listed = Assert.Single(await SegmentGroupService.ListAsync(fixture.Context, CancellationToken.None));
        Assert.Equal(created.Id, listed.Id);
        Assert.Empty(listed.Tags);
    }

    [Fact]
    public async Task SuccessfulMutationsWriteReceiptsWhileRejectedOrMissingMutationsDoNot()
    {
        await using var fixture = await SegmentGroupFixture.CreateAsync();

        var created = await SegmentGroupService.CreateAsync(fixture.Context, "Review", CancellationToken.None);
        Assert.Equal(1, await fixture.Context.Set<SegmentStudioSegmentGroupOperation>().CountAsync());

        var rejected = await SegmentGroupService.ReorderAsync(fixture.Context, [created.Id + 1], CancellationToken.None);
        Assert.Equal(SegmentGroupMutationStatus.Invalid, rejected.Status);
        Assert.False(await SegmentGroupService.DeleteAsync(fixture.Context, created.Id + 1, CancellationToken.None));

        Assert.Equal(1, await fixture.Context.Set<SegmentStudioSegmentGroupOperation>().CountAsync());
    }

    [Fact]
    public async Task CatalogListingPlacesEveryGroupedTagForTheEditor()
    {
        await using var fixture = await SegmentGroupFixture.CreateAsync();
        fixture.Context.Set<Tag>().Single(tag => tag.Id == 12).SortName = "Sorted twelve";
        await fixture.Context.SaveChangesAsync();
        var review = await SegmentGroupService.CreateAsync(fixture.Context, "Review", CancellationToken.None);
        var other = await SegmentGroupService.CreateAsync(fixture.Context, "Other", CancellationToken.None);
        var empty = await SegmentGroupService.CreateAsync(fixture.Context, "Empty", CancellationToken.None);
        await SegmentGroupService.UpdateAsync(
            fixture.Context, review.Id, new SegmentGroupUpdateRequest("Review", [11, 12]), CancellationToken.None);
        await SegmentGroupService.UpdateAsync(
            fixture.Context, other.Id, new SegmentGroupUpdateRequest("Other", [13]), CancellationToken.None);
        fixture.Context.Set<TagGroup>().Single(group => group.Id == review.Id).Color = "#66a9f0";
        await fixture.Context.SaveChangesAsync();

        // The editor keeps the whole catalog so a segment retagged to a tag with no segments in its video is placed at once.
        var groups = await SegmentGroupService.ListPlacementAsync(fixture.Context, CancellationToken.None);

        Assert.Equal([review.Id, other.Id, empty.Id], groups.Select(group => group.Id));
        Assert.Equal([11, 12], groups[0].Tags.Select(tag => tag.TagId));
        Assert.Equal("Sorted twelve", groups[0].Tags.Single(tag => tag.TagId == 12).TagSortName);
        // Swimlanes draw each group in its Cove tag group color.
        Assert.Equal(["#66a9f0", null, null], groups.Select(group => group.Color));
        // Tag names stay behind the catalog endpoint's own permissions.
        Assert.All(groups.SelectMany(group => group.Tags), tag => Assert.Null(tag.TagName));
        Assert.Equal([13], groups[1].Tags.Select(tag => tag.TagId));
        Assert.Empty(groups[2].Tags);
    }

    [Fact]
    public async Task ReplacingMembersMovesTagsAndListsThemByEffectiveSortName()
    {
        await using var fixture = await SegmentGroupFixture.CreateAsync();

        fixture.Context.Set<Tag>().Single(tag => tag.Id == 11).SortName = "Zulu";
        fixture.Context.Set<Tag>().Single(tag => tag.Id == 12).SortName = "Alpha";
        fixture.Context.Set<Tag>().Single(tag => tag.Id == 13).SortName = "Aardvark";
        await fixture.Context.SaveChangesAsync();

        var first = await SegmentGroupService.CreateAsync(fixture.Context, "First", CancellationToken.None);
        var second = await SegmentGroupService.CreateAsync(fixture.Context, "Second", CancellationToken.None);
        await SegmentGroupService.UpdateAsync(fixture.Context, first.Id, new SegmentGroupUpdateRequest("First", [11, 12]), CancellationToken.None);
        await SegmentGroupService.UpdateAsync(fixture.Context, second.Id, new SegmentGroupUpdateRequest("Second", [12, 13]), CancellationToken.None);

        var groups = await SegmentGroupService.ListAsync(fixture.Context, CancellationToken.None);
        Assert.Equal([11], groups.Single(group => group.Id == first.Id).Tags.Select(tag => tag.TagId));
        Assert.Equal([13, 12], groups.Single(group => group.Id == second.Id).Tags.Select(tag => tag.TagId));
    }

    [Fact]
    public async Task InvalidTagReplacementDoesNotPartiallyMutateAGroup()
    {
        await using var fixture = await SegmentGroupFixture.CreateAsync();
        var group = await SegmentGroupService.CreateAsync(fixture.Context, "Review", CancellationToken.None);
        await SegmentGroupService.UpdateAsync(fixture.Context, group.Id, new SegmentGroupUpdateRequest("Review", [11, 12]), CancellationToken.None);

        var result = await SegmentGroupService.UpdateAsync(fixture.Context, group.Id, new SegmentGroupUpdateRequest("Changed", [12, 999]), CancellationToken.None);

        Assert.Equal(SegmentGroupMutationStatus.Invalid, result.Status);
        var persisted = Assert.Single(await SegmentGroupService.ListAsync(fixture.Context, CancellationToken.None));
        Assert.Equal("Review", persisted.Name);
        Assert.Equal([11, 12], persisted.Tags.Select(tag => tag.TagId));
    }

    [Fact]
    public async Task AuthorizedUpdateChecksTheExactCurrentAndRequestedMembersInsideTheMutation()
    {
        await using var fixture = await SegmentGroupFixture.CreateAsync();
        var group = await SegmentGroupService.CreateAsync(fixture.Context, "Review", CancellationToken.None);
        await SegmentGroupService.UpdateAsync(
            fixture.Context, group.Id, new SegmentGroupUpdateRequest("Review", [11]), CancellationToken.None);
        IReadOnlyCollection<int>? authorizedTagIds = null;

        var result = await SegmentGroupService.UpdateAuthorizedAsync(
            fixture.Context,
            group.Id,
            new SegmentGroupUpdateRequest("Changed", [12]),
            (tagIds, _) =>
            {
                authorizedTagIds = tagIds;
                return Task.FromResult(AuthorizationResult.Deny("Denied for test.", Permissions.TagsWrite));
            },
            CancellationToken.None);

        Assert.Equal(SegmentGroupMutationStatus.Forbidden, result.Status);
        Assert.Equal([11, 12], authorizedTagIds!.Order());
        var persisted = Assert.Single(await SegmentGroupService.ListAsync(fixture.Context, CancellationToken.None));
        Assert.Equal("Review", persisted.Name);
        Assert.Equal([11], persisted.Tags.Select(tag => tag.TagId));
    }

    [Fact]
    public async Task InlineAssignmentChangesOnlyOneTagAndAuthorizesItInsideTheMutation()
    {
        await using var fixture = await SegmentGroupFixture.CreateAsync();
        var group = await SegmentGroupService.CreateAsync(fixture.Context, "Review", CancellationToken.None);
        await SegmentGroupService.UpdateAsync(
            fixture.Context, group.Id, new SegmentGroupUpdateRequest("Review", [12]), CancellationToken.None);
        IReadOnlyCollection<int>? authorizedTagIds = null;

        var result = await SegmentGroupService.AssignTagGroupAuthorizedAsync(
            fixture.Context,
            11,
            group.Id,
            (tagIds, _) =>
            {
                authorizedTagIds = tagIds;
                return Task.FromResult(AuthorizationResult.Allow());
            },
            CancellationToken.None);

        Assert.Equal(SegmentGroupMutationStatus.Updated, result.Status);
        Assert.Equal([11], authorizedTagIds);
        Assert.Equal([11, 12], (await SegmentGroupService.ListAsync(fixture.Context, CancellationToken.None))
            .Single().Tags.Select(tag => tag.TagId).Order());
        Assert.Null(fixture.Context.Set<Tag>().Single(tag => tag.Id == 13).TagGroupId);
    }

    [Fact]
    public async Task InlineAssignmentMovesAnAlreadyGroupedTag()
    {
        await using var fixture = await SegmentGroupFixture.CreateAsync();
        var first = await SegmentGroupService.CreateAsync(fixture.Context, "First", CancellationToken.None);
        var second = await SegmentGroupService.CreateAsync(fixture.Context, "Second", CancellationToken.None);
        await SegmentGroupService.UpdateAsync(
            fixture.Context, first.Id, new SegmentGroupUpdateRequest("First", [11]), CancellationToken.None);
        IReadOnlyCollection<int>? authorizedTagIds = null;

        var result = await SegmentGroupService.AssignTagGroupAuthorizedAsync(
            fixture.Context,
            11,
            second.Id,
            (tagIds, _) =>
            {
                authorizedTagIds = tagIds;
                return Task.FromResult(AuthorizationResult.Allow());
            },
            CancellationToken.None);

        Assert.Equal(SegmentGroupMutationStatus.Updated, result.Status);
        Assert.Equal([11], authorizedTagIds);
        Assert.Equal((int)second.Id, fixture.Context.Set<Tag>().Single(tag => tag.Id == 11).TagGroupId);
    }

    [Fact]
    public async Task InlineAssignmentCanMakeAGroupedTagUngrouped()
    {
        await using var fixture = await SegmentGroupFixture.CreateAsync();
        var group = await SegmentGroupService.CreateAsync(fixture.Context, "Review", CancellationToken.None);
        await SegmentGroupService.UpdateAsync(
            fixture.Context, group.Id, new SegmentGroupUpdateRequest("Review", [11]), CancellationToken.None);

        var result = await SegmentGroupService.AssignTagGroupAuthorizedAsync(
            fixture.Context,
            11,
            null,
            (_, _) => Task.FromResult(AuthorizationResult.Allow()),
            CancellationToken.None);

        Assert.Equal(SegmentGroupMutationStatus.Updated, result.Status);
        Assert.Null(fixture.Context.Set<Tag>().Single(tag => tag.Id == 11).TagGroupId);
    }

    [Fact]
    public async Task ReorderingRequiresEveryGroupExactlyOnce()
    {
        await using var fixture = await SegmentGroupFixture.CreateAsync();
        var first = await SegmentGroupService.CreateAsync(fixture.Context, "First", CancellationToken.None);
        var second = await SegmentGroupService.CreateAsync(fixture.Context, "Second", CancellationToken.None);

        var invalid = await SegmentGroupService.ReorderAsync(fixture.Context, [second.Id], CancellationToken.None);
        Assert.Equal(SegmentGroupMutationStatus.Invalid, invalid.Status);

        var reordered = await SegmentGroupService.ReorderAsync(fixture.Context, [second.Id, first.Id], CancellationToken.None);
        Assert.Equal(SegmentGroupMutationStatus.Updated, reordered.Status);
        Assert.Equal([second.Id, first.Id], (await SegmentGroupService.ListAsync(fixture.Context, CancellationToken.None)).Select(group => group.Id));
    }

    [Fact]
    public async Task ListingNormalizesEqualNativeGroupOrders()
    {
        await using var fixture = await SegmentGroupFixture.CreateAsync();
        var first = await SegmentGroupService.CreateAsync(fixture.Context, "First", CancellationToken.None);
        var second = await SegmentGroupService.CreateAsync(fixture.Context, "Second", CancellationToken.None);
        await SegmentGroupService.UpdateAsync(fixture.Context, first.Id, new SegmentGroupUpdateRequest("First", [11]), CancellationToken.None);
        await SegmentGroupService.UpdateAsync(fixture.Context, second.Id, new SegmentGroupUpdateRequest("Second", [12]), CancellationToken.None);
        foreach (var group in fixture.Context.Set<TagGroup>()) group.SortOrder = 10;
        await fixture.Context.SaveChangesAsync();

        var groups = await SegmentGroupService.ListAsync(fixture.Context, CancellationToken.None);

        Assert.Equal([0, 1], groups.Select(group => group.SortOrder));
    }

    [Fact]
    public async Task SegmentGroupChangesUseNativeTagGroupMembership()
    {
        await using var fixture = await SegmentGroupFixture.CreateAsync();

        var group = await SegmentGroupService.CreateAsync(fixture.Context, "Review", CancellationToken.None);
        await SegmentGroupService.UpdateAsync(fixture.Context, group.Id, new SegmentGroupUpdateRequest("Renamed", [13, 11]), CancellationToken.None);

        var tags = await fixture.Context.Set<Tag>().AsNoTracking()
            .OrderBy(tag => tag.Id)
            .Select(tag => new { tag.Id, tag.Name, tag.TagGroupId })
            .ToListAsync();
        Assert.Equal((int)group.Id, tags.Single(tag => tag.Id == 11).TagGroupId);
        Assert.Null(tags.Single(tag => tag.Id == 12).TagGroupId);
        Assert.Equal((int)group.Id, tags.Single(tag => tag.Id == 13).TagGroupId);
        Assert.Equal("Renamed", Assert.Single(await fixture.Context.Set<TagGroup>().AsNoTracking().ToListAsync()).Name);
        Assert.Empty(await fixture.Context.Set<SegmentStudioSegmentGroup>().AsNoTracking().ToListAsync());
    }

    [Fact]
    public async Task ReorderingNormalizesGapsLeftByDeletion()
    {
        await using var fixture = await SegmentGroupFixture.CreateAsync();
        var first = await SegmentGroupService.CreateAsync(fixture.Context, "First", CancellationToken.None);
        var removed = await SegmentGroupService.CreateAsync(fixture.Context, "Removed", CancellationToken.None);
        var third = await SegmentGroupService.CreateAsync(fixture.Context, "Third", CancellationToken.None);
        Assert.True(await SegmentGroupService.DeleteAsync(fixture.Context, removed.Id, CancellationToken.None));

        var result = await SegmentGroupService.ReorderAsync(fixture.Context, [third.Id, first.Id], CancellationToken.None);

        Assert.Equal(SegmentGroupMutationStatus.Updated, result.Status);
        var groups = await SegmentGroupService.ListAsync(fixture.Context, CancellationToken.None);
        Assert.Equal([third.Id, first.Id], groups.Select(group => group.Id));
        Assert.Equal([0, 1], groups.Select(group => group.SortOrder));
    }

    private sealed class SegmentGroupFixture : IAsyncDisposable
    {
        public SegmentGroupDbContext Context { get; }

        private SegmentGroupFixture(SegmentGroupDbContext context) => Context = context;

        public static async Task<SegmentGroupFixture> CreateAsync()
        {
            var options = new DbContextOptionsBuilder<SegmentGroupDbContext>()
                .UseInMemoryDatabase(Guid.NewGuid().ToString())
                .Options;
            var context = new SegmentGroupDbContext(options);
            context.AddRange(
                new Tag { Id = 11, Name = "Alpha" },
                new Tag { Id = 12, Name = "Beta" },
                new Tag { Id = 13, Name = "Gamma" });
            await context.SaveChangesAsync();
            return new SegmentGroupFixture(context);
        }

        public async ValueTask DisposeAsync() => await Context.DisposeAsync();
    }

    private sealed class SegmentGroupDbContext(DbContextOptions<SegmentGroupDbContext> options) : DbContext(options)
    {
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            modelBuilder.IgnoreCoveJsonColumns();
            modelBuilder.Entity<Tag>(builder =>
            {
                builder.HasKey(tag => tag.Id);
                builder.Ignore(tag => tag.Aliases);
                builder.Ignore(tag => tag.ParentRelations);
                builder.Ignore(tag => tag.ChildRelations);
                builder.Ignore(tag => tag.RemoteIds);
                builder.Ignore(tag => tag.VideoTags);
                builder.Ignore(tag => tag.PerformerTags);
                builder.Ignore(tag => tag.ImageTags);
                builder.Ignore(tag => tag.GalleryTags);
                builder.Ignore(tag => tag.StudioTags);
                builder.Ignore(tag => tag.GroupTags);
                builder.HasOne(tag => tag.TagGroup)
                    .WithMany(group => group.Tags)
                    .HasForeignKey(tag => tag.TagGroupId)
                    .OnDelete(DeleteBehavior.SetNull);
            });
            modelBuilder.Entity<TagGroup>(builder => builder.HasKey(group => group.Id));
            modelBuilder.Entity<Segment>(builder =>
            {
                builder.HasKey(segment => segment.Id);
                builder.Ignore(segment => segment.Tag);
                builder.Property(segment => segment.Payload).HasConversion(
                    document => document == null ? null : document.RootElement.GetRawText(),
                    json => json == null ? null : System.Text.Json.JsonDocument.Parse(json));
            });
            modelBuilder.Entity<Video>(builder =>
            {
                builder.HasKey(video => video.Id);
                builder.Ignore(video => video.Studio);
                builder.Ignore(video => video.ParentVideo);
                builder.Ignore(video => video.ChildVideos);
                builder.Ignore(video => video.Urls);
                builder.Ignore(video => video.PrimaryFile);
                builder.Ignore(video => video.Files);
                builder.Ignore(video => video.VideoTags);
                builder.Ignore(video => video.VideoPerformers);
                builder.Ignore(video => video.VideoGalleries);
                builder.Ignore(video => video.GroupItems);
                builder.Ignore(video => video.RemoteIds);
                builder.Ignore(video => video.PlayHistory);
            });
            modelBuilder.Entity<Performer>(builder =>
            {
                builder.HasKey(performer => performer.Id);
                builder.Ignore(performer => performer.Urls);
                builder.Ignore(performer => performer.Aliases);
                builder.Ignore(performer => performer.PerformerTags);
                builder.Ignore(performer => performer.VideoPerformers);
                builder.Ignore(performer => performer.AudioPerformers);
                builder.Ignore(performer => performer.TextPerformers);
                builder.Ignore(performer => performer.ImagePerformers);
                builder.Ignore(performer => performer.GalleryPerformers);
                builder.Ignore(performer => performer.RemoteIds);
            });
            SegmentStudioModelConfiguration.Configure(modelBuilder);
            modelBuilder.Ignore<Group>();
        }
    }
}
