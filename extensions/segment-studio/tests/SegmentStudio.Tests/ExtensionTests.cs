namespace SegmentStudio.Tests;

using Cove.Plugins;
using Cove.Core.Auth;
using Cove.Core.Entities;
using Cove.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Routing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

public sealed class ExtensionTests
{
    [Theory]
    [InlineData("Backward", ",", "<", ";", "Ctrl+,")]
    [InlineData("Forward", ".", ">", ":", "Ctrl+.")]
    public void FrameStepDefaultsUseDistinctLogicalPunctuation(
        string direction, string smallKey, string mediumKey, string alternateMediumKey, string longKey)
    {
        var actions = CreateExtension().GetUIManifest().KeyboardActions;
        var small = Assert.Single(actions, action => action.Id == $"video.frameSmall{direction}");
        var medium = Assert.Single(actions, action => action.Id == $"video.frameMedium{direction}");
        var longStep = Assert.Single(actions, action => action.Id == $"video.frameLong{direction}");

        // Cove matches produced punctuation and removes Shift from punctuation bindings.
        Assert.Equal([smallKey], small.DefaultBindings);
        Assert.Equal([mediumKey, alternateMediumKey], medium.DefaultBindings);
        Assert.Equal([longKey], longStep.DefaultBindings);
        Assert.Empty(small.DefaultBindings.Intersect(medium.DefaultBindings));
        Assert.Empty(small.DefaultBindings.Intersect(longStep.DefaultBindings));
    }

    [Fact]
    public void ContributesVideoListFiltersExecutedByCoveVideoSearch()
    {
        var filters = CreateExtension().GetUIManifest().ListFilters;

        Assert.Equal(
            ["has-segments", "review-state", "has-shot-boundaries", "segment-tags"],
            filters.Select(filter => filter.FilterId));
        Assert.All(filters, filter => Assert.Equal("videos", filter.EntityType));
        var segmentTags = Assert.Single(filters, filter => filter.FilterId == "segment-tags");
        Assert.Equal("multiid", segmentTags.CriterionType);
        Assert.Equal("tags", segmentTags.EntityReferenceType);
        Assert.Equal(["INCLUDES", "INCLUDES_ALL", "EXCLUDES", "IS_NULL", "NOT_NULL"], segmentTags.Modifiers);
        var reviewState = Assert.Single(filters, filter => filter.FilterId == "review-state");
        Assert.Equal(["unreviewed", "approved", "rejected"], reviewState.Options!.Select(option => option.Value));
        Assert.Equal(
            filters.Select(filter => filter.FilterId),
            new SegmentStudioVideoFilterProvider(null!, null!, null!).Filters.Select(filter => filter.FilterId));
    }

    [Fact]
    public void ContributesSegmentStudioPage()
    {
        var extension = CreateExtension();

        var manifest = extension.GetUIManifest();

        var page = Assert.Single(manifest.Pages);
        Assert.Equal("segment-studio", page.Route);
        Assert.Equal("Segment Studio", page.Label);
        Assert.Equal("SegmentStudioPage", page.ComponentName);
        Assert.Equal("scissors", page.Icon);
        Assert.True(page.ShowInNav);
        var action = Assert.Single(manifest.Actions);
        Assert.Equal("open-segment-studio", action.Id);
        Assert.Equal("Open in Segment Studio", action.Label);
        Assert.Equal("toolbar", action.ActionType);
        Assert.Equal(["video"], action.EntityTypes);
        Assert.Equal("openSegmentStudio", action.HandlerName);
        Assert.Equal(78, manifest.KeyboardActions.Count);
        var createShortcut = Assert.Single(manifest.KeyboardActions, item => item.Id == "marker.create");
        Assert.Equal(["a"], createShortcut.DefaultBindings);
        Assert.Equal("Editing", createShortcut.Group);
        Assert.Equal("segment-studio", Assert.Single(createShortcut.Scopes).Page);
        var moveToBinShortcut = Assert.Single(manifest.KeyboardActions, item => item.Id == "marker.moveToBin");
        Assert.Equal("segment-studio", Assert.Single(moveToBinShortcut.Scopes).Page);
        var rejectShortcut = Assert.Single(manifest.KeyboardActions, item => item.Id == "marker.reject");
        Assert.Equal("segment-studio", Assert.Single(rejectShortcut.Scopes).Page);
        var nextShortcut = Assert.Single(manifest.KeyboardActions, item => item.Id == "video.playNextSegment");
        Assert.Equal(["Shift+l"], nextShortcut.DefaultBindings);
    }

