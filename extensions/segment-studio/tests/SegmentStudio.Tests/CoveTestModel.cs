namespace SegmentStudio.Tests;

using Cove.Core.Entities;
using Microsoft.EntityFrameworkCore;

/// <summary>Model settings that the tests' own contexts need from Cove's configuration.</summary>
internal static class CoveTestModel
{
    /// <summary>
    /// Cove 1.9.0 and later store a video file's probe data, with its audio and subtitle track lists, in a JSON
    /// column that only Cove's own model configuration maps. A test context that reaches <see cref="VideoFile"/>
    /// without that configuration would take the track lists for tables without a key and fail to build its model.
    /// The type is looked up by name so that the tests also build against Cove versions that do not have it.
    /// </summary>
    private static readonly Type? ProbeMetadata =
        typeof(VideoFile).Assembly.GetType("Cove.Core.Entities.VideoFileProbeMetadata");

    /// <summary>Leave out the Cove data that the test contexts cannot map without Cove's configuration.</summary>
    public static ModelBuilder IgnoreCoveJsonColumns(this ModelBuilder modelBuilder)
    {
        if (ProbeMetadata is not null)
        {
            modelBuilder.Ignore(ProbeMetadata);
        }

        return modelBuilder;
    }
}
