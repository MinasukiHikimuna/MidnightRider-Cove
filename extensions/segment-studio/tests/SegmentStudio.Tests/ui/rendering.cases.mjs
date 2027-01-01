import test from "node:test";
import { assert, fs, manifest, repositoryRoot, source, sourceByModule, TestElement, ui } from "../SegmentStudioUiHarness.mjs";
test("UI imports only components available in the declared Cove runtime", () => {
  assert.equal(manifest.id, "com.midnightrider.segment-studio");
  assert.equal(manifest.version, "0.3.4");
  assert.equal(manifest.minCoveVersion, "1.7.0");
  assert.equal(manifest.kind, "extension");
  assert.match(source, /from "@cove\/runtime\/api"/);
  assert.doesNotMatch(source, /EntityTileFrame/);
  assert.match(source, /DetailListToolbar/);
  assert.match(source, /EntityReferenceMultiSelector/);
  assert.match(source, /EntityReferenceSelector/);
  assert.match(source, /VideoPlayer/);
});

test("host components newer than the declared runtime render nothing when missing", async () => {
  // The test runtime mirrors Cove 1.5.1 and earlier, whose components module
  // exports neither of these. Importing them by name would fail the whole bundle
  // at load time, so Run AI's buttons must simply not appear there instead.
  const runtime = await import(new URL("../../../src/SegmentStudio/ui/shared/runtime.js", import.meta.url));
  for (const name of ["ExtensionEntityActions", "ExtensionSelectionActions"]) {
    assert.equal(typeof runtime[name], "function", name);
    assert.equal(runtime[name]({ entityType: "video" }), null, name);
  }
  // Discovery selection only feeds the missing actions bar, so it is not offered.
  assert.equal(runtime.hasExtensionSelectionActions, false);
  const Present = () => "rendered";
  assert.equal(runtime.optionalHostComponent({ ExtensionEntityActions: Present }, "ExtensionEntityActions"), Present);
  // React.memo and forwardRef return objects carrying $$typeof, not functions.
  const Memoized = { $$typeof: Symbol.for("react.memo"), type: Present, compare: null };
  assert.equal(runtime.optionalHostComponent({ ExtensionEntityActions: Memoized }, "ExtensionEntityActions"), Memoized);
  for (const notAComponent of ["not a component", {}, null])
    assert.equal(runtime.optionalHostComponent({ ExtensionEntityActions: notAComponent }, "ExtensionEntityActions")({}), null);
  // Nor does it export useDocumentTitle, so the editor leaves the host's title alone there.
  assert.equal(runtime.useDocumentTitle("A video"), undefined);

  // The built bundle is what hosts load: it must look them up on the namespace too.
  const bundle = fs.readFileSync(new URL("src/SegmentStudio/dist/ui.mjs", repositoryRoot), "utf8");
  assert.doesNotMatch(
    bundle,
    /import\s*\{[^}]*\b(?:Extension(?:Entity|Selection)Actions|useDocumentTitle)\b[^}]*\}\s*from\s*["']@cove\/runtime\/components["']/,
  );
  assert.match(bundle, /import \* as \w+ from "@cove\/runtime\/components"/);
});

test("video results use compact Cove-style cards", () => {
  const cards = source.slice(source.indexOf("function SegmentSummary"), source.indexOf("export { DISCOVERY_URL_OPTIONS"));
  const discoveryPage = source.slice(source.indexOf("function SegmentStudioDiscoveryPage"), source.indexOf("function SegmentStudioEditorPage"));
  assert.match(cards, /absolute bottom-1 right-1/);
  assert.match(cards, /SEGMENT_STATE_PRESENTATION\[state\]/);
  assert.match(cards, /text-\[11px\]/);
  assert.doesNotMatch(cards, /Open editor/);
  assert.match(discoveryPage, /className: "w-full space-y-5"/);
  assert.match(discoveryPage, /gridTemplateColumns: "repeat\(auto-fill, minmax\(var\(--card-min-width, 275px\), 1fr\)\)"/);
  assert.doesNotMatch(discoveryPage, /max-w-7xl|p-4 sm:p-6/);
  assert.match(cards, /showReviewStates/);
  assert.match(source, /const showReviewStates = compatibilityMode \|\| mode === "review"/);
});

