import test from "node:test";
import { assert, fs, manifest, repositoryRoot, source, sourceByModule, TestElement, ui } from "../SegmentStudioUiHarness.mjs";
test("legacy discovery links and saved views become Cove video criteria and Segment Studio filters", () => {
  const owner = "com.midnightrider.segment-studio";
  assert.deepEqual(
    ui.migrateLegacyDiscoveryFilter({
      segments: "has",
      reviewState: "approved",
      segmentTagId: 17,
      videoTagIds: [41, 42],
      performerIds: [21, 22],
      studioId: 31,
      shotBoundaries: "none",
    }),
    {
      tagsCriterion: { modifier: "INCLUDES", value: [41, 42] },
      performersCriterion: { modifier: "INCLUDES", value: [21, 22] },
      studiosCriterion: { modifier: "INCLUDES", value: [31] },
      extensionCriteria: [
        { extensionId: owner, filterId: "has-segments", modifier: "equals", value: true },
        { extensionId: owner, filterId: "review-state", modifier: "equals", value: "approved" },
        { extensionId: owner, filterId: "has-shot-boundaries", modifier: "equals", value: false },
        { extensionId: owner, filterId: "segment-tags", modifier: "includes", value: { value: [17] } },
      ],
    },
  );
  assert.deepEqual(ui.migrateLegacyDiscoveryFilter({ tagId: 19 }).extensionCriteria, [
    { extensionId: owner, filterId: "segment-tags", modifier: "includes", value: { value: [19] } },
  ]);

  const criteria = ui.migrateLegacyDiscoveryFilter({
    hasSegmentsCriterion: { modifier: "EQUALS", value: true },
    reviewStateCriterion: { modifier: "EQUALS", value: "unreviewed" },
    segmentTagsCriterion: { modifier: "INCLUDES_ALL", value: [17, 18], excludes: [19], depth: -1 },
    shotBoundariesCriterion: { modifier: "EQUALS", value: false },
    tagsCriterion: { modifier: "INCLUDES_ALL", value: [41], excludes: [43], depth: -1 },
    extensionCriteria: [
      { extensionId: "other.extension", filterId: "kept", modifier: "equals", value: true },
      { extensionId: owner, filterId: "has-segments", modifier: "equals", value: false },
    ],
  });
  assert.deepEqual(criteria.tagsCriterion, { modifier: "INCLUDES_ALL", value: [41], excludes: [43], depth: -1 });
  assert.deepEqual(criteria.extensionCriteria, [
    { extensionId: "other.extension", filterId: "kept", modifier: "equals", value: true },
    { extensionId: owner, filterId: "has-segments", modifier: "equals", value: false },
    { extensionId: owner, filterId: "review-state", modifier: "equals", value: "unreviewed" },
    { extensionId: owner, filterId: "has-shot-boundaries", modifier: "equals", value: false },
    { extensionId: owner, filterId: "segment-tags", modifier: "includesall", value: { value: [17, 18], excludes: [19], depth: -1 } },
  ]);
  assert.deepEqual(
    ui.migrateLegacyDiscoveryFilter({ segmentTagsCriterion: { modifier: "IS_NULL" } }).extensionCriteria,
    [{ extensionId: owner, filterId: "segment-tags", modifier: "isnull", value: {} }],
  );

  assert.deepEqual(
    ui.migrateLegacyDiscoveryFilter({ reviewState: "approved", shotBoundaries: "has", segments: "has" }, { fullMode: false }).extensionCriteria,
    [{ extensionId: owner, filterId: "has-segments", modifier: "equals", value: true }],
  );
  assert.equal(ui.migrateLegacyDiscoveryFilter({ reviewState: "approved" }, { fullMode: false }).extensionCriteria, undefined);

  const current = { tagsCriterion: { modifier: "INCLUDES", value: [41] } };
  assert.equal(ui.migrateLegacyDiscoveryFilter(current), current);
});