    [Fact]
    public async Task EveryEndpointDeclaresItsExactCoveAuthorizationPolicy()
    {
        var builder = WebApplication.CreateBuilder();
        builder.Services.AddScoped<DbContext>(_ => null!);
        builder.Services.AddScoped<ICurrentPrincipalAccessor>(_ => null!);
        AddEndpointServicePlaceholders(builder.Services);
        await using var app = builder.Build();
        CreateExtension().MapEndpoints(app);

        var endpoints = ((IEndpointRouteBuilder)app).DataSources
            .SelectMany(source => source.Endpoints)
            .OfType<RouteEndpoint>()
            .Where(endpoint => endpoint.RoutePattern.RawText?.StartsWith(
                    "/api/plugins/segment-studio/", StringComparison.Ordinal) == true)
            .ToArray();

        Assert.Equal(95, endpoints.Length);
        var capabilityRequirements = endpoints.ToDictionary(
            EndpointKey,
            endpoint => endpoint.Metadata
                .OfType<SegmentStudioCapabilityRequirement>()
                .Select(requirement => requirement.Capability)
                .ToArray());
        Assert.Equal(
            [SegmentStudioCapabilities.NavigationSegmentInventory],
            capabilityRequirements[
                "POST /api/plugins/segment-studio/browse/segments"]);
        Assert.Equal(
            [SegmentStudioCapabilities.SegmentReview],
            capabilityRequirements[
                "POST /api/plugins/segment-studio/review/segments"]);
        Assert.Equal(
            [SegmentStudioCapabilities.PerformerSlotsManage],
            capabilityRequirements[
                "GET /api/plugins/segment-studio/slot-definitions"]);
        Assert.Equal(
            [SegmentStudioCapabilities.SettingsDerivation],
            capabilityRequirements[
                "GET /api/plugins/segment-studio/derivation-rules"]);
        Assert.Equal(
            [SegmentStudioCapabilities.ShotBoundariesManage],
            capabilityRequirements[
                "GET /api/plugins/segment-studio/videos/{videoId:int}/shot-boundaries"]);
        Assert.Equal(
            [SegmentStudioCapabilities.RecyclingBinView],
            capabilityRequirements[
                "GET /api/plugins/segment-studio/bin"]);
        Assert.Equal(
            [SegmentStudioCapabilities.SegmentGroupsManage],
            capabilityRequirements[
                "GET /api/plugins/segment-studio/segment-groups"]);
        Assert.Equal(
            [SegmentStudioCapabilities.NavigationVideos],
            capabilityRequirements[
                "POST /api/plugins/segment-studio/videos/segment-counts"]);
        Assert.Equal(
            [SegmentStudioCapabilities.NativeSegmentsRead],
            capabilityRequirements[
                "GET /api/plugins/segment-studio/videos/{videoId:int}/editor"]);
        Assert.Empty(capabilityRequirements[
            "PUT /api/plugins/segment-studio/preferences"]);
        Assert.Empty(capabilityRequirements[
            "PUT /api/plugins/segment-studio/preferences/playback"]);
        Assert.Equal(
            [SegmentStudioCapabilities.NativeSegmentsMerge],
            capabilityRequirements[
                "POST /api/plugins/segment-studio/videos/{videoId:int}/segments/merge-selection"]);
        Assert.Equal(
            [SegmentStudioCapabilities.NativeSegmentsCreate],
            capabilityRequirements[
                "POST /api/plugins/segment-studio/videos/{videoId:int}/segments"]);
        Assert.Equal(
            [SegmentStudioCapabilities.NativeSegmentsRemove],
            capabilityRequirements[
                "POST /api/plugins/segment-studio/videos/{videoId:int}/segments/move-to-bin"]);
        Assert.Equal(
            [SegmentStudioCapabilities.FeedbackManage],
            capabilityRequirements[
                "GET /api/plugins/segment-studio/videos/{videoId:int}/incorrect-examples"]);
        Assert.Equal(
            [SegmentStudioCapabilities.FeedbackManage],
            capabilityRequirements[
                "POST /api/plugins/segment-studio/training-exports/{exportId:guid}/complete"]);
        var missingPolicies = endpoints
            .Where(endpoint =>
                !endpoint.Metadata.OfType<CovePermissionRequirementMetadata>().Any()
                && !endpoint.Metadata.OfType<CoveRouteEntityAccessRequirementMetadata>().Any()
                && !endpoint.Metadata.OfType<CoveAllowWithoutPermissionMetadata>().Any()
                && !endpoint.Metadata.OfType<CoveAllowAnonymousMetadata>().Any())
            .Select(EndpointKey)
            .Order()
            .ToArray();
        Assert.Empty(missingPolicies);

        // ASP.NET's own authorization metadata only knows Cove's JWT bearer scheme. With Cove
        // authentication disabled, or for API-token and extension sign-in principals, it challenges
        // before Cove resolves the principal, so Segment Studio must rely on Cove's policies alone.
        var aspNetAuthorization = endpoints
            .Where(endpoint => endpoint.Metadata.GetMetadata<IAuthorizeData>() is not null)
            .Select(EndpointKey)
            .Order()
            .ToArray();
        Assert.Empty(aspNetAuthorization);

        var expected = new Dictionary<string, EndpointPolicy>
        {
            ["GET /api/plugins/segment-studio/videos/{videoId:int}/analysis-runs"] =
                new([Permissions.SegmentsRead], EntityKinds.Video, "videoId", Permissions.VideosRead),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/native-segments/import"] =
                new([Permissions.SegmentsWrite], EntityKinds.Video, "videoId", Permissions.VideosWrite),
            ["GET /api/plugins/segment-studio/compatibility"] =
                new([Permissions.SegmentsRead]),
            ["GET /api/plugins/segment-studio/maintenance/rollout"] =
                new([SegmentStudioExtension.LineageMaintenancePermission]),
            ["PUT /api/plugins/segment-studio/maintenance/rollout"] =
                new([
                    SegmentStudioExtension.LineageMaintenancePermission,
                    SegmentStudioExtension.LineageManagePermission,
                ]),
            ["GET /api/plugins/segment-studio/maintenance/telemetry"] =
                new([SegmentStudioExtension.LineageMaintenancePermission]),
            ["GET /api/plugins/segment-studio/preferences"] =
                new([Permissions.SegmentsRead]),
            ["GET /api/plugins/segment-studio/preferences/transition"] =
                new([Permissions.SegmentsRead]),
            ["PUT /api/plugins/segment-studio/preferences"] =
                new([Permissions.SegmentsRead]),
            ["GET /api/plugins/segment-studio/preferences/playback"] =
                new([Permissions.SegmentsRead]),
            ["PUT /api/plugins/segment-studio/preferences/playback"] =
                new([Permissions.SegmentsRead]),
            ["GET /api/plugins/segment-studio/sources"] =
                new([Permissions.SegmentsRead, SegmentStudioExtension.ProvenanceReadPermission]),
            ["POST /api/plugins/segment-studio/sources"] =
                new([Permissions.SegmentsWrite, SegmentStudioExtension.ProvenanceManagePermission]),
            ["GET /api/plugins/segment-studio/items/{itemId:long}/provenance"] =
                new([Permissions.SegmentsRead, SegmentStudioExtension.ProvenanceReadPermission]),
            ["GET /api/plugins/segment-studio/videos/{videoId:int}/segments/{segmentId:int}/provenance"] =
                new([Permissions.SegmentsRead, SegmentStudioExtension.ProvenanceReadPermission]),
            ["POST /api/plugins/segment-studio/items/{itemId:long}/provenance"] =
                new([Permissions.SegmentsWrite, SegmentStudioExtension.ProvenanceManagePermission]),
            ["GET /api/plugins/segment-studio/items/{itemId:long}/lineage"] =
                new([Permissions.SegmentsRead, SegmentStudioExtension.ProvenanceReadPermission]),
            ["POST /api/plugins/segment-studio/items/{itemId:long}/derive"] =
                new([Permissions.SegmentsWrite, SegmentStudioExtension.LineageManagePermission]),
            ["GET /api/plugins/segment-studio/derivation-rules"] =
                new([Permissions.SegmentsRead, Permissions.TagsRead, SegmentStudioExtension.ProvenanceReadPermission]),
            ["PUT /api/plugins/segment-studio/derivation-rules"] =
                new([
                    Permissions.SegmentsWrite,
                    Permissions.TagsRead,
                    SegmentStudioExtension.LineageManagePermission,
                ]),
            ["POST /api/plugins/segment-studio/derivation-rules/missing-slot-mappings/remove"] =
                new([
                    Permissions.SegmentsWrite,
                    Permissions.TagsRead,
                    SegmentStudioExtension.LineageManagePermission,
                ]),
            ["POST /api/plugins/segment-studio/derivation-rules/{ruleId:guid}/deletion/preview"] =
                new([
                    Permissions.SegmentsRead,
                    Permissions.TagsRead,
                    SegmentStudioExtension.LineageManagePermission,
                ]),
            ["DELETE /api/plugins/segment-studio/derivation-rules/{ruleId:guid}"] =
                new([
                    Permissions.SegmentsDelete,
                    Permissions.TagsRead,
                    SegmentStudioExtension.LineageManagePermission,
                ]),
            ["POST /api/plugins/segment-studio/derivation-rules/{ruleId:guid}/materialization/preview"] =
                new([
                    Permissions.SegmentsRead,
                    Permissions.TagsRead,
                    SegmentStudioExtension.LineageManagePermission,
                ]),
            ["POST /api/plugins/segment-studio/derivation-rules/{ruleId:guid}/materialize"] =
                new([
                    Permissions.SegmentsWrite,
                    Permissions.TagsRead,
                    SegmentStudioExtension.LineageManagePermission,
                ]),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/derived-segments/preview"] =
                new([Permissions.SegmentsRead, Permissions.TagsRead, SegmentStudioExtension.ProvenanceReadPermission], EntityKinds.Video, "videoId", Permissions.VideosRead),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/derived-segments/materialize"] =
                new([Permissions.SegmentsWrite, Permissions.TagsRead, SegmentStudioExtension.LineageManagePermission], EntityKinds.Video, "videoId", Permissions.SegmentsWrite),
            ["POST /api/plugins/segment-studio/items/{itemId:long}/tag-change/preview"] =
                new([Permissions.SegmentsWrite, SegmentStudioExtension.LineageManagePermission]),
            ["POST /api/plugins/segment-studio/items/{itemId:long}/tag-change/execute"] =
                new([Permissions.SegmentsWrite, SegmentStudioExtension.LineageManagePermission]),
            ["POST /api/plugins/segment-studio/items/{itemId:long}/delete/preview"] =
                new([Permissions.SegmentsDelete, SegmentStudioExtension.LineageManagePermission]),
            ["POST /api/plugins/segment-studio/items/{itemId:long}/delete/execute"] =
                new([Permissions.SegmentsDelete, SegmentStudioExtension.LineageManagePermission]),
            ["POST /api/plugins/segment-studio/maintenance/provenance/cove-ai/ingest"] =
                new([
                    SegmentStudioExtension.ProvenanceManagePermission,
                    SegmentStudioExtension.LineageMaintenancePermission,
                    Permissions.AiRunsRead,
                ]),
            ["POST /api/plugins/segment-studio/maintenance/lineage/scans"] =
                new([SegmentStudioExtension.LineageMaintenancePermission]),
            ["GET /api/plugins/segment-studio/maintenance/lineage/scans/{scanId:guid}"] =
                new([SegmentStudioExtension.LineageMaintenancePermission]),
            ["GET /api/plugins/segment-studio/maintenance/lineage/issues"] =
                new([SegmentStudioExtension.LineageMaintenancePermission]),
            ["POST /api/plugins/segment-studio/maintenance/lineage/issues/{issueId:guid}/repair/preview"] =
                new([SegmentStudioExtension.LineageMaintenancePermission, SegmentStudioExtension.LineageManagePermission]),
            ["POST /api/plugins/segment-studio/maintenance/lineage/issues/{issueId:guid}/repair/execute"] =
                new([SegmentStudioExtension.LineageMaintenancePermission, SegmentStudioExtension.LineageManagePermission]),
            ["GET /api/plugins/segment-studio/segment-groups"] =
                new([Permissions.TagsRead, Permissions.TagGroupsRead]),
            ["POST /api/plugins/segment-studio/segment-groups"] =
                new([Permissions.TagGroupsWrite]),
            ["PUT /api/plugins/segment-studio/segment-groups/{groupId:long}"] =
                new([Permissions.TagsWrite, Permissions.TagGroupsWrite]),
            ["PUT /api/plugins/segment-studio/segment-groups/tags/{tagId:int}"] =
                new([Permissions.TagsWrite]),
            ["PUT /api/plugins/segment-studio/segment-groups/order"] =
                new([Permissions.TagGroupsWrite]),
            ["DELETE /api/plugins/segment-studio/segment-groups/{groupId:long}"] =
                new([Permissions.TagGroupsDelete]),
            ["POST /api/plugins/segment-studio/videos/segment-counts"] =
                new([Permissions.SegmentsRead]),
            ["GET /api/plugins/segment-studio/videos/{videoId:int}/editor"] =
                new([Permissions.SegmentsRead], EntityKinds.Video, "videoId", Permissions.VideosRead),
            ["GET /api/plugins/segment-studio/videos/{videoId:int}/items/{itemId:long}/metadata"] =
                new([Permissions.SegmentsRead, SegmentStudioExtension.ProvenanceReadPermission], EntityKinds.Video, "videoId", Permissions.VideosRead),
            ["GET /api/plugins/segment-studio/videos/{videoId:int}/history"] =
                new([Permissions.SegmentsRead], EntityKinds.Video, "videoId", Permissions.VideosRead),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/history/actions"] =
                new([Permissions.SegmentsWrite, Permissions.VideosRead], EntityKinds.Video, "videoId", Permissions.SegmentsWrite),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/history/native-state"] =
                new([Permissions.SegmentsWrite, Permissions.SegmentsDelete], EntityKinds.Video, "videoId", Permissions.SegmentsWrite),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/history/cursor"] =
                new([Permissions.SegmentsWrite, Permissions.VideosRead], EntityKinds.Video, "videoId", Permissions.SegmentsWrite),
            ["GET /api/plugins/segment-studio/videos/{videoId:int}/incorrect-examples"] =
                new([Permissions.SegmentsRead], EntityKinds.Video, "videoId", Permissions.VideosRead),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/incorrect-examples/toggle"] =
                new([Permissions.SegmentsWrite, Permissions.SegmentsDelete], EntityKinds.Video, "videoId", Permissions.SegmentsWrite),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/incorrect-examples/collect"] =
                new([Permissions.SegmentsWrite, Permissions.SegmentsDelete], EntityKinds.Video, "videoId", Permissions.SegmentsWrite),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/incorrect-examples/{exampleId:long}/remove"] =
                new([Permissions.SegmentsWrite, Permissions.SegmentsDelete], EntityKinds.Video, "videoId", Permissions.SegmentsWrite),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/incorrect-examples/export"] =
                new([Permissions.SegmentsWrite], EntityKinds.Video, "videoId"),
            ["GET /api/plugins/segment-studio/training-exports/{exportId:guid}/download"] =
                new([Permissions.SegmentsRead]),
            ["POST /api/plugins/segment-studio/training-exports/{exportId:guid}/complete"] =
                new([Permissions.SegmentsWrite]),
            ["GET /api/plugins/segment-studio/videos/{videoId:int}/shot-boundaries"] =
                new([Permissions.SegmentsRead], EntityKinds.Video, "videoId", Permissions.VideosRead),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/shot-boundaries/split"] =
                new([Permissions.SegmentsWrite], EntityKinds.Video, "videoId"),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/shot-boundaries/merge"] =
                new([Permissions.SegmentsWrite], EntityKinds.Video, "videoId"),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/shot-boundaries/restore"] =
                new([Permissions.SegmentsWrite], EntityKinds.Video, "videoId"),
            ["PUT /api/plugins/segment-studio/videos/{videoId:int}/segments/{segmentId:int}"] =
                new([Permissions.SegmentsWrite], EntityKinds.Video, "videoId"),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/segments"] =
                new([Permissions.SegmentsWrite], EntityKinds.Video, "videoId"),
            ["PUT /api/plugins/segment-studio/videos/{videoId:int}/segments/tag"] =
                new([Permissions.SegmentsWrite], EntityKinds.Video, "videoId"),
            ["PUT /api/plugins/segment-studio/videos/{videoId:int}/segments/review-state"] =
                new([Permissions.SegmentsWrite], EntityKinds.Video, "videoId"),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/segments/{segmentId:int}/duplicate"] =
                new([Permissions.SegmentsWrite], EntityKinds.Video, "videoId"),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/segments/{segmentId:int}/split"] =
                new([Permissions.SegmentsWrite], EntityKinds.Video, "videoId"),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/segments/{segmentId:int}/merge"] =
                new([Permissions.SegmentsWrite, Permissions.SegmentsDelete], EntityKinds.Video, "videoId", Permissions.SegmentsWrite),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/segments/merge-selection"] =
                new([Permissions.SegmentsWrite, Permissions.SegmentsDelete], EntityKinds.Video, "videoId", Permissions.SegmentsWrite),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/complete-review"] =
                new([Permissions.SegmentsWrite], EntityKinds.Video, "videoId"),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/rejected/deletion/preview"] =
                new([Permissions.SegmentsDelete], EntityKinds.Video, "videoId"),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/rejected/deletion/execute"] =
                new([Permissions.SegmentsDelete], EntityKinds.Video, "videoId"),
            ["GET /api/plugins/segment-studio/browse/activities"] =
                new([Permissions.SegmentsRead, Permissions.TagsRead]),
            ["GET /api/plugins/segment-studio/browse/roles"] =
                new([Permissions.SegmentsRead, Permissions.TagsRead, Permissions.PerformersRead]),
            ["POST /api/plugins/segment-studio/browse/segments"] =
                new([Permissions.SegmentsRead, Permissions.TagsRead]),
            ["POST /api/plugins/segment-studio/review/segments"] =
                new([Permissions.SegmentsRead, Permissions.TagsRead]),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/drafts"] =
                new([Permissions.SegmentsWrite], EntityKinds.Video, "videoId"),
            ["PUT /api/plugins/segment-studio/videos/{videoId:int}/drafts/{itemId:long}"] =
                new([Permissions.SegmentsWrite], EntityKinds.Video, "videoId"),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/drafts/{itemId:long}/split"] =
                new([Permissions.SegmentsWrite], EntityKinds.Video, "videoId"),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/drafts/{itemId:long}/duplicate"] =
                new([Permissions.SegmentsWrite], EntityKinds.Video, "videoId"),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/segments/{segmentId:int}/duplicate-draft"] =
                new([Permissions.SegmentsWrite], EntityKinds.Video, "videoId"),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/drafts/{itemId:long}/merge"] =
                new([Permissions.SegmentsWrite, Permissions.SegmentsDelete], EntityKinds.Video, "videoId", Permissions.SegmentsWrite),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/drafts/merge-selection"] =
                new([Permissions.SegmentsWrite, Permissions.SegmentsDelete], EntityKinds.Video, "videoId", Permissions.SegmentsWrite),
            ["GET /api/plugins/segment-studio/slot-definitions"] =
                new([Permissions.SegmentsRead, Permissions.TagsRead, Permissions.PerformersRead, Permissions.VideosRead]),
            ["GET /api/plugins/segment-studio/slot-definitions/{tagId:int}"] =
                new([Permissions.SegmentsRead, Permissions.TagsRead, Permissions.PerformersRead, Permissions.VideosRead]),
            ["PUT /api/plugins/segment-studio/slot-definitions/{tagId:int}"] =
                new([Permissions.SegmentsWrite, Permissions.TagsRead, Permissions.PerformersRead]),
            ["PUT /api/plugins/segment-studio/videos/{videoId:int}/segments/{segmentId:int}/slots"] =
                new([Permissions.SegmentsWrite, Permissions.TagsRead, Permissions.PerformersRead], EntityKinds.Video, "videoId", Permissions.SegmentsWrite),
            ["PUT /api/plugins/segment-studio/videos/{videoId:int}/drafts/{itemId:long}/slots"] =
                new([Permissions.SegmentsWrite, Permissions.TagsRead, Permissions.PerformersRead], EntityKinds.Video, "videoId", Permissions.SegmentsWrite),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/segments/auto-assign-performer-slots"] =
                new([Permissions.SegmentsWrite, Permissions.TagsRead, Permissions.PerformersRead], EntityKinds.Video, "videoId", Permissions.SegmentsWrite),
            ["GET /api/plugins/segment-studio/bin"] =
                new([Permissions.SegmentsRead, Permissions.TagsRead]),
            ["POST /api/plugins/segment-studio/bin/empty"] =
                new([Permissions.SegmentsDelete]),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/segments/{segmentId:int}/move-to-bin"] =
                new([Permissions.SegmentsDelete], EntityKinds.Video, "videoId"),
            ["POST /api/plugins/segment-studio/videos/{videoId:int}/segments/move-to-bin"] =
                new([Permissions.SegmentsDelete], EntityKinds.Video, "videoId"),
            ["POST /api/plugins/segment-studio/bin/{itemId:long}/restore"] =
                new([Permissions.SegmentsWrite]),
            ["DELETE /api/plugins/segment-studio/bin/{itemId:long}"] =
                new([Permissions.SegmentsDelete]),
        };
        Assert.Equal(expected.Keys.Order(), endpoints.Select(EndpointKey).Order());
        foreach (var endpoint in endpoints)
        {
            var policy = expected[EndpointKey(endpoint)];
            var permission = Assert.Single(endpoint.Metadata.OfType<CovePermissionRequirementMetadata>());
            Assert.Equal(policy.Permissions, permission.Permissions);
            Assert.Equal(PermissionMode.All, permission.Mode);
            var entities = endpoint.Metadata.OfType<CoveRouteEntityAccessRequirementMetadata>().ToArray();
            if (policy.EntityKind is null)
            {
                Assert.Empty(entities);
            }
            else
            {
                var entity = Assert.Single(entities);
                Assert.Equal(policy.EntityKind, entity.EntityKind);
                Assert.Equal(policy.RouteValueName, entity.RouteValueName);
                Assert.Equal(policy.EntityPermission, entity.Permission);
                var entityPermission = entity.Permission
                    ?? (permission.Permissions.Count == 1 ? permission.Permissions[0] : null);
                Assert.NotNull(entityPermission);
                if (CovePrincipal.TryGetReadGrantEntityKind(entityPermission, out var permissionEntityKind))
                {
                    Assert.Equal(entity.EntityKind, permissionEntityKind);
                }
            }
            Assert.Empty(endpoint.Metadata.OfType<CoveAllowWithoutPermissionMetadata>());
            Assert.Empty(endpoint.Metadata.OfType<CoveAllowAnonymousMetadata>());
        }
    }