test("segment results use cards laid out like Cove's segment cards", () => {
  const cards = source.slice(source.indexOf("function BrowseSegmentCard"), source.indexOf("function BrowsePlayer"));
  const player = source.slice(source.indexOf("function BrowsePlayer"), source.indexOf("function SegmentStudioBrowsePage"));
  const browsePage = sourceByModule["browse/SegmentStudioBrowsePage.js"];
  // Cove's card frame, media and body spacing, with Cove's own hover preview and range format.
  assert.match(cards, /className: `entity-card video-card group relative flex h-full flex-col overflow-hidden rounded border bg-card transition-all \$\{selected \? "border-accent ring-2 ring-accent" : "border-border hover:border-accent\/60"\}`/);
  assert.match(cards, /card-media relative aspect-video/);
  assert.match(cards, /card-body flex min-h-0 flex-1 flex-col gap-1\.5 border-t border-border\/50 px-2\.5 pt-2 pb-2/);
  assert.match(cards, /h\(SegmentPreviewMedia, \{\s*key: "preview",\s*hostId: item\.videoId,/);
  // Without a segmentId Cove shows the video at the start, for Segment Studio's own segments too.
  assert.doesNotMatch(cards.slice(cards.indexOf("h(SegmentPreviewMedia"), cards.indexOf('key: "time"')), /segmentId/);
  assert.match(cards, /formatSegmentRange\(item\.startSec, item\.endSec\)/);
  assert.doesNotMatch(cards, /font-mono/);
  assert.match(cards, /SegmentStateBadge, \{ key: "state", state: item\.reviewState, includeLabel: false \}/);
  assert.match(cards, /h\(PerformerSublaneAvatars/);
  assert.match(cards, /performerAssignments/);
  assert.match(cards, /interactive: false/);
  assert.doesNotMatch(cards, /key: "range"/);
  assert.doesNotMatch(cards, /key: "slots"/);
  // The whole card previews the segment; Edit and the video title are real links above that button.
  assert.match(cards, /type: "button",\s*onClick: onSelect,\s*"data-segment-key": item\.key,[\s\S]{0,200}className: "absolute inset-0 z-\[1\]/);
  assert.match(cards, /key: "edit",\s*href: browseEditorHref\(item\),[\s\S]{0,120}"aria-label": `Edit \$\{activity\}, \$\{spokenRange\}, in Segment Studio`,\s*className: "relative z-10 [^"]*h-9 w-9 /);
  assert.match(cards, /name: "pencil"/);
  assert.match(cards, /key: "video",\s*href: browseVideoHref\(item\),\s*onClick: onNavigate \? \(event\) => setPlainLinkNavigation\(event, onNavigate, browseVideoRoute\(item\)\) : undefined,[\s\S]{0,200}className: "relative z-10 block w-fit max-w-full truncate/);
  // Cove main opens a result from the keyboard through this hook.
  assert.match(cards, /"data-segment-key": item\.key,\s*"data-result-open": "true",/);
  assert.doesNotMatch(cards, /"Edit segment"/);
  assert.match(player, /max-w-2xl/);
  assert.match(player, /aria-label": "Close segment preview"/);
  // Only rejected drafts keep a footer, for their actions.
  assert.match(cards, /const rejectedDraft = item\.reviewState === "rejected" && !item\.published;/);
  assert.match(cards, /rejectedDraft \? h\("div", \{ key: "footer"/);
  assert.match(cards, /"Restore"/);
  assert.match(cards, /"Delete permanently"/);
  assert.match(browsePage, /document\.querySelector\(`\[data-segment-key="\$\{selectedKey\}"\]`\)/);
  assert.match(browsePage, /setSelectedKey\(null\)[\s\S]*requestAnimationFrame\(\(\) => trigger\?\.focus\(\)\)/);
  assert.match(browsePage, /onClose: closePreview/);
  assert.match(browsePage, /\/bin\/\$\{item\.itemId\}\/restore/);
  assert.match(browsePage, /operationDiscardsMissingImage\(operationKey\)/);
  assert.match(browsePage, /rememberMissingImageDiscard\(operationKey\)/);
  assert.match(browsePage, /\/items\/\$\{item\.itemId\}\/delete\/preview/);
  assert.match(browsePage, /dependencyDeletionAllowed\(preview, setMessage\)/);
  assert.match(browsePage, /confirmDependencyDeletion\(preview\)/);
  assert.match(browsePage, /className: "w-full space-y-5"/);
  assert.match(browsePage, /gridTemplateColumns: "repeat\(auto-fill, minmax\(var\(--card-min-width, 275px\), 1fr\)\)"/);
  assert.doesNotMatch(browsePage, /max-w-7xl|p-4 sm:p-6/);
});

test("list views omit redundant page headings and descriptions", () => {
  const browsePage = sourceByModule["browse/SegmentStudioBrowsePage.js"];
  const discoveryPage = sourceByModule["discovery/SegmentStudioDiscoveryPage.js"];
  assert.doesNotMatch(browsePage, /Find and play the segments you already have|text-2xl font-semibold/);
  assert.doesNotMatch(discoveryPage, /Compatibility mode preserves existing approval decisions|Find accessible Cove videos|text-2xl font-semibold text-foreground/);
  assert.match(browsePage, /h\(ListPage,[\s\S]*title: "Segments"/);
  assert.match(discoveryPage, /h\(ListPage,[\s\S]*title: "Videos"/);
  assert.doesNotMatch(discoveryPage, /h\(SegmentStudioModeSelector/);
});

test("database-backed history computes backward and forward restoration steps", () => {
  const actions = [
    { sequence: 1, beforeState: { value: 0 }, afterState: { value: 1 } },
    { sequence: 2, beforeState: { value: 1 }, afterState: { value: 2 } },
    { sequence: 3, beforeState: { value: 2 }, afterState: { value: 3 } },
  ];

  assert.deepEqual(ui.historyActionsForTarget({ cursorSequence: 3, actions }, 1), [
    { action: actions[2], direction: "backward", state: { value: 2 } },
    { action: actions[1], direction: "backward", state: { value: 1 } },
  ]);
  assert.deepEqual(ui.historyActionsForTarget({ cursorSequence: 1, actions }, 3), [
    { action: actions[1], direction: "forward", state: { value: 2 } },
    { action: actions[2], direction: "forward", state: { value: 3 } },
  ]);
  assert.match(source, /aria-label": "Editor history"/);
  assert.match(source, /Before recent changes/);
  assert.match(source, /acceptHistory\(EMPTY_EDITOR_HISTORY\)/);
  assert.doesNotMatch(source, /Partially updated \$\{completedCandidates\.length\}/);
  assert.doesNotMatch(source, /UNDO_STORAGE_KEY|Undo recent/);
});

test("editor history opens as a popover instead of a dialog", () => {
  const dialogs = sourceByModule["editor/dialogs/EditorDialogs.js"];
  const popover = dialogs.slice(dialogs.indexOf("function EditorHistoryPopover"), dialogs.indexOf("function KeyboardShortcutsDialog"));
  assert.ok(popover.length > 0, "EditorHistoryPopover must precede KeyboardShortcutsDialog");
  // A dialog role suspends shortcuts in both Cove and the editor, which broke arrow navigation.
  assert.doesNotMatch(popover, /role: "dialog"|"aria-modal":/);
  assert.match(popover, /shouldDismissPopover\(event\.target, popoverRef\.current, anchorRef\?\.current\)/);
  assert.match(popover, /addEventListener\("pointerdown"/);
  assert.match(popover, /event\.key !== "Escape"[\s\S]*?onClose\(\)/);
  const view = sourceByModule["editor/SegmentEditorView.js"];
  assert.match(view, /h\(EditorHistoryPopover, \{[\s\S]*?anchorRef: historyButtonRef/);
  assert.doesNotMatch(view, /key: "history-panel"|"aria-haspopup": compatibilityMode \? "dialog"/);
});

test("popovers dismiss only on pointer presses outside the popover and its anchor", () => {
  const popover = new TestElement("popover");
  const anchor = new TestElement("button");
  const inside = new TestElement("button");
  popover.children.add(inside);
  const anchorLabel = new TestElement("span");
  anchor.children.add(anchorLabel);
  const outside = new TestElement("div");
  assert.equal(ui.shouldDismissPopover(outside, popover, anchor), true);
  assert.equal(ui.shouldDismissPopover(inside, popover, anchor), false);
  assert.equal(ui.shouldDismissPopover(popover, popover, anchor), false);
  assert.equal(ui.shouldDismissPopover(anchor, popover, anchor), false);
  assert.equal(ui.shouldDismissPopover(anchorLabel, popover, anchor), false);
  assert.equal(ui.shouldDismissPopover(outside, popover, null), true);
  assert.equal(ui.shouldDismissPopover(outside, null, anchor), false);
  assert.equal(ui.shouldDismissPopover(null, popover, anchor), true);
});

test("selected discovery entities survive reload through Cove object-filter URL state", () => {
  const components = sourceByModule["discovery/components.js"];
  const page = sourceByModule["discovery/SegmentStudioDiscoveryPage.js"];

  // Entity criteria and their URL keys come from Cove's own video criteria catalog.
  assert.match(page, /discoveryCriteria\(VIDEO_CRITERIA\)/);
  assert.doesNotMatch(components, /filterKey:/);
  assert.match(page, /useListUrlState\(urlOptions\)/);
  assert.match(page, /objectFilter,/);
  assert.doesNotMatch(components, /requestCoveJson/);
});

test("shot navigation finds strict previous and next boundaries", () => {
  const shots = [
    { id: 1, startSec: 0, endSec: 4 },
    { id: 2, startSec: 4, endSec: 7 },
    { id: 3, startSec: 7, endSec: 10 },
  ];
  assert.equal(ui.findAdjacentShot(shots, 4, -1).id, 1);
  assert.equal(ui.findAdjacentShot(shots, 4, 1).id, 3);
  assert.equal(ui.findAdjacentShot(shots, 0, -1), null);
  assert.equal(ui.shotBoundaryFingerprint([
    { id: 2, startSec: 4, revision: 8 },
    { id: 1, startSec: 0, revision: 3 },
  ]), "1:3,2:8");
});

test("shot cuts use the precise Stash Marker Studio axis visualization", () => {
  const timeline = source.slice(source.indexOf("function SwimlaneTimeline"), source.indexOf("function SegmentActiveEditor"));

  assert.match(timeline, /data-shot-boundary-marker/);
  assert.match(timeline, /Shot boundary.*formatTime\(shot\.startSec\)/);
  assert.match(timeline, /width: "2px"/);
  assert.match(timeline, /bg-orange-400/);
  assert.match(timeline, /rounded-full/);
});

test("shot-boundary shortcuts are registered from the shared shortcut map", () => {
  assert.equal(ui.findEditorShortcut({ key: "y" }, false), null);
  assert.equal(ui.findEditorShortcut({ key: "u" }, false), null);
  assert.equal(ui.findEditorShortcut({ key: "A", shiftKey: true }, false), null);
  assert.equal(ui.findEditorShortcut({ key: "V", shiftKey: true }, false), null);
  assert.equal(ui.findEditorShortcut({ key: "y" }, true).id, "navigation.previousShot");
  assert.equal(ui.findEditorShortcut({ key: "u" }, true).id, "navigation.nextShot");
  assert.equal(ui.findEditorShortcut({ key: "A", shiftKey: true }, true).id, "shot.split");
  assert.equal(ui.findEditorShortcut({ key: "V", shiftKey: true }, true).id, "shot.merge");
  assert.match(source, /recordHistoryAction\(\s*"shots\.update"/);
  assert.match(source, /History restored\./);
  assert.match(source, /type: "shots"/);
  assert.match(source, /typeof nextDetail === "function"/);
});

test("boundary jump shortcuts match Stash Marker Studio", () => {
  const event = (key, shiftKey = false) => ({ key, shiftKey, ctrlKey: false, altKey: false, metaKey: false });
  const segmentStart = ui.timelineTimePercent(25, 100);
  const segmentEnd = ui.timelineTimePercent(75, 100);
  assert.equal(ui.findEditorShortcut(event("i"), false)?.id, "video.jumpToSegmentStart");
  assert.equal(ui.findEditorShortcut(event("o"), false)?.id, "video.jumpToSegmentEnd");
  assert.equal(ui.findEditorShortcut(event("i", true), false)?.id, "video.jumpToVideoStart");
  assert.equal(ui.findEditorShortcut(event("o", true), false)?.id, "video.jumpToVideoEnd");
  assert.equal(ui.calculateTimelinePlayheadPosition(25, 100).percent, segmentStart);
  assert.equal(ui.calculateTimelinePlayheadPosition(75, 100).percent, segmentEnd);
  assert.match(source, /seekRef\.current\?\.\(selectedSegment\.startSec, false\)/);
  assert.match(source, /seekRef\.current\?\.\(selectedSegment\.endSec \?\? selectedSegment\.startSec, false\)/);
  assert.match(source, /seekRef\.current\?\.\(timelineDuration, false\)/);
  assert.match(source, /timelineTimePercent\(segment\.startSec, safeDuration\)/);
  assert.match(source, /timelineTimePercent\(end, safeDuration\) - startPercent/);
});

test("timing and tag editing shortcuts match Stash Marker Studio", () => {
  const event = (key, shiftKey = false) => ({ key, shiftKey, ctrlKey: false, altKey: false, metaKey: false });
  assert.equal(ui.findEditorShortcut(event("q"), false)?.id, "marker.editTag");
  assert.equal(ui.findEditorShortcut(event("w"), false)?.id, "marker.setStart");
  assert.equal(ui.findEditorShortcut(event("e"), false)?.id, "marker.setEnd");
  assert.equal(ui.findEditorShortcut(event("t"), false)?.id, "marker.copyTiming");
  assert.equal(ui.findEditorShortcut(event("t", true), false)?.id, "marker.pasteTiming");
  assert.deepEqual(ui.validateSegmentTiming(3, 8, 10), { startSec: 3, endSec: 8 });
  assert.equal(ui.validateSegmentTiming(9, 8, 10).error, "End time cannot be before start time.");
  assert.equal(ui.validateSegmentTiming(-1, 8, 10).error, "Timing must stay within the video.");
  assert.equal(ui.validateSegmentTiming(3, 11, 10).error, "Timing must stay within the video.");
  assert.deepEqual(ui.validateSegmentTiming(3, 11, null), { startSec: 3, endSec: 11 });
  assert.match(source, /tagSearchRef\.current\?\.querySelector\("input"\)/);
  assert.match(source, /writeTimingClipboard/);
  assert.match(source, /readTimingClipboard/);
  // The other bound is the displayed one, so a timing save still waiting in the queue is kept.
  assert.match(source, /applyShortcutTiming\(currentTime, shownSegment\.endSec\)/);
  assert.match(source, /lineage\.data \? lineage\.data\.tagReadOnly : selectedSegment\?\.isDerived/);
  assert.match(source, /const mediaDuration = Number\(video\.videoFile\?\.duration\) > 0/);
});

test("dialogs focus the confirm button when it is usable and fall back to Cancel", () => {
  const focused = [];
  const button = (name, disabled = false) => ({ name, disabled, focus: (options) => focused.push([name, options?.preventScroll]) });
  const confirm = button("confirm");
  const cancel = button("cancel");
  assert.equal(ui.focusDialogDefaultButton({ confirm, cancel, confirmReady: true }), confirm);
  assert.equal(ui.focusDialogDefaultButton({ confirm, cancel, confirmReady: false }), cancel);
  assert.equal(ui.focusDialogDefaultButton({ confirm: button("confirm", true), cancel, confirmReady: true }), cancel);
  assert.equal(ui.focusDialogDefaultButton({ confirm, cancel: button("cancel", true), confirmReady: false }), null);
  assert.equal(ui.focusDialogDefaultButton({ confirm: null, cancel: null, confirmReady: true }), null);
  assert.deepEqual(focused, [["confirm", true], ["cancel", true], ["cancel", true]]);
});

test("modal Enter and Escape take priority over editor shortcuts", () => {
  let confirmed = 0;
  let canceled = 0;
  const event = (key) => ({
    key,
    target: { tagName: "INPUT" },
    preventDefault() { this.defaultPrevented = true; },
    stopPropagation() { this.stopped = true; },
  });
  const enter = event("Enter");
  assert.equal(ui.handleModalKey(enter, { onConfirm: () => confirmed++ }), true);
  assert.equal(confirmed, 1);
  assert.equal(enter.defaultPrevented, true);
  assert.equal(enter.stopped, true);
  const escape = event("Escape");
  assert.equal(ui.handleModalKey(escape, { onCancel: () => canceled++ }), true);
  assert.equal(canceled, 1);
  assert.equal(ui.handleModalKey(event("x"), { onCancel: () => canceled++ }), false);
  assert.equal(ui.handleModalKey({ ...event("Enter"), target: { tagName: "SELECT" } }, { onConfirm: () => confirmed++ }), false);
  assert.equal(ui.handleModalKey({ ...event("Enter"), target: { tagName: "BUTTON" } }, { onConfirm: () => confirmed++ }), false);
  assert.equal(ui.handleModalKey({ ...event("Enter"), repeat: true }, { onConfirm: () => confirmed++ }), false);
  const heldOnButton = { ...event("Enter"), repeat: true, target: { tagName: "BUTTON" } };
  assert.equal(ui.handleModalKey(heldOnButton, { onConfirm: () => confirmed++ }), false);
  assert.equal(heldOnButton.defaultPrevented, true, "a held Enter must not natively activate a focused dialog button");
  const heldOnLink = { ...event("Enter"), repeat: true, target: { tagName: "A" } };
  assert.equal(ui.handleModalKey(heldOnLink, { onConfirm: () => confirmed++ }), false);
  assert.equal(heldOnLink.defaultPrevented, true);
  const heldInsideButton = { ...event("Enter"), repeat: true, target: { tagName: "SPAN", closest: () => ({ tagName: "BUTTON" }) } };
  assert.equal(ui.handleModalKey(heldInsideButton, { onConfirm: () => confirmed++ }), false);
  assert.equal(heldInsideButton.defaultPrevented, true);
  const pressOnButton ={ ...event("Enter"), target: { tagName: "BUTTON" } };
  ui.handleModalKey(pressOnButton, { onConfirm: () => confirmed++ });
  assert.notEqual(pressOnButton.defaultPrevented, true);
  assert.equal(ui.handleModalKey({ ...event("Enter"), isComposing: true }, { onConfirm: () => confirmed++ }), false);
  assert.equal(ui.handleModalKey({ ...event("Escape"), target: { tagName: "OPTION" } }, { onCancel: () => canceled++ }), false);
  assert.equal(confirmed, 1);
  assert.match(source, /confirmSlotButtonRef\.current\?\.click/);
  assert.match(source, /handleModalKey\(event, \{\s*onCancel: closeSlots/);
  assert.match(source, /if \(savingRef\.current\) return/);
});

test("R merges the current same-swimlane selection", () => {
  const event = (shiftKey = false) => ({ key: "r", shiftKey, ctrlKey: false, altKey: false, metaKey: false });
  assert.equal(ui.findEditorShortcut(event(), true)?.id, "marker.mergeSelection");
  assert.equal(ui.findEditorShortcut(event(true), true), null);
  assert.doesNotMatch(source, /mergeSourceSegmentId|marker\.copyForMerge|marker\.merge"/);
  assert.match(source, /shortcut\.id === "marker\.mergeSelection"[\s\S]*mergeSelectedSwimlane/);
  // Merge holds the editor save lock for its whole request; see the save-flow cases for behaviour.
  assert.match(source, /const releaseSaveLock = acquireSaveLock\("merge", merge\.segments\[0\]\.id\);/);
});

test("C and Shift+C use durable incorrect-example feedback", () => {
  const event = (shiftKey = false) => ({ key: "c", shiftKey, ctrlKey: false, altKey: false, metaKey: false });
  assert.equal(ui.findEditorShortcut(event(), true)?.id, "marker.toggleIncorrectExample");
  assert.equal(ui.findEditorShortcut(event(true), true)?.id, "marker.openIncorrectExamples");
  assert.equal(ui.findEditorShortcut(event(), false)?.id, "marker.toggleIncorrectExample");
  assert.equal(ui.findEditorShortcut(event(true), false)?.id, "marker.openIncorrectExamples");
  assert.equal(ui.shortcutRequiresSingleSegment("marker.toggleIncorrectExample"), false);
  assert.deepEqual(
    ui.feedbackSelectionPlan(
      [
        { id: "first", itemId: 11, swimlaneKey: "lane-a" },
        { id: "second", itemId: 22, swimlaneKey: "lane-b" },
      ],
      [{ id: 101, itemId: 11 }],
    ),
    {
      action: "collect",
      segments: [
        { id: "first", itemId: 11, swimlaneKey: "lane-a" },
        { id: "second", itemId: 22, swimlaneKey: "lane-b" },
      ],
    },
  );
  assert.deepEqual(
    ui.applyFeedbackEditorDelta(
      { segments: [], performerSlots: [], performerSlotRevisions: {} },
      {
        upsertedBasicSegments: [{
          id: 21,
          nativeSegmentId: 21,
          kind: "tag",
          payloadJson: '{"producer":7}',
          fieldProvenance: [{ fieldKey: "tag_id", value: 11 }],
          startSec: 4,
          key: "native:21",
        }],
      },
    ).segments,
    [{
      id: 21,
      nativeSegmentId: 21,
      kind: "tag",
      payloadJson: '{"producer":7}',
      fieldProvenance: [{ fieldKey: "tag_id", value: 11 }],
      startSec: 4,
      key: "native:21",
    }],
  );
  assert.deepEqual(
    ui.feedbackSelectionPlan(
      [
        { id: "first", itemId: 11, swimlaneKey: "lane-a" },
        { id: "second", itemId: 22, swimlaneKey: "lane-b" },
      ],
      [{ id: 101, itemId: 11 }, { id: 102, itemId: 22 }],
    ),
    {
      action: "remove",
      segments: [
        { id: "first", itemId: 11, swimlaneKey: "lane-a" },
        { id: "second", itemId: 22, swimlaneKey: "lane-b" },
      ],
    },
  );
  assert.equal(ui.feedbackResultMatchesAction("collect", { collected: true }), true);
  assert.equal(ui.feedbackResultMatchesAction("collect", { collected: false }), false);
  assert.equal(ui.feedbackResultMatchesAction("remove", { collected: false }), true);
  assert.equal(ui.feedbackResultMatchesAction("remove", { collected: true }), false);
  assert.deepEqual(
    ui.incorrectExampleHistoryState([{
      segment: { id: 20, nativeSegmentId: 20 },
      result: { exampleId: 101, itemId: 31 },
    }], true),
    {
      type: "incorrectExamples",
      collected: true,
      entries: [{
        exampleId: 101,
        originalIdentity: { itemId: null, nativeSegmentId: 20, published: true, revision: null },
        collectedIdentity: { itemId: 31, nativeSegmentId: null, published: false, revision: null },
      }],
    },
  );
  assert.deepEqual(
    ui.applyFeedbackEditorDelta(
      {
        approvedSetVersion: "before",
        segments: [
          { id: 10, itemId: 1, reviewState: "unreviewed" },
          { id: 20, nativeSegmentId: 20, reviewState: "unreviewed" },
        ],
        performerSlots: [{ segmentId: 20, slotDefinitionId: "slot" }],
        performerSlotRevisions: { 20: "old" },
        itemMetadata: { 1: { provenance: [] } },
      },
      {
        removedSegmentIds: [20],
        identityChanges: [{ previousId: 20, currentId: -2 }],
        upsertedSegments: [
          { id: -2, itemId: 2, nativeSegmentId: null, reviewState: "rejected", startSec: 2, key: "item:2" },
        ],
        approvedSetVersion: "after",
      },
    ),
    {
      approvedSetVersion: "after",
      segments: [
        { id: 10, itemId: 1, reviewState: "unreviewed" },
        { id: -2, itemId: 2, nativeSegmentId: null, reviewState: "rejected", startSec: 2, key: "item:2" },
      ],
      performerSlots: [{ segmentId: -2, slotDefinitionId: "slot" }],
      performerSlotRevisions: { "-2": "old" },
      itemMetadata: { 1: { provenance: [] } },
    },
  );
  assert.match(source, /incorrect-examples\/collect/);
  assert.match(source, /incorrect-examples\/\$\{example\.id\}\/remove/);
  assert.match(source, /feedbackResultMatchesAction\(plan\.action, result\)/);
  assert.match(source, /error\.status !== 409[\s\S]*\/editor[\s\S]*submitAction\(submittedSegment, null\)/);
  const collectHandler = source.slice(
    source.indexOf("async function toggleIncorrectExample"),
    source.indexOf("async function removeIncorrectExample"),
  );
  assert.match(collectHandler, /applyFeedbackEditorDelta/);
  assert.match(collectHandler, /workingDetail[\s\S]*findSegmentByStableIdentity/);
  assert.match(collectHandler, /workingDetail = applyFeedbackEditorDelta/);
  assert.match(collectHandler, /recordHistoryAction\([\s\S]*"feedback\.remove"[\s\S]*"feedback\.collect"/);
  assert.match(collectHandler, /incorrectExampleHistoryState\(completed, beforeCollected\)/);
  assert.match(collectHandler, /Collected \$\{count\} incorrect AI example/);
  assert.ok(
    collectHandler.indexOf("await recordHistoryAction(")
      < collectHandler.indexOf("const examples = await requestJson"),
    "feedback history must be recorded before the ancillary examples refresh",
  );
  assert.match(collectHandler, /if \(historyWarning\)[\s\S]*editor history could not be updated/);
  assert.doesNotMatch(collectHandler, /const loaded = await onReload\(\)/);
  const removeHandler = source.slice(
    source.indexOf("async function removeIncorrectExample"),
    source.indexOf("async function captureTrainingExport"),
  );
  assert.ok(
    removeHandler.indexOf("await recordHistoryAction(")
      < removeHandler.indexOf("const refreshed = await requestJson"),
    "dialog feedback history must be recorded before the ancillary examples refresh",
  );
  assert.match(removeHandler, /if \(!historyRecorded\)[\s\S]*editor history could not be updated/);
  assert.match(removeHandler, /error\.payload\?\.result\?\.code !== "OPERATION_REPLAYED"[\s\S]*result = error\.payload\.result[\s\S]*await recordHistoryAction/);
  assert.match(removeHandler, /findSegmentByStableIdentity\(detail\.segments[\s\S]*\|\| \{[\s\S]*itemId: example\.itemId/);
  assert.match(removeHandler, /if \(replayed\)[\s\S]*await onReload\(\)[\s\S]*else[\s\S]*applyFeedbackEditorDelta/);
  const historyHandler = sourceByModule["editor/actions/history-and-layout.js"];
  assert.match(historyHandler, /state\?\.type === "incorrectExamples"/);
  assert.match(historyHandler, /incorrect-examples\/collect/);
  assert.match(historyHandler, /incorrect-examples\/\$\{existing\.id\}\/remove/);
  assert.match(historyHandler, /state\.collected && existing\)[\s\S]*completeOperation\(operationKey\)[\s\S]*continue/);
  assert.match(historyHandler, /if \(!existing\)[\s\S]*completeOperation\(operationKey\)[\s\S]*continue/);
  assert.match(source, /segment\.nativeSegmentId != null/);
  assert.match(source, /selectedSegments\.length === 0/);
  assert.match(source, /Partially collected \$\{completed\.length\} of \$\{candidates\.length\} selected segments/);
  assert.match(source, /training-exports/);
  assert.match(source, /Download \$\{examples\.length\} Example/);
  assert.doesNotMatch(source, /Download Marker Studio ZIP/);
  assert.doesNotMatch(source, /Marker Studio-compatible ZIP/);
  assert.match(source, /FormData/);
  assert.match(source, /extractFeedbackFrames/);
  assert.match(source, /autoFocus: true/);
  assert.match(source, /key: "feedback"[\s\S]{0,180}incorrectExamples\.length === 0/);
  assert.match(source, /Open AI feedback collection, \$\{incorrectExamples\.length\} example/);
  assert.match(source, /onClick: \(\) => setIncorrectExamplesOpen\(true\)/);
  assert.match(source, /AI Feedback\$\{incorrectExamples\.length \? ` \(\$\{incorrectExamples\.length\}\)` : ""\}/);
});

test("feedback deltas preserve tag SortName metadata used by ungrouped lanes", () => {
  const detail = ui.applyFeedbackEditorDelta(
    {
      segments: [
        { id: 1, tagId: 10, tagName: "Zulu", tagSortName: "01", startSec: 1, key: "native:1" },
        { id: 2, tagId: 20, tagName: "Alpha", tagSortName: "02", startSec: 2, key: "native:2" },
      ],
      performerSlots: [],
      performerSlotRevisions: {},
    },
    { upsertedBasicSegments: [{ id: 1, tagId: 10, tagName: "Zulu", startSec: 1, key: "native:1" }] },
  );

  assert.equal(detail.segments.find((segment) => segment.id === 1).tagSortName, "01");
  assert.deepEqual(
    ui.groupSegmentsIntoSwimlanes(detail.segments).map((lane) => lane.label),
    ["Zulu", "Alpha"],
  );
});

test("feedback frame sampling matches Marker Studio thresholds and clamps inside segments", () => {
  assert.deepEqual(ui.feedbackFrameTimestamps(10, null), [10]);
  assert.deepEqual(ui.feedbackFrameTimestamps(10, 20), [14]);
  assert.deepEqual(ui.feedbackFrameTimestamps(10, 40), [14, 30]);
  assert.deepEqual(ui.feedbackFrameTimestamps(10, 70), [14, 30, 60]);
  assert.deepEqual(ui.feedbackFrameTimestamps(10, 130), [14, 30, 60, 110]);
  assert.deepEqual(ui.feedbackFrameTimestamps(10, 11), [10.999]);
  assert.deepEqual(ui.feedbackFrameTimestamps(10, 10.0004), [10]);
});

test("incorrect examples group repeated tags like multi-selection summaries", () => {
  const first = { id: 1, tagName: "Example tag", startSec: 10 };
  const second = { id: 2, tagName: "Example tag", startSec: 20 };
  const untagged = { id: 3, tagName: "  ", startSec: 30 };
  assert.deepEqual(
    ui.groupIncorrectExamplesByTag([first, second, untagged]),
    [
      { tagName: "Example tag", examples: [first, second] },
      { tagName: "Tag segment", examples: [untagged] },
    ],
  );
  assert.deepEqual(ui.groupIncorrectExamplesByTag(null), []);
  assert.match(source, /const exampleGroups = groupIncorrectExamplesByTag\(examples\)/);
  assert.match(source, /exampleGroups\.map/);
  assert.match(source, /const \[expandedTagNames, setExpandedTagNames\] = useState\(\[\]\)/);
  assert.match(source, /"aria-expanded": expanded/);
  assert.match(source, /expanded \? "▾" : "▸"/);
  assert.match(source, /expanded \? h\("div"/);
  assert.match(source, /`\$\{group\.examples\.length\} example/);
  assert.match(source, /formatTime\(example\.startSec\)/);
  assert.doesNotMatch(source, /`\$\{example\.tagName \|\| "Tag segment"\} ·/);
});

test("collected AI feedback is hidden from review without changing its data", () => {
  const collected = { id: "collected", itemId: 11, reviewState: "rejected" };
  const ordinary = { id: "ordinary", itemId: 22, reviewState: "rejected" };
  assert.deepEqual(
    ui.hideCollectedFeedbackSegments(
      [collected, ordinary],
      [{ id: 101, itemId: 11 }],
      true,
    ),
    [ordinary],
  );
  assert.deepEqual(
    ui.hideCollectedFeedbackSegments(
      [collected, ordinary],
      [{ id: 101, itemId: 11 }],
      false,
    ),
    [collected, ordinary],
  );
  assert.deepEqual(ui.hideCollectedFeedbackSegments(null, null, true), []);
  assert.doesNotMatch(source, /Hide collected from review|Show collected in review/);
  assert.match(source, /hideCollectedFeedbackSegments\([\s\S]*incorrectExamples,[\s\S]*true/);
  assert.match(source, /const approvalFacetSegments = hideCollectedFeedbackSegments\([\s\S]*incorrectExamples,[\s\S]*true/);
  assert.match(source, /Restore to review/);
});

test("feedback downloads retain the server's unique ZIP filename", () => {
  assert.equal(
    ui.downloadFileNameFromContentDisposition(
      "attachment; filename=feedback.zip; filename*=UTF-8''segment-studio-ai-feedback-20260730T173000Z-abcdef.zip"),
    "segment-studio-ai-feedback-20260730T173000Z-abcdef.zip",
  );
  assert.equal(
    ui.downloadFileNameFromContentDisposition(
      'attachment; filename="segment-studio-ai-feedback-20260730T173000Z-fedcba.zip"'),
    "segment-studio-ai-feedback-20260730T173000Z-fedcba.zip",
  );
  assert.equal(
    ui.downloadFileNameFromContentDisposition(null),
    "segment-studio-ai-feedback.zip",
  );
  const workflow = sourceByModule["editor/actions/workflow.js"];
  assert.match(workflow, /requestDownload\(result\.downloadUrl\)/);
  assert.match(workflow, /anchor\.download = download\.fileName/);
  assert.doesNotMatch(
    workflow,
    /anchor\.download = "segment-studio-ai-feedback\.zip"/);
});

test("Shift+X previews and deletes rejected segments with dependent derivations", () => {
  const event = { key: "x", shiftKey: true, ctrlKey: false, altKey: false, metaKey: false };
  assert.equal(ui.findEditorShortcut(event, true)?.id, "system.deleteRejected");
  assert.equal(ui.findEditorShortcut(event, false)?.id, "system.emptyBin");
  assert.match(source, /shortcut\.id === "system\.deleteRejected".*deleteRejectedSegments\(\)/);
  assert.match(source, /shortcut\.id === "system\.emptyBin".*emptyRecyclingBin\(\)/);
  assert.match(source, /rejected\/deletion\/preview/);
  assert.match(source, /rejected\/deletion\/execute/);
  assert.match(source, /function RejectedSegmentsDeletionDialog/);
  assert.match(source, /rejectedDeletionPreview \? h\(RejectedSegmentsDeletionDialog/);
  const dialogs = sourceByModule["editor/dialogs/EditorDialogs.js"];
  const rejectedDialog = dialogs.slice(
    dialogs.indexOf("function RejectedSegmentsDeletionDialog"),
    dialogs.indexOf("function MergeSelectionDialog"),
  );
  // Enter on a focused button activates that button natively, so the confirm action must own focus.
  assert.match(rejectedDialog, /handleModalKey\(event, \{ onCancel: onClose, onConfirm \}\)/);
  assert.equal(rejectedDialog.match(/autoFocus/g)?.length, 1);
  assert.match(rejectedDialog, /key: "confirm", type: "button", autoFocus: true, onClick: onConfirm/);
  const rejectedDialogMount = source.slice(source.indexOf("rejectedDeletionPreview ? h(RejectedSegmentsDeletionDialog"));
  assert.match(rejectedDialogMount, /onConfirm: \(\) => \{\s*deleteRejectedSegments\(rejectedDeletionPreview\);\s*requestAnimationFrame\(\(\) => editorRef\.current\?\.focus/);
  assert.match(source, /role: "dialog"/);
  assert.match(source, /onKeyDownCapture: trapModalFocus/);
  const workflow = sourceByModule["editor/actions/workflow.js"];
  const deleteRejected = workflow.slice(
    workflow.indexOf("async function deleteRejectedSegments"),
    workflow.indexOf("async function autoAssignPerformers"),
  );
  assert.doesNotMatch(deleteRejected, /confirmDependencyDeletion/);
  // The rejected segments are hidden through the pending-change overlay before the request,
  // not through a detail projection. Hiding and restoring them is covered by the save-flow cases.
  assert.ok(deleteRejected.includes(`op: "remove"`));
  assert.ok(deleteRejected.indexOf(`op: "remove"`) < deleteRejected.indexOf("/rejected/deletion/execute"));
  assert.match(deleteRejected, /const pendingChangeId = deferredCount === 0 \? createPendingChangeId\(\) : null/);
  assert.doesNotMatch(deleteRejected, /removeSegmentsProjection/);
  const controller = sourceByModule["editor/SegmentEditor.js"];
  const reviewSetup = controller.slice(
    controller.indexOf("createReviewActions"),
    controller.indexOf("createWorkflowActions"),
  );
  assert.doesNotMatch(reviewSetup, /deleteRejectedSegments/);
  assert.match(controller.slice(controller.indexOf("return h(SegmentEditorView")), /deleteRejectedSegments/);
  assert.match(source, /preview\.deferredRejectedSegmentCount/);
  assert.match(source, /preview\.protectedIncorrectExampleCount/);
  assert.match(source, /must be exported before/);
  assert.match(source, /feedback-protected rejected segment/);
  assert.match(source, /await onReload\(\)/);
});

test("optimistic batch deletion removes rejected markers without mutating the source projection", () => {
  const detail = {
    segments: [
      { id: 1, reviewState: "rejected" },
      { id: 2, reviewState: "approved" },
      { id: 3, reviewState: "rejected" },
    ],
  };

  const optimistic = ui.removeSegmentsProjection(detail, [1, 3]);

  assert.deepEqual(optimistic.segments, [{ id: 2, reviewState: "approved" }]);
  assert.equal(detail.segments.length, 3);
});

test("editor previews and confirms bulk performer auto-assignment like Marker Studio", () => {
  assert.match(source, /Auto-Assign Performers/);
  assert.match(source, /one valid complete assignment/);
  assert.match(source, /findUniquePerformerSlotAssignment/);
  const groups = ui.groupAutoAssignCandidates([
    {
      id: 3, tagId: 10, tagName: "Tag", startSec: 12, endSec: 15,
      reviewState: "approved", assignment: [
        { slot: { slotDefinitionId: 1 }, performer: { performerId: 20, name: "One" } },
      ],
    },
    {
      id: 2, tagId: 10, tagName: "Tag", startSec: 5, endSec: 7,
      reviewState: "unreviewed", assignment: [
        { slot: { slotDefinitionId: 1 }, performer: { performerId: 20, name: "One" } },
      ],
    },
    {
      id: 4, tagId: 10, tagName: "Tag", startSec: 9, endSec: null,
      reviewState: "rejected", assignment: [
        { slot: { slotDefinitionId: 1 }, performer: { performerId: 21, name: "Two" } },
      ],
    },
  ]);
  assert.equal(groups.length, 2);
  assert.deepEqual(groups[0].candidates.map((candidate) => candidate.id), [2, 3]);
  assert.deepEqual(groups[0].counts, { unreviewed: 1, approved: 1, rejected: 0 });
  assert.deepEqual(groups[0].assignment.map(({ performer }) => performer.performerId), [20]);
  const repeatedPerformer = ui.groupAutoAssignCandidates([{
    id: 5, tagId: 11, tagName: "Solo", startSec: 1, reviewState: "unreviewed",
    assignment: [
      { slot: { slotDefinitionId: 1, label: "Giver" }, performer: { performerId: 20, name: "One" } },
      { slot: { slotDefinitionId: 2, label: "Receiver" }, performer: { performerId: 20, name: "One" } },
    ],
  }])[0];
  assert.deepEqual(repeatedPerformer.assignment.map(({ slot, performer }) =>
    `${slot.label}: ${performer.name}`), ["Giver: One", "Receiver: One"]);
  assert.match(source, /h\(PerformerAvatar/);
  assert.match(source, /"aria-label": `\$\{slotLabel\}: \$\{performer\.name\}`/);
  assert.match(source, /\}, `\$\{slotLabel\}: \$\{performer\.name\}`\)/);
  assert.match(source, /h\(LaneReviewCounts/);
  assert.match(source, /h\(SegmentStateBadge/);
  assert.match(source, /provenanceSourceLabel\(candidate\.sourceKey\)/);
  assert.match(source, /segments\/auto-assign-performer-slots/);
  assert.match(source, /nativeSegmentIds: candidates/);
  assert.match(source, /itemIds: candidates/);
  assert.match(source, /Include \$\{group\.tagName\} assignment: \$\{assignmentLabel\(group\)\}/);
  assert.match(source, /"aria-expanded": expandedGroups\.has\(group\.key\)/);
  assert.match(source, /"aria-controls": groupPanelId\(group\)/);
  assert.match(source, /event\.target instanceof HTMLInputElement/);
  assert.match(source, /onKeyDownCapture: trapModalFocus/);
  assert.match(source, /flex min-w-0 flex-wrap items-center gap-2 border-b/);
  assert.match(source, /onClick: \(\) => onConfirm\(group\.candidates\)/);
  assert.match(source, /onConfirm\(selectedCandidates\)/);
  assert.match(source, /headers: \{ "Content-Type": "application\/json" \}/);
  assert.match(source, /role: "alert"/);
  assert.match(source, /assignedSegmentCount/);
  assert.match(source, /await onReload\(\)/);
});

test("editor previews and materializes derived segments like Marker Studio", () => {
  const editor = source.slice(
    source.indexOf("function SegmentEditor"),
    source.indexOf("const DISCOVERY_URL_OPTIONS"),
  );

  assert.match(source, /function DerivedSegmentMaterializationDialog/);
  assert.match(editor, /\/videos\/\$\{video\.id\}\/derived-segments\/preview/);
  assert.match(editor, /\/videos\/\$\{video\.id\}\/derived-segments\/materialize/);
  assert.match(editor, /fingerprint: materializePreview\.fingerprint/);
  assert.match(editor, /await onReload\(\)/);
  assert.match(editor, /Auto-Materialize/);
  assert.match(editor, /materializePreview\.createCount \+ materializePreview\.linkCount/);
  assert.match(source, /Conflicts skipped/);
  assert.match(source, /Resolve these through lineage maintenance/);
  assert.match(source, /onKeyDownCapture: trapModalFocus/);
  assert.match(source, /style: \{ maxHeight: "calc\(100dvh - 2rem\)" \}/);
  assert.match(source, /key: "body", className: "min-h-0 flex-1 overflow-y-auto p-5"/);
  assert.deepEqual(ui.groupMaterializationOutputs([
    { rootItemId: 10, rootTagName: "Root", rootStartSec: 12, sourceTagName: "Root", derivedTagName: "Child", depth: 1 },
    { rootItemId: 10, rootTagName: "Root", rootStartSec: 12, sourceTagName: "Child", derivedTagName: "Leaf", depth: 2 },
    { rootItemId: 20, rootTagName: "Other", rootStartSec: 30, sourceTagName: "Other", derivedTagName: "Result", depth: 1 },
  ]).map((group) => [group.key, group.rootTagName, group.outputs.length]), [
    ["10", "Root", 2],
    ["20", "Other", 1],
  ]);
  assert.match(source, /`\$\{group\.rootTagName\} @ \$\{formatTime\(group\.rootStartSec\)\}`/);
  assert.match(source, /Math\.max\(0, output\.depth - 1\) \* 1\.25/);
  const materializeDialog = sourceByModule["editor/dialogs/MaterializationDialog.js"];
  assert.doesNotMatch(materializeDialog, /autoFocus/);
  assert.match(materializeDialog, /useDialogDefaultFocus\(\{ confirmRef, cancelRef: cancelButtonRef, confirmReady: !loading && !processing && changeCount > 0 && !error \}\)/);
  assert.match(materializeDialog, /key: "confirm",\s*ref: confirmRef,/);
  assert.match(materializeDialog, /key: "cancel", ref: cancelButtonRef, type: "button", disabled: processing/);
  assert.match(editor, /Derived segments were materialized, but the editor could not refresh/);
  assert.match(editor, /createCount: 0, linkCount: 0/);
});

test("Settings action is shared by list views and the video editor", () => {
  assert.match(source, /function SegmentStudioSettingsAction/);
  assert.match(source, /h\(SegmentStudioSettingsAction, \{ key: "settings", onNavigate \}\)/);
  assert.match(source, /h\(SegmentStudioSettingsAction, \{ key: "settings", onNavigate, compact: true \}\)/);
});

test("keyboard bindings are configured by Cove while playback quantities remain local", () => {
  const settingsPage = sourceByModule["settings/SegmentStudioSettingsPage.js"];
  const shortcutSettings = sourceByModule["settings/shortcuts.js"];

  assert.match(source, /useRegisterExtensionKeyboardActions\(SEGMENT_STUDIO_EXTENSION_ID, keyboardActions\)/);
  assert.match(source, /useExtensionKeyboardBindings\(SEGMENT_STUDIO_EXTENSION_ID\)/);
  assert.match(settingsPage, /href: "\/settings\/my\/keyboard-shortcuts"/);
  assert.match(settingsPage, /Configure Segment Studio shortcuts in Cove settings/);
  assert.doesNotMatch(shortcutSettings, /ShortcutBindingSettings|shortcut-bindings\.v1/);
  assert.match(shortcutSettings, /Playback shortcuts/);
  assert.match(shortcutSettings, /Small seek \(seconds\)/);
});

test("derived rule slot mappings remain compact and expose an accessible remove control", () => {
  const settings = source.slice(source.indexOf("function DerivedSegmentRuleSettings("), source.indexOf("function PlaybackShortcutSettings()"));

  assert.match(settings, /className: "flex items-center gap-2"/);
  assert.match(settings, /min-w-0 flex-1 rounded-md border border-border bg-surface/);
  assert.match(settings, /"aria-label": `Remove performer slot mapping \$\{index \+ 1\}`/);
  assert.match(settings, /\}, "🗑"\)/);
});