test("video discovery sends Cove's video search request with retired sorts falling back", () => {
  const request = ui.buildDiscoveryFindRequest(
    { q: "sample", page: 3, perPage: 24, sort: "random", direction: "asc", seed: 2468 },
    {
      includeCompilationGroups: true,
      tagsCriterion: { modifier: "INCLUDES_ALL", value: [41] },
      extensionCriteria: [{ extensionId: "com.midnightrider.segment-studio", filterId: "segment-tags", modifier: "includesall", value: { value: [17] } }],
    },
  );

  assert.deepEqual(request, {
    findFilter: { page: 3, perPage: 24, sort: "random", direction: "asc", q: "sample", seed: 2468 },
    objectFilter: {
      tagsCriterion: { modifier: "includesAll", value: [41] },
      extensionCriteria: [{ extensionId: "com.midnightrider.segment-studio", filterId: "segment-tags", modifier: "includesall", value: { value: [17] } }],
    },
  });
  for (const sort of ["segment_count", "unreviewed_count"]) {
    const retired = ui.buildDiscoveryFindRequest({ page: 1, perPage: 24, sort, direction: "desc" }, {});
    assert.equal(retired.findFilter.sort, "title");
    assert.equal(retired.findFilter.direction, "asc");
  }
  assert.equal(ui.buildDiscoveryFindRequest({ sort: "updated_at", direction: "desc" }, {}).findFilter.sort, "updated_at");

  const discovery = source.slice(source.indexOf("function SegmentStudioDiscoveryPage"), source.indexOf("function SegmentStudioEditorPage"));
  assert.doesNotMatch(discovery, /requestJson\("\/review\/segments"/);
  assert.doesNotMatch(discovery, /\/drafts/);
  assert.doesNotMatch(discovery, /method:\s*["']PUT["']/);
});

test("video discovery keeps card selection without a private scan", () => {
  const discovery = sourceByModule["discovery/SegmentStudioDiscoveryPage.js"];
  const cards = sourceByModule["discovery/components.js"];
  const selectionButton = cards.slice(
    cards.indexOf("function DiscoverySelectionButton"),
    cards.indexOf("function DiscoveryCard"),
  );
  assert.match(discovery, /selectedIds:/);
  assert.match(cards, /aria-label": selected \? "Deselect item" : "Select item"/);
  assert.match(cards, /left-0\.5 top-0\.5 z-10 flex h-8 w-8/);
  assert.match(cards, /border-border bg-background\/95 text-transparent/);
  assert.match(cards, /M3\.5 8\.25 6\.5 11\.25 12\.5 4\.75/);
  assert.doesNotMatch(selectionButton, /rounded-full/);
  assert.match(discovery, /selectionActive: selectedIds\.size > 0/);
  assert.match(discovery, /\}, \[serializedFilter, serializedObjectFilter\]\);/);
  assert.doesNotMatch(discovery, /Full Scan|startSelectedAnalysis|runSelectedDiscoveryAnalysis|analysis\/status/);
});

test("video discovery selection mode toggles cards and extends ranges", () => {
  const first = ui.updateDiscoverySelection(new Set(), [11, 12, 13, 14], 12);
  assert.deepEqual([...first], [12]);

  const range = ui.updateDiscoverySelection(first, [11, 12, 13, 14], 14, 12, true);
  assert.deepEqual([...range], [12, 13, 14]);

  const toggled = ui.updateDiscoverySelection(range, [11, 12, 13, 14], 13);
  assert.deepEqual([...toggled], [12, 14]);

  const cards = sourceByModule["discovery/components.js"];
  assert.match(cards, /onClick: selectionActive \? \(event\) =>/);
  assert.match(cards, /onSelect\(item\.videoId, event\.shiftKey\)/);
  assert.match(cards, /if \(event\.button === 0\) onSelect\(item\.videoId, event\.shiftKey\)/);
  assert.match(cards, /selectionActive \? null : h\("a"/);
  assert.match(cards, /h\(selectionActive \? "div" : "a"/);
});

test("video discovery cards combine Cove videos with Segment Studio counts", () => {
  assert.deepEqual(
    ui.toDiscoveryItem(
      { id: 7, title: " ", date: "2014-03-22", organized: true, isVr: false, updatedAt: "2026-01-01T00:00:00Z", files: [{ basename: "clip.mp4", duration: 658 }] },
      { videoId: 7, segmentCount: 3, unreviewedCount: 1, approvedCount: 2, rejectedCount: 0 },
    ),
    {
      videoId: 7,
      title: "clip.mp4",
      details: null,
      date: "2014-03-22",
      organized: true,
      isVr: false,
      duration: 658,
      updatedAt: "2026-01-01T00:00:00Z",
      segmentCount: 3,
      unreviewedCount: 1,
      approvedCount: 2,
      rejectedCount: 0,
    },
  );
  assert.equal(ui.toDiscoveryItem({ id: 8, files: [] }, undefined).title, "Video 8");
  assert.equal(ui.toDiscoveryItem({ id: 8, files: [] }, { videoId: 8, segmentCount: 2 }).unreviewedCount, 0);
  assert.deepEqual(
    ui.discoveryCriteria([{ id: "hasSegments" }, { id: "tags" }, { id: "performers" }]).map((criterion) => criterion.id),
    ["tags", "performers"],
  );
});

test("video discovery uses Cove's video search, criteria, and sorts", () => {
  const discovery = sourceByModule["discovery/SegmentStudioDiscoveryPage.js"];
  const runtime = sourceByModule["shared/runtime.js"];
  assert.match(discovery, /h\(ListPage/);
  assert.match(discovery, /filterMode: "videos"/);
  assert.match(discovery, /criteriaDefinitions = useMemo\(\(\) => discoveryCriteria\(VIDEO_CRITERIA\), \[\]\)/);
  assert.match(discovery, /sortOptions: VIDEO_SORT_OPTIONS/);
  assert.match(discovery, /requestCoveJson\("\/api\/videos\/find"/);
  assert.match(discovery, /requestJson\("\/videos\/segment-counts", \{\n      method: "POST"/);
  assert.match(discovery, /savedFilterScope:\s*DISCOVERY_SAVED_FILTER_SCOPE/);
  assert.match(discovery, /getDefaultFilter\(DISCOVERY_SAVED_FILTER_SCOPE\)/);
  assert.match(discovery, /defaultObjectFilter:\s*migrateLegacyDiscoveryFilter\(saved\.objectFilter \|\| \{\}, \{ fullMode: showReviewStates \}\)/);
  assert.match(discovery, /setObjectFilter\(next\); setFilter\(\{ \.\.\.filter, page: 1 \}\)/);
  assert.doesNotMatch(discovery, /setDisplayMode\("grid"\)|q: ""/);
  assert.doesNotMatch(discovery, /initialState:/);
  assert.doesNotMatch(discovery, /h\(DetailListToolbar/);
  assert.doesNotMatch(discovery, /h\(DetailListPagination/);
  assert.match(runtime, /VIDEO_CRITERIA/);
  assert.match(runtime, /VIDEO_SORT_OPTIONS/);
});

test("video discovery ID filters normalize for URL reload persistence", () => {
  assert.deepEqual(ui.normalizeDiscoveryIds([42, "41", 42, 0, "bad"]), [42, 41]);
  assert.deepEqual(ui.normalizeDiscoveryIds("21,22,21"), [21, 22]);
  assert.deepEqual(ui.normalizeDiscoveryIds(null), []);
});

test("direct editor has no workspace creation gate", () => {
  assert.doesNotMatch(source, /\/workspace/);
  assert.doesNotMatch(source, /Start review|Resume review|Review not started/);
  assert.match(source, /\/videos\/\$\{video\.id\}\/segments\/\$\{segment\.id\}/);
  assert.doesNotMatch(source, /changes save immediately/);
  assert.match(source, /LaneReviewCounts, \{ key: "review-counts", counts: visibleCounts \}/);
});

test("Basic and Full modes are database-backed per-user settings", () => {
  assert.equal(ui.normalizeSegmentStudioMode("editor"), "editor");
  assert.equal(ui.normalizeSegmentStudioMode("review"), "review");
  assert.equal(ui.normalizeSegmentStudioMode("unexpected"), "editor");
  assert.doesNotMatch(source, /segment-studio\.mode\.v1/);
  assert.doesNotMatch(source, /readSegmentStudioMode|writeSegmentStudioMode/);
  assert.match(source, /requestJson\("\/preferences"/);
  assert.match(source, /Mode is saved to your Cove user account/);
  assert.doesNotMatch(source, /requestJson\("\/compatibility"/);
  assert.match(source, /legacyCompatibilityRequired/);
  assert.doesNotMatch(source, /SegmentStudioLegacyTabs/);
  assert.match(source, /value: "basic" }, "Basic"/);
  assert.match(source, /value: "full" }, "Full"/);
  assert.match(source, /normalizeSegmentStudioFeatureProfile/);
  const settings = source.slice(source.indexOf("function SegmentStudioSettingsPage"), source.indexOf("function SegmentStudioTabs"));
  assert.match(settings, /SegmentStudioModeSelector/);
  const discovery = source.slice(source.indexOf("function SegmentStudioDiscoveryPage"), source.indexOf("function SegmentStudioEditorPage"));
  assert.doesNotMatch(discovery, /SegmentStudioModeSelector/);
});

test("workflow settings explain the Basic and Full storage boundary", () => {
  const settings = source.slice(
    source.indexOf('h("section", { key: "mode"'),
    source.indexOf('h("div", { key: "derivation-rules-panel"'),
  );
  assert.match(settings, /Create and edit ordinary Cove segments directly/);
  assert.match(settings, /No Segment Studio registration or review decision is required/);
  assert.match(settings, /Adds Segment Studio-owned drafts, review, performer slots, derivation/);
  assert.match(settings, /Live segments are preserved when modes change/);
  assert.match(settings, /clears Basic undo history/);
  assert.match(settings, /Materialized derivations remain Segment Studio-owned and appear only in Full/);
});

test("selected segments read provenance for the selected item instead of preloading every item", () => {
  // A merge returns its survivor's metadata with the projection; any other selection is read from its item.
  assert.match(source, /detail\.itemMetadata\?\.\[metadataItemId\]/);
  assert.match(sourceByModule["editor/SegmentEditor.js"], /requestJson\(`\/videos\/\$\{video\.id\}\/items\/\$\{metadataItemId\}\/metadata`/);
  assert.match(sourceByModule["editor/SegmentEditor.js"], /loading: itemMetadataState\.loading/);
  assert.match(source, /selectedSegment\?\.fieldProvenance/);
  assert.doesNotMatch(sourceByModule["editor/SegmentEditor.js"], /`\/items\/\$\{itemId\}\/provenance`/);
  assert.doesNotMatch(sourceByModule["editor/SegmentEditor.js"], /`\/videos\/\$\{video\.id\}\/segments\/\$\{nativeSegmentId\}\/provenance`/);
  assert.match(source, /aria-label": "Segment provenance"/);
  assert.equal(ui.provenanceSourceLabel("ext:segment-studio:stash-marker-studio"), "Stash Marker Studio · legacy");
  assert.equal(ui.provenanceSourceLabel("segment-studio/user"), "Manual");
  assert.equal(ui.provenanceSourceLabel("ext:ai.tagging"), "Cove AI Tagging");
  assert.equal(ui.provenanceSourceLabel("tpdb"), "TPDB");
  assert.equal(ui.provenanceSourceLabel(" TPDB ", "The Porn Database"), "The Porn Database");
  assert.equal(ui.compactProvenanceSummary({ items: [] }, "ext:segment-studio:stash-marker-studio"), "Stash Marker Studio · legacy");
  assert.equal(ui.compactProvenanceSummary({ items: [
    { sourceKey: "ext:ai.tagging", sourceDisplayName: "Cove AI Tagging" },
    { sourceKey: "user", sourceDisplayName: "Manual" },
  ] }), "Cove AI Tagging +1");
  assert.match(source, /"aria-expanded": open/);
  assert.match(source, /Detailed run and model information was not recorded/);
  assert.match(source, /assertion\.activityExternalRunId \|\| assertion\.sourceRunId/);
  assert.doesNotMatch(source, /Source \$\{segment\.sourceKey \|\| "unknown"\}/);
});

test("selected segments use their item lineage and derived tags are read-only", () => {
  assert.match(source, /selectedItemMetadata\?\.lineage \|\| null/);
  assert.doesNotMatch(sourceByModule["editor/SegmentEditor.js"], /requestJson\(`\/items\/\$\{itemId\}\/lineage`/);
  assert.match(source, /"aria-label": "Segment lineage"/);
  assert.match(source, /function DerivedSegmentIcon/);
  assert.match(source, /title: "Derived segment"/);
  assert.match(source, /"aria-label": "Derived segment"/);
  assert.match(source, /segment\.isDerived \? h\(DerivedSegmentIcon/);
  assert.match(source, /selectedSegment\?\.isDerived \? h\(DerivedSegmentIcon/);
  // Until lineage loads, the derived flag decides whether the tag is read-only, so typing is never blocked.
  assert.match(source, /disabled: tagEditorLockedBySave\(selectionBusy \? savingSegmentId \?\? -1 : null, selectedSegment\.id, creatingSegmentId\)\s*\|\| \(lineage\.data \? lineage\.data\.tagReadOnly === true : selectedSegment\.isDerived === true\)/);
  assert.doesNotMatch(source, /lineage\.loading === true/);
  assert.match(source, /This tag is read-only because it is set by a derivation rule\./);
  assert.match(source, /onNavigateLineageItem\(parent\.itemId\)/);
});

test("derived segments can be hidden with a persistent accessible editor control", () => {
  const segments = [
    { id: 1, isDerived: false },
    { id: 2, isDerived: true },
    { id: 3 },
  ];
  assert.deepEqual(ui.filterDerivedSegments(segments, false), segments);
  assert.deepEqual(ui.filterDerivedSegments(segments, true).map((segment) => segment.id), [1, 3]);
  assert.equal(ui.parseHideDerivedSegmentsPreference("true"), true);
  assert.equal(ui.parseHideDerivedSegmentsPreference("false"), false);
  assert.equal(ui.parseHideDerivedSegmentsPreference("anything-else"), false);
  assert.match(source, /segment-studio\.hide-derived-segments\.v1/);
  assert.match(source, /Hide derived segments/);
  assert.match(source, /checked: hideDerivedSegments/);
  assert.match(source, /onHideDerivedChange\(event\.target\.checked\)/);
  assert.match(source, /selectedSegmentIdRef\.current = selectedSegment\?\.id \?\? null/);
  assert.match(source, /No segments match the current editor filters\./);
  assert.match(source, /h\(DerivedSegmentIcon/);
});

test("editor filters consistently combine review, any-slot performer, provenance, derivation, and AI confidence", () => {
  const segments = [
    { id: 1, reviewState: "approved", sourceKey: "user", confidence: null, isDerived: false },
    { id: 2, reviewState: "unreviewed", sourceKey: "ext:ai.tagging", confidence: 0.35, isDerived: false },
    { id: 3, reviewState: "unreviewed", sourceKey: "ext:ai.tagging", confidence: 0.8, isDerived: true },
    { id: 4, reviewState: "rejected", sourceKey: "tpdb", confidence: 0.6, isDerived: false },
  ];
  const slots = [
    { segmentId: 1, performerId: 10, label: "Giver" },
    { segmentId: 2, performerId: 20, label: "Receiver" },
    { segmentId: 3, performerId: 10, label: "Receiver" },
    { segmentId: 4, performerId: null, label: "Receiver" },
  ];
  const defaults = ui.normalizeEditorSegmentFilters({});
  assert.deepEqual(defaults, {
    reviewStates: ["unreviewed", "approved", "rejected"],
    performerId: null,
    tagId: null,
    segmentGroupId: null,
    sourceKey: null,
    confidenceMin: 0,
    confidenceMax: 1,
    includeUnscored: true,
  });
  assert.deepEqual(ui.filterEditorSegments(segments, slots, defaults, false).map((segment) => segment.id), [1, 2, 3, 4]);
  assert.deepEqual(ui.filterEditorSegments(segments, slots, {
    reviewStates: ["unreviewed"],
    performerId: 10,
    sourceKey: "ext:ai.tagging",
    confidenceMin: 0.5,
    confidenceMax: 0.9,
  }, true).map((segment) => segment.id), []);
  assert.deepEqual(ui.filterEditorSegments(segments, slots, {
    reviewStates: ["unreviewed"],
    performerId: 10,
    sourceKey: "ext:ai.tagging",
    confidenceMin: 0.5,
    confidenceMax: 0.9,
  }, false).map((segment) => segment.id), [3]);
  assert.deepEqual(ui.filterEditorSegments(segments, slots, {
    reviewStates: ["approved", "rejected"],
    performerId: null,
    sourceKey: null,
    confidenceMin: 0.5,
    confidenceMax: 0.7,
  }, false).map((segment) => segment.id), [1, 4]);
  assert.deepEqual(ui.normalizeEditorSegmentFilters({ reviewStates: [], confidenceMin: 0.9, confidenceMax: 0.2 }), {
    reviewStates: [],
    performerId: null,
    tagId: null,
    segmentGroupId: null,
    sourceKey: null,
    confidenceMin: 0.2,
    confidenceMax: 0.9,
    includeUnscored: true,
  });
  assert.deepEqual(ui.normalizeEditorSegmentFilters({ confidenceMin: "invalid", confidenceMax: Infinity }), defaults);
  assert.equal(ui.activeEditorFilterCount(defaults, false), 0);
  assert.equal(ui.activeEditorFilterCount({
    reviewStates: ["approved"],
    performerId: 10,
    sourceKey: "user",
    confidenceMin: 0.2,
    confidenceMax: 0.8,
  }, true), 5);
  assert.equal(ui.dualRangeValueFromPointer(75, 50, 100), 0.25);
  assert.equal(ui.dualRangeValueFromPointer(85.6, 50, 100), 0.36);
  assert.equal(ui.dualRangeValueFromPointer(20, 50, 100), 0);
  assert.equal(ui.dualRangeValueFromPointer(180, 50, 100), 1);
  assert.equal(ui.dualRangeValueFromPointer(NaN, 50, 100), 0);
  const collapsedFromMinimum = ui.updateDualRangeValues(0.2, 0.6, "minimum", 0.6);
  assert.deepEqual(collapsedFromMinimum, { minimum: 0.6, maximum: 0.6, coincidentTop: "maximum" });
  assert.deepEqual(
    ui.updateDualRangeValues(collapsedFromMinimum.minimum, collapsedFromMinimum.maximum, collapsedFromMinimum.coincidentTop, 0.8),
    { minimum: 0.6, maximum: 0.8, coincidentTop: "maximum" },
  );
  const collapsedFromMaximum = ui.updateDualRangeValues(0.4, 0.8, "maximum", 0.4);
  assert.deepEqual(collapsedFromMaximum, { minimum: 0.4, maximum: 0.4, coincidentTop: "minimum" });
  assert.deepEqual(
    ui.updateDualRangeValues(collapsedFromMaximum.minimum, collapsedFromMaximum.maximum, collapsedFromMaximum.coincidentTop, 0.2),
    { minimum: 0.2, maximum: 0.4, coincidentTop: "minimum" },
  );

  const filterUi = source.slice(source.indexOf("function EditorFiltersDialog"), source.indexOf("function SegmentEditor"));
  const editor = source.slice(source.indexOf("function SegmentEditor"), source.indexOf("const DISCOVERY_URL_OPTIONS"));
  assert.match(filterUi, /Editor filters/);
  assert.match(filterUi, /Any assigned slot/);
  // The group filter offers the groups this video's segments fall into, plus the one already selected.
  assert.match(filterUi, /const groupOptions = \(segmentGroups \|\| \[\]\)\.filter\(\(group\) =>\s*Number\(group\.id\) === normalized\.segmentGroupId\s*\|\| \(group\.tags \|\| \[\]\)\.some\(\(tag\) => segmentTagIds\.has\(Number\(tag\.tagId\)\)\)\)/);
  assert.match(filterUi, /\.\.\.groupOptions\.map\(\(group\) =>/);
  assert.match(source, /Minimum AI confidence/);
  assert.match(source, /Maximum AI confidence/);
  assert.match(source, /data-confidence-range/);
  assert.match(source, /zIndex: minimum === maximum && coincidentTop === kind \? 2 : 1/);
  assert.equal((source.match(/role: "slider"/g) || []).length, 2);
  assert.doesNotMatch(filterUi, /type: "range"/);
  assert.match(filterUi, /tabIndex: -1,\s*onKeyDownCapture: trapModalFocus/);
  assert.match(editor, /ref: filtersButtonRef/);
  assert.match(editor, /filtersButtonRef\.current\.focus\(\{ preventScroll: true \}\)/);
  assert.match(editor, /onClose: closeEditorFilters/);
  assert.doesNotMatch(editor, /key: "rail-tools"[\s\S]*setFilter\(state\)/);
});

test("root tag changes preview every destructive lineage effect before execution", () => {
  assert.match(source, /\/tag-change\/preview/);
  assert.match(source, /preview\.removedEdgeIds\.length/);
  assert.match(source, /preview\.deletedItemIds\.length/);
  assert.match(source, /window\.confirm\(/);
  assert.match(source, /componentFingerprint: preview\.componentFingerprint/);
  assert.match(source, /\/tag-change\/execute/);
});

test("dependency deletion previews exact effects and always asks for confirmation", () => {
  assert.doesNotMatch(source, /lineageDeletePolicy/);
  assert.doesNotMatch(source, /Lineage deletion/);
  assert.match(source, /\/delete\/preview/);
  assert.match(source, /preview\.permissionFailureCount/);
  assert.match(source, /preview\.integrityWarnings/);
  assert.match(source, /preview\.selectedSegmentCount/);
  assert.match(source, /preview\.dependentSegmentCount/);
  assert.match(source, /preview\.retainedSharedSegmentCount/);
  assert.doesNotMatch(source, /requiresTypedConfirmation/);
  assert.doesNotMatch(source, /DELETE SEGMENTS/);
  assert.match(source, /\/delete\/execute/);
  assert.match(source, /fingerprint: preview\.fingerprint/);
});

test("settings keep lineage repair machinery out of the rule-management view", () => {
  const settings = source.slice(
    source.indexOf("function SegmentStudioSettingsPage"),
    source.indexOf("function SegmentStudioTabs"),
  );

  assert.doesNotMatch(settings, /Lineage maintenance/);
  assert.doesNotMatch(settings, /\/maintenance\/lineage\/issues/);
  assert.doesNotMatch(settings, /restore-tag/);
  assert.doesNotMatch(settings, /Pause lineage writes/);
  assert.doesNotMatch(settings, /Ingest native AI provenance/);
});

test("Full editor opens owned and native items in the unified editor", () => {
  assert.match(source, /\/review\/segments/);
  assert.match(source, /Create segment at the playhead/);
  assert.doesNotMatch(source, /key: "create-segment"/);
  assert.doesNotMatch(source, /requestedNativeEditor|editor=native/);
  assert.match(source, /compatibilityMode: mode === "review", profile/);
  assert.match(source, /const approvedDrafts = useMemo\(\s*\(\) => segments\.filter\(\(segment\) => isPublishableApprovedDraft\(segment\)\),\s*\[segments\],\s*\);[\s\S]{0,120}const approvedDraftCount = approvedDrafts\.length/);
  assert.match(source, /`Publish approved\$\{approvedDraftCount \? ` \(\$\{approvedDraftCount\}\)` : ""\}`/);
  assert.doesNotMatch(source, /"Complete review"/);
  assert.match(source, /\/complete-review/);
  assert.doesNotMatch(source, /\?workflow=full/);
  assert.match(source, /const editorPath = \(requestedVideoId\)/);
  assert.match(source, /requestJson\(editorPath\(request\.videoId\)\)/);
});

test("Full editor previews rejected dependency deletion through the Stash shortcut", () => {
  const editor = source.slice(source.indexOf("function SegmentEditor"), source.indexOf("const DISCOVERY_URL_OPTIONS"));
  assert.match(editor, /system\.deleteRejected/);
  assert.match(editor, /\/videos\/\$\{video\.id\}\/rejected\/deletion\/preview/);
  assert.match(editor, /\/videos\/\$\{video\.id\}\/rejected\/deletion\/execute/);
  assert.match(editor, /segment\.reviewState === "approved"/);
  assert.match(editor, /\/complete-review/);
});

test("manual segment creation matches the Stash Marker Studio shortcut contract", () => {
  assert.equal(ui.findEditorShortcut({ key: "a", ctrlKey: false, metaKey: false, altKey: false, shiftKey: false }, false)?.id, "marker.create");
  assert.equal(ui.findEditorShortcut({ key: "d", ctrlKey: false, metaKey: false, altKey: false, shiftKey: false }, false)?.id, "marker.duplicate");
  assert.equal(ui.findEditorShortcut({ key: "D", ctrlKey: false, metaKey: false, altKey: false, shiftKey: true }, false)?.id, "marker.duplicateAtPlayhead");
  assert.equal(ui.findEditorShortcut({ key: "s", ctrlKey: false, metaKey: false, altKey: false, shiftKey: false }, false)?.id, "marker.split");
  assert.match(source, /description: "Create segment at the playhead"/);
  assert.match(source, /startSec \+ 20/);
  assert.match(source, /shortcut\.id === "marker\.create"/);
  assert.match(source, /shortcut\.id === "marker\.duplicate"/);
  assert.match(source, /shortcut\.id === "marker\.duplicateAtPlayhead"/);
  assert.match(source, /shortcut\.id === "marker\.split"/);
  assert.match(source, /Create segment at the playhead/);
  const editor = source.slice(source.indexOf("function SegmentEditor"), source.indexOf("const DISCOVERY_URL_OPTIONS"));
  assert.doesNotMatch(editor, /window\.prompt\("Segment tag ID"/);
  assert.match(editor, /resolveSegmentCreationAction\(segments, selectedSegment, requestedTagId\)/);
  assert.match(editor, /pendingTagEditSegmentIdRef\.current = createdSegment\.id/);
  assert.match(editor, /replaceSegmentSelection\(createdSegment\.id\)/);
  assert.match(source, /shouldAcceptCurrentTagFromEnter\(event, selectedSegment\.tagName\)[\s\S]*saveTag\(selectedSegment\.tagId\)/);
  assert.match(editor, /createdIdentity = \{ itemId: result\.draft\?\.itemId \}/);
  assert.match(editor, /createdIdentity = \{ nativeSegmentId: created\.id \}/);
  assert.match(editor, /findSegmentByStableIdentity\(loaded\?\.segments, createdIdentity\)/);
  assert.match(editor, /duplicateIdentity = duplicateIdentityFromResponse\(false, result\)/);
  assert.match(editor, /duplicateIdentity = duplicateIdentityFromResponse\(true, duplicate\)/);
  assert.match(editor, /findSegmentByStableIdentity\(loaded\?\.segments, duplicateIdentity\)/);
  assert.match(editor, /replaceSegmentSelection\(duplicatedSegment\.id\)/);
  assert.deepEqual(ui.duplicateIdentityFromResponse(false, {
    createdDraft: { itemId: 91 },
  }), { itemId: 91 });
  assert.deepEqual(ui.duplicateIdentityFromResponse(true, {
    id: 42,
  }), { nativeSegmentId: 42 });
  assert.throws(() => ui.duplicateIdentityFromResponse(false, {
    createdDraft: {},
  }), /stable item identity/);
  assert.throws(() => ui.duplicateIdentityFromResponse(true, {}), /stable native identity/);
  assert.notEqual(
    ui.duplicateOperationKey(7, { published: true, id: 41, updatedAt: "first" }, false, 0),
    ui.duplicateOperationKey(7, { published: true, id: 42, updatedAt: "first" }, false, 0),
  );
  assert.notEqual(
    ui.duplicateOperationKey(7, { published: true, id: 41, updatedAt: "first" }, false, 0),
    ui.duplicateOperationKey(8, { published: true, id: 41, updatedAt: "first" }, false, 0),
  );
  assert.equal(
    ui.duplicateOperationKey(7, { published: true, id: 41, updatedAt: "first" }, true, 12.5),
    "duplicate-native:7:41:first:12.5",
  );
  assert.equal(
    ui.duplicateOperationKey(7, { published: false, itemId: 91, revision: 3 }, false, 0),
    "duplicate-draft:7:91:3:in-place",
  );
  const visibility = ui.editorVisibilityIncludingSegment({
    id: -91,
    reviewState: "approved",
    sourceKey: "ext:ai.tagging",
    confidence: 0.905,
    isDerived: true,
  }, [
    { segmentId: -91, performerId: 8 },
  ], {
    reviewStates: ["unreviewed"],
    performerId: 7,
    sourceKey: "user",
    confidenceMin: 0,
    confidenceMax: 0.5,
  }, true);
  assert.deepEqual(visibility, {
    filters: {
      reviewStates: ["unreviewed", "approved"],
      performerId: null,
      tagId: null,
      segmentGroupId: null,
      sourceKey: null,
      confidenceMin: 0,
      confidenceMax: 0.91,
      includeUnscored: true,
    },
    hideDerivedSegments: false,
  });
  assert.equal(ui.filterEditorSegments([
    {
      id: -91,
      reviewState: "approved",
      sourceKey: "ext:ai.tagging",
      confidence: 0.905,
      isDerived: true,
    },
  ], [{ segmentId: -91, performerId: 8 }], visibility.filters, visibility.hideDerivedSegments).length, 1);
  assert.match(editor, /const pendingDuplicateRef = useRef\(null\)/);
  assert.match(editor, /pendingDuplicateRef\.current\?\.operationKey === operationKey/);
  assert.match(editor, /pendingDuplicateRef\.current = \{ operationKey, duplicateIdentity \}/);
  // The copy is selected through the shared helper both while temporary and once saved.
  assert.match(editor, /replaceSegmentSelection\(optimisticSegment\.id\)/);
  assert.match(editor, /Duplicate created, but the editor could not refresh it; repeat the duplicate shortcut to retry selection\./);
  assert.match(editor, /setTagEditing\(true\)/);
  assert.match(editor, /\[tagEditing, selectedSegmentId\]/);
});

test("new segments open the tag editor while their creation is still saving", () => {
  assert.equal(ui.tagEditorLockedBySave(null, 7, null), false);
  assert.equal(ui.tagEditorLockedBySave(-1, -5, -5), false);
  assert.equal(ui.tagEditorLockedBySave(-1, 7, -5), true);
  assert.equal(ui.tagEditorLockedBySave(-1, 7, null), true);
  assert.equal(ui.tagEditorLockedBySave(7, 7, null), true);

  const editor = source.slice(source.indexOf("function SegmentEditor"), source.indexOf("const DISCOVERY_URL_OPTIONS"));
  const creation = editor.slice(editor.indexOf("async function createSegment"), editor.indexOf("async function splitSegment"));
  const optimisticOpen = creation.indexOf("pendingTagEditSegmentIdRef.current = optimisticSegment.id");
  assert.ok(optimisticOpen > 0);
  assert.ok(optimisticOpen < creation.indexOf("await requestJson"));
  assert.match(creation, /setCreatingSegmentId\(optimisticSegment\.id\)/);
  assert.match(creation, /tagEditingRef\.current[\s\S]*pendingTagEditSegmentIdRef\.current = createdSegment\.id/);
  assert.ok(creation.indexOf("replaceSegmentSelection(createdSegment.id)") < creation.indexOf("await recordHistoryAction"));
  assert.match(source, /tagEditorLockedBySave\(selectionBusy \? savingSegmentId \?\? -1 : null, selectedSegment\.id, creatingSegmentId\)/);
  assert.match(editor, /if \(document\.activeElement === input\) return;/);
});

test("a held tag choice is replaced, kept or cleared against the server tag", () => {
  const segment = { id: -5, tagId: 1, tagName: "Original" };
  const first = ui.queueCreatedSegmentTagChoice(null, segment, 2, "Held");
  assert.deepEqual(first, { segmentId: -5, tagId: 2, tagName: "Held" });
  // Accepting the displayed tag without a label keeps the held label.
  assert.deepEqual(ui.queueCreatedSegmentTagChoice(first, segment, 2), first);
  assert.deepEqual(ui.queueCreatedSegmentTagChoice(first, segment, 3, "Other"), { segmentId: -5, tagId: 3, tagName: "Other" });
  assert.equal(ui.queueCreatedSegmentTagChoice(first, segment, 1, "Original"), null);
});

test("a held tag waits only while the tag field is open on its segment alone", () => {
  const editing = { tagEditing: true, selectedSegmentIds: [42], activeSegmentId: 42 };
  assert.equal(ui.heldTagReady(editing, 42), false);
  assert.equal(ui.heldTagReady({ ...editing, tagEditing: false }, 42), true);
  assert.equal(ui.heldTagReady({ ...editing, selectedSegmentIds: [7], activeSegmentId: 7 }, 42), true);
  assert.equal(ui.heldTagReady({ ...editing, selectedSegmentIds: [42, 7] }, 42), true);

  const held = { id: 42, itemId: null, nativeSegmentId: 42 };
  let list = ui.addPendingChange([], { op: "patch", targets: [held], values: { tagId: 9 }, meta: { kind: "held-tag", tagName: "Held" } });
  list = ui.addPendingChange(list, { op: "patch", targets: [{ id: 7, itemId: null, nativeSegmentId: 7 }], values: { startSec: 3 } });
  assert.equal(ui.heldTagChangeFor(list, held).meta.tagName, "Held");
  assert.equal(ui.heldTagChangeFor(list, { id: 7, itemId: null, nativeSegmentId: 7 }), null);
  assert.equal(ui.heldTagChangeFor(ui.settlePendingChange(list, list[0].id), held), null);
  assert.deepEqual(ui.pendingInsertedSegments(ui.addPendingChange(list, { op: "insert", segment: { id: -1 } })), [{ id: -1 }]);
});

test("empty videos choose a tag before creating their first swimlane", () => {
  assert.deepEqual(ui.resolveSegmentCreationAction([], null), { kind: "choose-tag" });
  assert.deepEqual(
    ui.resolveSegmentCreationAction([{ id: 1, tagId: 12 }], { id: 1, tagId: 12 }),
    { kind: "create", tagId: 12, openTagEditor: true },
  );
  assert.deepEqual(
    ui.resolveSegmentCreationAction([], null, 18),
    { kind: "create", tagId: 18, openTagEditor: false },
  );
  assert.deepEqual(
    ui.resolveSegmentCreationAction([{ id: 1, tagId: 12 }], null),
    { kind: "invalid-selection" },
  );

  const firstSegmentDialog = source.slice(
    source.indexOf("function FirstSegmentTagDialog"),
    source.indexOf("function EditorFiltersDialog"),
  );
  const editor = source.slice(source.indexOf("function SegmentEditor"), source.indexOf("const DISCOVERY_URL_OPTIONS"));
  assert.match(firstSegmentDialog, /Choose a tag for the first segment/);
  assert.match(firstSegmentDialog, /EntityReferenceSelector/);
  assert.match(firstSegmentDialog, /role: "dialog"/);
  assert.match(firstSegmentDialog, /onKeyDownCapture: trapModalFocus/);
  assert.match(editor, /firstSegmentTagOpen \? h\(FirstSegmentTagDialog/);
  assert.match(editor, /onSelect: \(tagId, tagName\) => createSegment\(tagId, tagName\)/);
  assert.match(editor, /if \(creation\.kind === "choose-tag"\)/);
  assert.match(editor, /pendingFirstSegmentStartSecRef\.current = startSec/);
  assert.match(editor, /Number\.isFinite\(pendingStartSec\) \? pendingStartSec : currentTime/);
});

test("Enter accepts an unchanged tag only when autocomplete and IME are idle", () => {
  const input = {
    value: "Alpha",
    getAttribute: () => null,
  };
  const currentTarget = {
    querySelector: (selector) => selector === "input" ? input : null,
  };
  const event = { key: "Enter", currentTarget, defaultPrevented: false, isComposing: false, keyCode: 13 };
  assert.equal(ui.shouldAcceptCurrentTagFromEnter(event, "Alpha"), true);
  assert.equal(ui.shouldAcceptCurrentTagFromEnter({ ...event, isComposing: true }, "Alpha"), false);
  assert.equal(ui.shouldAcceptCurrentTagFromEnter({ ...event, defaultPrevented: true }, "Alpha"), false);
  input.getAttribute = (name) => name === "aria-activedescendant" ? "tag-option-2" : null;
  assert.equal(ui.shouldAcceptCurrentTagFromEnter(event, "Alpha"), false);
  input.getAttribute = () => null;
  input.value = "Beta";
  assert.equal(ui.shouldAcceptCurrentTagFromEnter(event, "Alpha"), false);
});

test("editor mode exposes the complete recycling-bin workflow", () => {
  const move = source.slice(source.indexOf("async function moveToBin"), source.indexOf("async function loadLineage"));
  const bin = sourceByModule["recycling-bin/SegmentStudioBinPage.js"];
  assert.match(source, /\/move-to-bin/);
  assert.match(move, /selectedSegments/);
  assert.match(move, /segments\/move-to-bin/);
  assert.match(move, /notifyRecyclingBinChanged\(\)/);
  assert.doesNotMatch(move, /window\.confirm\("Move/);
  assert.match(source, /\/bin\/\$\{item\.itemId\}\/restore/);
  assert.match(source, /\/bin\/empty/);
  assert.match(bin, /Empty recycling bin/);
  assert.match(bin, /confirmEmptyRecyclingBin/);
  assert.match(source, /window\.confirm\(recyclingBinDeletionPrompt/);
  assert.match(bin, /system\.emptyBin/);
  assert.match(bin, /id: "system\.emptyBin"/);
  assert.doesNotMatch(bin, /mode: "basic"/);
  assert.match(bin, /useRegisterExtensionKeyboardActions/);
  assert.doesNotMatch(bin, /canHandleEditorShortcutEvent\(event, ownerDocument\)/);
  assert.ok((bin.match(/notifyRecyclingBinChanged\(\)/g) || []).length >= 2);
  assert.deepEqual(
    ui.recyclingBinDeletionSummary([
      { videoId: 10 },
      { videoId: 10 },
      { videoId: 20 },
    ], 3),
    { sceneCount: 2, segmentCount: 3 },
  );
  assert.equal(
    ui.recyclingBinDeletionPrompt([{ videoId: 10 }, { videoId: 10 }], 2),
    "Permanently delete 2 segments from 1 scene in the recycling bin? This cannot be undone.",
  );
  assert.match(source, /native ID/);
  assert.match(source, /Recycling bin/);
  assert.match(source, /segment-studio\.operations\.v1/);
  assert.match(source, /operationIdFor\(operationKey\)/);
  assert.match(source, /completeOperation\(operationKey\)/);
  assert.match(source, /operationDiscardsMissingImage\(operationKey\)/);
  assert.match(source, /rememberMissingImageDiscard\(operationKey\)/);
  assert.match(source, /error\.payload\?\.code !== "missing-image"/);
  assert.match(source, /discardMissingImage/);
});

test("Basic recycling errors preserve the fitted editor and only stale conflicts reload", () => {
  assert.match(source, /const splitLayout = useSplitEditorLayout\(\);/);
  assert.doesNotMatch(source, /useSplitEditorLayout\(\) && !error/);
  const move = source.slice(
    source.indexOf("async function moveToBin"),
    source.indexOf("async function applySegmentHistoryState"),
  );
  assert.match(move, /CANONICAL_SEGMENT_CHANGED/);
  assert.match(move, /setSaveMessage\(error\.message/);
  assert.match(source, /const canMoveSelectionToBin = !compatibilityMode/);
  assert.match(source, /selectedSegments\.every\(\(segment\) => segment\.nativeSegmentId != null/);
});

test("editor tag selection uses Cove's single autocomplete control", () => {
  const editor = source.slice(source.indexOf("function SegmentActiveEditor"), source.indexOf("const DISCOVERY_URL_OPTIONS"));
  assert.match(editor, /placeholder: "Find a tag…"/);
  assert.match(editor, /h\(EntityReferenceSelector/);
  assert.match(editor, /entityType: "tag"/);
  assert.match(editor, /selectedDisplay: "input"/);
  assert.match(editor, /creatable: false/);
  assert.match(editor, /allowCreate: false/);
  const tagEditor = editor.slice(editor.indexOf('key: "tag-editor"'), editor.indexOf('key: "selected"'));
  assert.doesNotMatch(tagEditor, /h\("select"/);
});

test("selected videos offer the host's contributed actions, not a private scan", () => {
  const discovery = sourceByModule["discovery/SegmentStudioDiscoveryPage.js"];

  // Run AI reaches Segment Studio because the host renders what extensions
  // contribute for a video selection, so it is the same action and the same
  // dialog as the native videos page rather than a second implementation. It
  // writes native segments too, so Basic mode offers selection as Full does.
  // Selection only feeds that bar, so it is offered whenever the host renders it.
  assert.match(discovery, /selectionActions: hasExtensionSelectionActions && selectedIds\.size > 0\n\s+\? h\(ExtensionSelectionActions, \{ entityType: "video", selectedIds \}\)\n\s+: null,/);
  for (const prop of ["selectedIds: hasExtensionSelectionActions ? selectedIds : undefined", "onSelectAll: hasExtensionSelectionActions ? selectAll : undefined", "onSelectNone: hasExtensionSelectionActions ? selectNone : undefined", "onInvertSelection: hasExtensionSelectionActions ? invertSelection : undefined"]) {
    assert.ok(discovery.includes(prop), prop);
  }
  assert.equal(discovery.split("onSelect: hasExtensionSelectionActions ? toggleSelection : null }").length - 1, 2);
  assert.doesNotMatch(discovery, /(selectedIds|onSelectAll|onSelectNone|onInvertSelection|selectionActions|onSelect):[^,\n]*showReviewStates/);
  assert.match(sourceByModule["shared/runtime.js"], /const hasExtensionSelectionActions = ExtensionSelectionActions !== MissingHostComponent;/);

  // Segment Studio governs its own deletion through ownership and lineage, so the
  // native bulk mutations that would bypass those rules stay out of this bar.
  assert.doesNotMatch(discovery, /VideoSelectionActions/);
  assert.doesNotMatch(discovery, /Full Scan|startSelectedAnalysis|runSelectedDiscoveryAnalysis/);
});

test("video discovery sends the advanced filter beside the object filter, as Cove's Videos page does", () => {
  const request = ui.buildDiscoveryFindRequest({ page: 1 }, {
    tagsCriterion: { modifier: "INCLUDES", value: [1] },
    _filterExpression: { operator: "OR", children: [{ filter: { tagsCriterion: { modifier: "INCLUDES_ALL", value: [2, 3] } } }, { filter: { ratingCriterion: { modifier: "GREATER_THAN", value: 60 } } }] },
  });
  assert.deepEqual(request.objectFilter, { tagsCriterion: { modifier: "includes", value: [1] } });
  assert.deepEqual(request.filterExpression, {
    operator: "OR",
    children: [{ filter: { tagsCriterion: { modifier: "includesAll", value: [2, 3] } } }, { filter: { ratingCriterion: { modifier: "greaterThan", value: 60 } } }],
  });
  assert.equal(ui.buildDiscoveryFindRequest({ page: 1 }, { _filterExpression: { operator: "AND", children: [] } }).filterExpression, undefined);
  assert.match(sourceByModule["discovery/SegmentStudioDiscoveryPage.js"], /supportsFilterExpressions: true/);
});

test("Basic mode drops the Full-only video filters instead of showing an empty list", () => {
  const criterion = (filterId, value = true) => ({ extensionId: "com.midnightrider.segment-studio", filterId, modifier: "equals", value });
  const other = { extensionId: "com.example.other", filterId: "review-state", modifier: "equals", value: "approved" };
  const filter = {
    tagsCriterion: { modifier: "INCLUDES", value: [3] },
    extensionCriteria: [criterion("has-segments"), criterion("review-state", "unreviewed"), criterion("has-shot-boundaries"), other],
  };
  assert.deepEqual(ui.withoutFullOnlyDiscoveryFilters(filter), {
    tagsCriterion: { modifier: "INCLUDES", value: [3] },
    extensionCriteria: [criterion("has-segments"), other],
  });
  assert.deepEqual(ui.withoutFullOnlyDiscoveryFilters({ extensionCriteria: [criterion("has-shot-boundaries")] }), {});
  // Nothing to remove keeps the same object, so the page does not rewrite its URL.
  const basic = { extensionCriteria: [criterion("has-segments")] };
  assert.equal(ui.withoutFullOnlyDiscoveryFilters(basic), basic);
  const empty = {};
  assert.equal(ui.withoutFullOnlyDiscoveryFilters(empty), empty);
  assert.deepEqual([...ui.FULL_ONLY_DISCOVERY_FILTERS], ["review-state", "has-shot-boundaries"]);

  const page = sourceByModule["discovery/SegmentStudioDiscoveryPage.js"];
  assert.match(page, /const forMode = \(objectFilter\) => showReviewStates \? objectFilter : withoutFullOnlyDiscoveryFilters\(objectFilter\);/);
  // A saved default reaches the page unchanged, so the filter effect removes its Full-only filters and says so.
  assert.doesNotMatch(page, /defaultObjectFilter: forMode/);
  assert.match(page, /const migratedObjectFilter = forMode\(legacyMigrated\);\s*if \(migratedObjectFilter !== legacyMigrated\) setFullOnlyFiltersRemoved\(true\);/);
  assert.match(page, /"Review state and shot boundary filters need Full mode, so they were removed\./);
});

test("Basic mode drops the Full-only video filters inside advanced filter groups too", () => {
  const criterion = (filterId, value = true) => ({ extensionId: "com.midnightrider.segment-studio", filterId, modifier: "equals", value });
  const tags = { tagsCriterion: { modifier: "INCLUDES", value: [3] } };
  const filter = {
    _filterExpression: {
      operator: "AND",
      children: [
        { filter: { extensionCriteria: [criterion("review-state", "approved")] } },
        { filter: { ...tags, extensionCriteria: [criterion("has-shot-boundaries"), criterion("has-segments")] } },
        { group: { operator: "OR", _savedFilter: { id: 4, name: "Saved" }, children: [{ filter: { extensionCriteria: [criterion("has-shot-boundaries")] } }] } },
        { group: { operator: "NOT", children: [{ filter: tags }] } },
      ],
    },
  };
  assert.deepEqual(ui.withoutFullOnlyDiscoveryFilters(filter), {
    _filterExpression: {
      operator: "AND",
      children: [
        { filter: { ...tags, extensionCriteria: [criterion("has-segments")] } },
        { group: { operator: "NOT", children: [{ filter: tags }] } },
      ],
    },
  });
  // An advanced filter of nothing but Full-only filters goes away entirely.
  assert.deepEqual(ui.withoutFullOnlyDiscoveryFilters({
    extensionCriteria: [criterion("has-segments")],
    _filterExpression: { operator: "AND", children: [{ filter: { extensionCriteria: [criterion("review-state", "rejected")] } }] },
  }), { extensionCriteria: [criterion("has-segments")] });
  const untouched = { _filterExpression: { operator: "AND", children: [{ filter: tags }] } };
  assert.equal(ui.withoutFullOnlyDiscoveryFilters(untouched), untouched);
});