    [Fact]
    public void ContributesProvenancePermissions()
    {
        var definitions = CreateExtension().ContributePermissions().ToArray();

        Assert.Equal(
            [
                SegmentStudioExtension.ProvenanceReadPermission,
                SegmentStudioExtension.ProvenanceManagePermission,
                SegmentStudioExtension.LineageManagePermission,
                SegmentStudioExtension.LineageMaintenancePermission,
            ],
            definitions.Select(definition => definition.Key));
        Assert.All(definitions, definition => Assert.True(definition.GrantToAdminsByDefault));
    }

    private static string EndpointKey(RouteEndpoint endpoint)
    {
        var method = Assert.Single(endpoint.Metadata.GetMetadata<HttpMethodMetadata>()!.HttpMethods);
        return $"{method} {endpoint.RoutePattern.RawText}";
    }

    private sealed record EndpointPolicy(
        IReadOnlyList<string> Permissions,
        string? EntityKind = null,
        string? RouteValueName = null,
        string? EntityPermission = null);

    [Fact]
    public void DefinesCleanSchemaMigrations()
    {
        var migrations = CreateExtension().GetMigrations().ToArray();
        Assert.Equal(9, migrations.Length);
        Assert.Equal("000_adopt_legacy_migration_owner", migrations[0].Name);
        var migration = migrations[1];

        Assert.Equal("001_initial_schema", migration.Name);
        Assert.Equal(32, migration.UpSql.Split("CREATE TABLE ").Length - 1);
        Assert.Contains("CREATE TABLE segment_studio_items", migration.UpSql);
        Assert.Contains("CREATE TABLE segment_studio_segment_groups", migration.UpSql);
        Assert.Contains("CREATE TABLE segment_studio_lineage_nodes", migration.UpSql);
        Assert.Contains("CREATE TABLE segment_studio_native_recycle_bin", migration.UpSql);
        Assert.Contains("CREATE TABLE segment_studio_training_export_frames", migration.UpSql);
        Assert.Contains("CREATE VIEW segment_studio_review_segments", migration.UpSql);
        Assert.Contains("IX_segment_studio_review_segments_video_state_tag", migration.UpSql);
        Assert.Contains("IX_segment_studio_ai_segments_ingestion", migration.UpSql);
        Assert.Contains("CREATE OR REPLACE FUNCTION segment_studio_delete_rule_derivations", migration.UpSql);
        Assert.Contains("CREATE TRIGGER segment_studio_derivation_rules_delete_derivations", migration.UpSql);
        Assert.Contains("CREATE TRIGGER segment_studio_history_action_expire_receipt", migration.UpSql);
        Assert.Contains("INSERT INTO segment_studio_sources", migration.UpSql);
        Assert.Contains("INSERT INTO segment_studio_installation_state", migration.UpSql);
        Assert.Contains("VALUES (1, FALSE, FALSE, CURRENT_TIMESTAMP)", migration.UpSql);

        Assert.DoesNotContain("segment_studio_workspaces", migration.UpSql);
        Assert.DoesNotContain("segment_studio_workspace_markers", migration.UpSql);
        Assert.DoesNotContain("segment_studio_marker_provenance", migration.UpSql);
        Assert.DoesNotContain("segment_studio_candidates", migration.UpSql);
        Assert.DoesNotContain("segment_studio_item_compatibility", migration.UpSql);
        Assert.DoesNotContain("segment_studio_marker_replacement_runs", migration.UpSql);
        Assert.DoesNotContain("segment_studio_marker_replacement_receipts", migration.UpSql);
        Assert.DoesNotContain("segment_studio_slot_import_runs", migration.UpSql);

        Assert.Equal("002_corresponding_tags", migrations[2].Name);
        Assert.Contains("ADD COLUMN source_tag_id", migrations[2].UpSql);
        Assert.DoesNotContain("segment_studio_corresponding_tag_mappings", migrations[2].UpSql);
        Assert.Equal("004_tag_delete_cascade", migrations[4].Name);
        Assert.Equal("003_remove_corresponding_tags", migrations[3].Name);
        Assert.Contains("DROP TABLE IF EXISTS segment_studio_corresponding_tag_mappings", migrations[3].UpSql);
        Assert.Equal("005_delete_cascade_indexes", migrations[5].Name);
        Assert.Contains("\"IX_segment_studio_items_video_id\"", migrations[5].UpSql);
        Assert.Contains("\"IX_segment_studio_items_tag_id\"", migrations[5].UpSql);
        Assert.Contains("\"IX_segment_studio_history_sessions_video_id\"", migrations[5].UpSql);
        Assert.Contains("\"IX_segment_studio_segment_operations_item_id\"", migrations[5].UpSql);
        Assert.Contains("\"IX_segment_studio_native_recycle_bin_tag_id\"", migrations[5].UpSql);
        Assert.Equal("006_ai_raw_results", migrations[6].Name);
        Assert.Contains("CREATE TABLE segment_studio_ai_raw_results", migrations[6].UpSql);
        Assert.Contains("REFERENCES segment_studio_analysis_runs(id) ON DELETE CASCADE", migrations[6].UpSql);
        Assert.Equal("007_browse_created_index", migrations[7].Name);
        Assert.Contains("\"IX_segment_studio_items_owned_created\"", migrations[7].UpSql);
        Assert.Equal(1, migrations[7].UpSql.Split("CREATE INDEX").Length - 1);
        Assert.Equal("008_play_on_select", migrations[8].Name);
        Assert.Contains("ADD COLUMN IF NOT EXISTS play_on_select boolean NOT NULL DEFAULT false", migrations[8].UpSql);
    }

    [Fact]
    public void EditorReadsItemMetadataPerItemInsteadOfPreloadingIt()
    {
        var source = File.ReadAllText(Path.Combine(
            AppContext.BaseDirectory,
            "..", "..", "..", "..", "..",
            "src", "SegmentStudio", "SegmentStudioExtension.cs"));
        var editor = source[source.IndexOf("\"/api/plugins/segment-studio/videos/{videoId:int}/editor\"", StringComparison.Ordinal)..];
        editor = editor[..editor.IndexOf("endpoints.Map", StringComparison.Ordinal)];

        // Provenance for every item made each editor load several megabytes; the editor reads one item at a time.
        Assert.DoesNotContain("SegmentEditorMetadataService.LoadAsync", editor);
        Assert.Contains("\"/api/plugins/segment-studio/videos/{videoId:int}/items/{itemId:long}/metadata\"", source);
    }

    [Fact]
    public void OpenInSegmentStudioIsOfferedOnlyOnTheVideoPage()
    {
        // The editor renders the host's video actions so Run AI is at hand. It
        // reports its own page type, and this action is limited to the video page,
        // so Segment Studio does not offer to open itself inside its own editor.
        var action = Assert.Single(
            CreateExtension().GetUIManifest().Actions,
            action => action.Id == SegmentStudioExtension.OpenInSegmentStudioActionId);

        Assert.Equal(new[] { "video" }, action.Pages);
        Assert.Equal(new[] { "video" }, action.EntityTypes);
        Assert.Equal("toolbar", action.ActionType);
    }

    [Fact]
    public void CapabilityFilterHoldsSharedModeLockAcrossEndpointExecution()
    {
        var source = File.ReadAllText(Path.Combine(
            AppContext.BaseDirectory,
            "..",
            "..",
            "..",
            "..",
            "..",
            "src",
            "SegmentStudio",
            "SegmentStudioFeatureProfile.cs"));
        var filter = source.IndexOf(
            "builder.AddEndpointFilter",
            StringComparison.Ordinal);
        var sharedLock = source.IndexOf(
            "SegmentStudioModeLock.AcquireSharedAsync",
            filter,
            StringComparison.Ordinal);
        var profileCheck = source.IndexOf(
            "SegmentStudioFeatureProfileService.GetAsync",
            sharedLock,
            StringComparison.Ordinal);
        var endpointExecution = source.IndexOf(
            "return await next(context)",
            profileCheck,
            StringComparison.Ordinal);

        Assert.True(filter >= 0);
        Assert.True(sharedLock > filter);
        Assert.True(profileCheck > sharedLock);
        Assert.True(endpointExecution > profileCheck);
    }

    [Fact]
    public void BasicMutationEndpointsRejectHistoryReceiptReplayBeforeMutation()
    {
        var source = File.ReadAllText(Path.Combine(
            AppContext.BaseDirectory,
            "..",
            "..",
            "..",
            "..",
            "..",
            "src",
            "SegmentStudio",
            "SegmentStudioExtension.cs"));

        Assert.Equal(
            7,
            source.Split(
                "if (history?.Exists == true)",
                StringSplitOptions.None).Length - 1);
        Assert.Equal(
            2,
            source.Split(
                "if (basicHistory?.Exists == true)",
                StringSplitOptions.None).Length - 1);
        Assert.Contains(
            "history_receipt_replayed",
            source);
        Assert.Contains(
            "await SegmentStudioReviewLock.AcquireAsync(db, videoId, ct);",
            source);
    }

    [Fact]
    public void ContributesParameterizedEditorThroughTheGenericPageRoute()
    {
        var extension = CreateExtension();

        var page = Assert.Single(extension.GetUIManifest().Pages);

        Assert.Equal("segment-studio", page.Route);
        Assert.Equal("segment-studio/:id", page.DetailRoute);
        Assert.Equal("SegmentStudioPage", page.ComponentName);
    }

    /// <summary>Registers the services minimal-API parameter inference needs to map every endpoint.</summary>
    internal static void AddEndpointServicePlaceholders(IServiceCollection services)
    {
        services.AddScoped<Cove.Core.Auth.IAuthorizationService>(_ => null!);
        services.AddScoped<Cove.Core.Events.IEventBus>(_ => null!);
        services.AddScoped<Cove.Core.Interfaces.IFieldProvenanceService>(_ => null!);
        services.AddScoped<ISegmentSourceRegistry>(_ => null!);
        services.AddScoped<ILineageNodeService>(_ => null!);
        services.AddScoped<ISegmentProvenanceService>(_ => null!);
        services.AddScoped<ISegmentDuplicationProvenanceService>(_ => null!);
        services.AddScoped<IDerivationGraphService>(_ => null!);
        services.AddScoped<ILineageMutationService>(_ => null!);
        services.AddScoped<ILineageReconciliationService>(_ => null!);
        services.AddScoped<ISegmentLineageDeletionService>(_ => null!);
        services.AddScoped<ILineageIntegrityService>(_ => null!);
        services.AddScoped<INativeAiProvenanceIngestionService>(_ => null!);
        services.AddScoped<INativeSegmentImportService>(_ => null!);
        services.AddSingleton<IJobService>(_ => null!);
        services.AddScoped<IPerformerRepository>(_ => null!);
    }

    internal static SegmentStudioExtension CreateExtension()
    {
        var extension = new SegmentStudioExtension();
        ((IManifestAware)extension).ApplyManifest(new ExtensionManifestFile
        {
            Id = "segment-studio",
            Name = "Segment Studio",
            Version = "0.2.0",
        });
        return extension;
    }
}
