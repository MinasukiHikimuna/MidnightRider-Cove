import test from "node:test";
import { assert, fs, ui } from "../SegmentStudioUiHarness.mjs";
import { createFakeApi, createFakeEditor, reply, segment, withEditorGlobals } from "../SegmentStudioSaveFlowHarness.mjs";

const actionsRoot = new URL("../../../src/SegmentStudio/ui/editor/actions/", import.meta.url);
// Dynamic imports run after the harness registers the Cove runtime loader.
const { createPrimarySegmentActions } = await import(new URL("primary.js", actionsRoot));
const { createReviewActions } = await import(new URL("review.js", actionsRoot));
const { createWorkflowActions } = await import(new URL("workflow.js", actionsRoot));
const { createHistoryAndLayoutActions } = await import(new URL("history-and-layout.js", actionsRoot));

function historyActionsFor(editor, actions) {
  return createHistoryAndLayoutActions(editor.context({
    acceptHistory: actions.acceptHistory,
    recordHistoryAction: actions.recordHistoryAction,
    history: editor.state.history,
    historySaving: false,
    setHistorySaving: () => {},
    editorLayout: {},
    shotBoundaries: editor.state.detail.shotBoundaries,
  }));
}

function actionsFor(editor, extra = {}) {
  const primary = createPrimarySegmentActions(editor.context(extra));
  const review = createReviewActions(editor.context({
    selectedGroups: [],
    ...extra,
    acceptHistory: primary.acceptHistory,
    recordHistoryAction: primary.recordHistoryAction,
  }));
  const workflow = createWorkflowActions(editor.context({
    lineage: { data: null },
    ...extra,
    acceptHistory: primary.acceptHistory,
    recordHistoryAction: primary.recordHistoryAction,
    mutateSegment: primary.mutateSegment,
    runSegmentMutation: primary.runSegmentMutation,
  }));
  return { ...primary, ...review, ...workflow };
}

const settle = () => new Promise((resolve) => setImmediate(resolve));

const historyReply = { revision: 1, cursorSequence: 1, baselineSequence: 0, actions: [] };

test("save flow: a native timing save sends the changed fields and records history", { timeout: 5000 }, async () => {
  const api = createFakeApi()
    .on("PUT", "/videos/7/segments/101", (request) => ({ ...segment(), ...request.body, updatedAt: "2026-01-02T00:00:00Z" }))
    .on("POST", "/videos/7/history/actions", historyReply);
  const editor = createFakeEditor();
  await withEditorGlobals(api, async () => {
    const actions = actionsFor(editor);
    const saved = await actions.mutateSegment(editor.segments[0], { startSec: 12, endSec: 20, tagId: 1 }, true, null, true);

    assert.equal(saved.startSec, 12);
    const [put] = api.sent("PUT", "/videos/7/segments/101");
    assert.equal(put.body.startSec, 12);
    assert.equal(put.body.expectedUpdatedAt, "2026-01-01T00:00:00Z");
    assert.equal(typeof put.body.historyReceiptId, "string");
    assert.equal(api.sent("POST", "/videos/7/history/actions")[0].body.receiptId, put.body.historyReceiptId);
    assert.equal(editor.segments[0].startSec, 12);
    assert.equal(editor.savingSegmentId, null);
    assert.equal(editor.state.saveMessage, "Saved to Cove");
  });
});

test("save flow: Full-mode drafts save through the draft endpoint with their revision", { timeout: 5000 }, async () => {
  const draft = segment({ id: -55, itemId: 55, nativeSegmentId: null, published: false, revision: 3 });
  const api = createFakeApi()
    .on("PUT", "/videos/7/drafts/55", (request) => ({ draft: { ...draft, ...request.body, revision: 4 } }))
    .on("POST", "/videos/7/history/actions", historyReply);
  const editor = createFakeEditor({ segments: [draft], compatibilityMode: true });
  await withEditorGlobals(api, async () => {
    await actionsFor(editor).mutateSegment(draft, { startSec: 11, endSec: 20, tagId: 1 }, true, null, true);

    const [put] = api.sent("PUT", "/videos/7/drafts/55");
    assert.equal(put.body.expectedRevision, 3);
    assert.equal(typeof put.body.operationId, "string");
    assert.equal(api.sent("PUT", /\/segments\//).length, 0);
    assert.equal(editor.segments[0].revision, 4);
    assert.equal(editor.state.saveMessage, "Draft saved");
  });
});

test("save flow: a busy editor refuses another segment save without sending it", { timeout: 5000 }, async () => {
  const api = createFakeApi();
  const editor = createFakeEditor();
  // Build the actions first so their render still sees an idle editor and must be stopped by the lock.
  const actions = actionsFor(editor);
  editor.saveQueue.acquire({ kind: "timing", lockId: 999 });
  await withEditorGlobals(api, async () => {
    const result = await actions.mutateSegment(editor.segments[0], { startSec: 12, endSec: 20, tagId: 1 }, true, null, true);

    assert.equal(result, null);
    assert.equal(api.requests.length, 0);
  });
});

test("save flow: a failed timing save rolls the projection back and leaves a selection the user moved to", { timeout: 5000 }, async () => {
  const first = segment();
  const second = segment({ id: 102, nativeSegmentId: 102, startSec: 40, endSec: 50 });
  const api = createFakeApi();
  const put = api.hold("PUT", "/videos/7/segments/101");
  const editor = createFakeEditor({ segments: [first, second] });
  await withEditorGlobals(api, async () => {
    const saving = actionsFor(editor).mutateSegment(first, { startSec: 15, endSec: 20, tagId: 1 }, true, null, true);
    await put.arrived();
    assert.equal(editor.displayedSegments.find((item) => item.id === 101).startSec, 15);
    assert.equal(editor.segments.find((item) => item.id === 101).startSec, 10);
    assert.equal(editor.savingSegmentId, 101);

    editor.select([102]);
    put.fail(500, { error: "Storage unavailable." });
    assert.equal(await saving, null);

    assert.equal(editor.displayedSegments.find((item) => item.id === 101).startSec, 10);
    assert.deepEqual(editor.state.pendingChanges, []);
    // The user moved on while the save ran, so the failure does not pull them back.
    assert.deepEqual(editor.state.selectedSegmentIds, [102]);
    assert.equal(editor.state.selectedSegmentId, 102);
    assert.equal(editor.state.saveMessage, "Storage unavailable.");
    assert.equal(editor.savingSegmentId, null);
  });
});

test("save flow: a review requested while another segment saves waits and then runs", { timeout: 5000 }, async () => {
  const api = createFakeApi().on("PUT", "/videos/7/segments/review-state", { updatedCount: 1, items: [{ requestedNativeSegmentId: 101, nativeSegmentId: 101, itemId: null, updatedAt: "2026-01-02T00:00:00Z" }] });
  const editor = createFakeEditor();
  const releaseTiming = editor.saveQueue.acquire({ kind: "timing", lockId: 101 });
  await withEditorGlobals(api, async () => {
    const reviewing = actionsFor(editor).saveSelectedReviewState("approved");

    assert.equal(api.requests.length, 0);
    assert.equal(editor.state.saveMessage, "Approval queued…");
    assert.deepEqual(editor.saveQueue.getSnapshot().queued.map((task) => task.kind), ["review"]);
    releaseTiming();
    await new Promise((resolve) => setImmediate(resolve));
    // The queued review starts only once the finished save has rendered.
    assert.equal(api.requests.length, 0);
    editor.render();
    assert.equal((await reviewing).status, "fulfilled");
    assert.equal(api.sent("PUT", "/videos/7/segments/review-state")[0].body.reviewState, "approved");
    assert.equal(editor.segments[0].reviewState, "approved");
  });
});

test("save flow: a second decision during a review is queued and toggles against the saved result", { timeout: 5000 }, async () => {
  const api = createFakeApi();
  const put = api.hold("PUT", "/videos/7/segments/review-state");
  const editor = createFakeEditor();
  await withEditorGlobals(api, async () => {
    const actions = actionsFor(editor);
    const first = actions.saveSelectedReviewState("approved");
    await put.arrived();
    const second = actions.saveSelectedReviewState("approved");
    assert.equal(editor.state.saveMessage, "Approval queued…");
    put.release({ updatedCount: 1, items: [{ requestedNativeSegmentId: 101, nativeSegmentId: 101, itemId: null, updatedAt: "2026-01-02T00:00:00Z" }] });
    await first;
    editor.render();
    const secondRequest = await put.arrived();
    // Pressing approve again on an approved segment resets it, as a toggle.
    assert.equal(secondRequest.body.reviewState, "unreviewed");
    assert.equal(secondRequest.body.segments[0].expectedUpdatedAt, "2026-01-02T00:00:00Z");
    put.release({ updatedCount: 1, items: [{ requestedNativeSegmentId: 101, nativeSegmentId: 101, itemId: null, updatedAt: "2026-01-03T00:00:00Z" }] });
    await second;
    assert.equal(editor.segments[0].reviewState, "unreviewed");
  });
});

test("save flow: a queued review still finds a draft whose id changed while it waited", { timeout: 5000 }, async () => {
  const pendingDraft = segment({ id: -55, itemId: 55, nativeSegmentId: null, published: false, revision: 2 });
  const api = createFakeApi().on("PUT", "/videos/7/segments/review-state", (request) => ({
    updatedCount: 1,
    items: [{ requestedItemId: 55, itemId: 55, nativeSegmentId: null, revision: 4, updatedAt: null }],
  }));
  const editor = createFakeEditor({ segments: [pendingDraft], compatibilityMode: true });
  const releaseTiming = editor.saveQueue.acquire({ kind: "timing", lockId: -55 });
  await withEditorGlobals(api, async () => {
    const reviewing = actionsFor(editor).saveSelectedReviewState("rejected");
    // The running save reloaded the draft with a new local id and revision.
    editor.context().onDetailChange((current) => ({ ...current, segments: [{ ...pendingDraft, id: -56, revision: 3 }] }), 7);
    editor.select([-56]);
    releaseTiming();
    await new Promise((resolve) => setImmediate(resolve));
    editor.render();
    await reviewing;
    const [request] = api.sent("PUT", "/videos/7/segments/review-state");
    assert.deepEqual(request.body.segments, [{ itemId: 55, expectedRevision: 3 }]);
  });
});

test("save flow: a native create selects the saved segment after the reload", { timeout: 5000 }, async () => {
  const existing = segment();
  const created = segment({ id: 205, nativeSegmentId: 205, startSec: 0, endSec: 20 });
  let serverSegments = [existing];
  const api = createFakeApi()
    .on("POST", "/videos/7/segments", () => {
      serverSegments = [created, existing];
      return { id: 205 };
    })
    .on("POST", "/videos/7/history/actions", historyReply);
  const editor = createFakeEditor({
    segments: [existing],
    server: () => ({ ...editor.state.detail, segments: serverSegments }),
  });
  await withEditorGlobals(api, async () => {
    const creating = actionsFor(editor).createSegment();
    // The temporary segment is inserted and selected before the request settles.
    assert.equal(editor.state.selectedSegmentId, -1);
    assert.equal(editor.savingSegmentId, -1);
    assert.equal(editor.state.creatingSegmentId, -1);
    await creating;

    assert.deepEqual(api.sent("POST", "/videos/7/segments")[0].body, {
      tagId: 1,
      startSec: 0,
      endSec: 20,
      historyReceiptId: api.sent("POST", "/videos/7/history/actions")[0].body.receiptId,
    });
    assert.deepEqual(editor.segments.map((item) => item.id), [205, 101]);
    assert.equal(editor.state.selectedSegmentId, 205);
    assert.deepEqual(editor.state.selectedSegmentIds, [205]);
    assert.equal(editor.savingSegmentId, null);
    assert.equal(editor.state.creatingSegmentId, null);
  });
});

function duplicateServer(editor, duplicated) {
  let segments = null;
  return {
    serve: () => ({ ...editor.state.detail, segments: segments || editor.state.detail.segments }),
    duplicate: () => { segments = [...editor.state.detail.segments, duplicated]; },
  };
}

test("save flow: an in-place duplicate opens the tag editor on the copy like a new segment", { timeout: 5000 }, async () => {
  const existing = segment();
  const duplicated = segment({ id: 206, nativeSegmentId: 206, updatedAt: "2026-01-05T00:00:00Z" });
  let server;
  const api = createFakeApi()
    .on("POST", "/videos/7/segments/101/duplicate", () => {
      server.duplicate();
      return { id: 206 };
    })
    .on("POST", "/videos/7/history/actions", historyReply);
  const editor = createFakeEditor({ segments: [existing], server: () => server.serve() });
  server = duplicateServer(editor, duplicated);
  await withEditorGlobals(api, async () => {
    await actionsFor(editor).duplicateSegment(false);

    assert.equal(editor.state.selectedSegmentId, 206);
    // The editor opens the tag field when the selection lands on the id held here.
    assert.equal(editor.refs.pendingTagEditSegmentIdRef.current, 206);
    assert.equal(editor.state.saveMessage, "Duplicate created in place.");
  });
});

test("save flow: a duplicate shows a copy with the source's tag and slots before the save returns", { timeout: 5000 }, async () => {
  const existing = segment({ tagName: "Kissing", tagSortName: "kissing", reviewState: "approved" });
  const duplicated = segment({ id: 206, nativeSegmentId: 206, tagName: "Kissing", tagSortName: "kissing", reviewState: "approved", updatedAt: "2026-01-05T00:00:00Z" });
  const api = createFakeApi().on("POST", "/videos/7/history/actions", historyReply);
  const post = api.hold("POST", "/videos/7/segments/101/duplicate");
  let server;
  const editor = createFakeEditor({ segments: [existing], server: () => server.serve() });
  editor.state.detail = { ...editor.state.detail, performerSlots: [slotFor(101, 17, "Alpha")] };
  server = duplicateServer(editor, duplicated);
  await withEditorGlobals(api, async () => {
    const duplicating = actionsFor(editor).duplicateSegment(false);
    await post.arrived();

    // The copy is shown, selected and ready for a tag while the request is still out.
    const copy = editor.displayedSegments.find((item) => item.id === -1);
    assert.deepEqual([copy.tagId, copy.tagName, copy.tagSortName, copy.startSec, copy.endSec, copy.reviewState], [1, "Kissing", "kissing", 10, 20, "approved"]);
    assert.deepEqual(editor.state.detail.performerSlots.filter((slot) => slot.segmentId === -1), [slotFor(-1, 17, "Alpha")]);
    assert.equal(editor.state.selectedSegmentId, -1);
    assert.equal(editor.state.creatingSegmentId, -1);
    assert.equal(editor.state.tagEditing, true);
    assert.equal(editor.savingSegmentId, -1);

    server.duplicate();
    post.release({ id: 206 });
    await duplicating;
    assert.equal(editor.displayedSegments.some((item) => item.id === -1), false);
    assert.deepEqual(editor.state.detail.performerSlots.map((slot) => slot.segmentId), [101]);
    assert.equal(editor.state.selectedSegmentId, 206);
    assert.equal(editor.state.creatingSegmentId, null);
    assert.equal(editor.state.saveMessage, "Duplicate created in place.");
  });
});

test("save flow: a failed duplicate removes the copy, restores the selection and reloads on a conflict", { timeout: 5000 }, async () => {
  const api = createFakeApi().on("POST", "/videos/7/segments/101/duplicate", reply(409, { error: "Segment changed." }));
  const editor = createFakeEditor();
  let conflicts = 0;
  editor.render({ onConflict: async () => { conflicts += 1; return editor.state.detail; } });
  await withEditorGlobals(api, async () => {
    await actionsFor(editor).duplicateSegment(true);
    assert.equal(editor.displayedSegments.some((item) => item.id === -1), false);
    assert.equal(editor.state.selectedSegmentId, 101);
    assert.equal(editor.state.tagEditing, false);
    assert.equal(editor.savingSegmentId, null);
    assert.equal(conflicts, 1);
    assert.equal(editor.saveQueue.getSnapshot().lastFailure?.kind, "duplicate");
  });

  const rejected = createFakeApi().on("POST", "/videos/7/segments/101/duplicate", reply(422, { error: "Segment is locked." }));
  const other = createFakeEditor();
  await withEditorGlobals(rejected, async () => {
    await actionsFor(other).duplicateSegment(false);
    assert.equal(other.state.saveMessage, "Segment is locked.");
    assert.equal(other.state.tagEditing, false);
    assert.equal(other.state.selectedSegmentId, 101);
  });
});

test("save flow: a tag typed on the copy while the duplicate saves is held and saved to the saved copy", { timeout: 5000 }, async () => {
  const existing = segment();
  const duplicated = segment({ id: 206, nativeSegmentId: 206, updatedAt: "2026-01-05T00:00:00Z" });
  const api = createFakeApi()
    .on("POST", "/videos/7/history/actions", historyReply)
    .on("PUT", "/videos/7/segments/206", (request) => ({ ...duplicated, ...request.body, updatedAt: "2026-01-06T00:00:00Z" }));
  const post = api.hold("POST", "/videos/7/segments/101/duplicate");
  let server;
  const editor = createFakeEditor({ segments: [existing], server: () => server.serve() });
  server = duplicateServer(editor, duplicated);
  await withEditorGlobals(api, async () => {
    const duplicating = actionsFor(editor).duplicateSegment(false);
    await post.arrived();
    assert.equal(editor.state.tagEditing, true);

    await actionsFor(editor).saveTag(9, "Held tag");
    assert.equal(editor.state.saveMessage, "Tag change queued…");
    assert.equal(editor.displayedSegments.find((item) => item.id === -1).tagId, 9);
    assert.equal(api.sent("PUT", /\/segments\/\d+$/).length, 0);

    server.duplicate();
    post.release({ id: 206 });
    await duplicating;
    // The saved copy shows the held tag straight away, and the hold saves against its identity.
    assert.equal(editor.displayedSegments.find((item) => item.id === 206).tagId, 9);
    editor.render();
    await editor.saveQueue.whenIdle();
    const [put] = api.sent("PUT", "/videos/7/segments/206");
    assert.equal(put.body.tagId, 9);
    assert.equal(put.body.expectedUpdatedAt, "2026-01-05T00:00:00Z");
    assert.equal(editor.state.selectedSegmentId, 206);
  });
});

test("save flow: a held tag is dropped when the duplicate it waited for fails", { timeout: 5000 }, async () => {
  const api = createFakeApi();
  const post = api.hold("POST", "/videos/7/segments/101/duplicate");
  const editor = createFakeEditor();
  await withEditorGlobals(api, async () => {
    const duplicating = actionsFor(editor).duplicateSegment(false);
    await post.arrived();
    await actionsFor(editor).saveTag(9, "Held tag");

    post.release(reply(422, { error: "Segment is locked." }));
    await duplicating;
    editor.render();
    await editor.saveQueue.whenIdle();
    assert.equal(editor.state.saveMessage, "Segment is locked.");
    assert.equal(api.sent("PUT", /\/segments\//).length, 0);
    assert.equal(editor.state.selectedSegmentId, 101);
  });
});

test("save flow: a Full-mode duplicate shows the approved copy the server creates, with its slots", { timeout: 5000 }, async () => {
  const draft = segment({ id: -55, itemId: 55, nativeSegmentId: null, published: false, revision: 2, reviewState: "unreviewed" });
  const copy = { ...draft, id: -56, itemId: 56, reviewState: "approved", revision: 1 };
  const api = createFakeApi();
  const post = api.hold("POST", "/videos/7/drafts/55/duplicate");
  let server;
  const editor = createFakeEditor({ segments: [draft], compatibilityMode: true, server: () => server.serve() });
  editor.state.detail = { ...editor.state.detail, performerSlots: [slotFor(-55, 17, "Alpha")] };
  server = duplicateServer(editor, copy);
  await withEditorGlobals(api, async () => {
    const duplicating = actionsFor(editor).duplicateSegment(true);
    await post.arrived();
    const shown = editor.displayedSegments.find((item) => item.id === -1);
    assert.equal(shown.reviewState, "approved");
    assert.deepEqual(editor.state.detail.performerSlots.filter((slot) => slot.segmentId === -1), [slotFor(-1, 17, "Alpha")]);
    assert.equal(editor.state.tagEditing, false);

    server.duplicate();
    post.release({ draft, createdDraft: { itemId: 56 } });
    await duplicating;
    assert.equal(editor.state.selectedSegmentId, -56);
    assert.equal(editor.state.saveMessage, "Duplicate created at the playhead.");
  });
});

test("save flow: a Full-mode duplicate of a published segment becomes an approved draft to publish", { timeout: 5000 }, async () => {
  const published = segment({ reviewState: "approved" });
  const copy = segment({ id: -57, itemId: 57, nativeSegmentId: null, published: false, reviewState: "approved" });
  const api = createFakeApi();
  const post = api.hold("POST", "/videos/7/segments/101/duplicate-draft");
  let server;
  const editor = createFakeEditor({ segments: [published], compatibilityMode: true, server: () => server.serve() });
  editor.state.detail = { ...editor.state.detail, performerSlots: [slotFor(101, 17, "Alpha")] };
  server = duplicateServer(editor, copy);
  await withEditorGlobals(api, async () => {
    const duplicating = actionsFor(editor).duplicateSegment(true);
    await post.arrived();
    // The copy is shown as the unpublished draft the server is creating, not as published.
    const shown = editor.displayedSegments.find((item) => item.id === -1);
    assert.deepEqual([shown.published, shown.reviewState], [false, "approved"]);
    assert.deepEqual(editor.state.detail.performerSlots.filter((slot) => slot.segmentId === -1), [slotFor(-1, 17, "Alpha")]);
    const [request] = api.sent("POST", "/videos/7/segments/101/duplicate-draft");
    assert.equal(request.body.expectedUpdatedAt, published.updatedAt);
    assert.equal(request.body.startSec, 0);
    assert.ok(request.body.operationId);

    server.duplicate();
    post.release({ createdDraft: { itemId: 57 } });
    await duplicating;
    assert.equal(api.sent("POST", "/videos/7/segments/101/duplicate").length, 0);
    assert.equal(editor.state.selectedSegmentId, -57);
    assert.equal(editor.state.saveMessage, "Duplicate created at the playhead.");
  });
});

test("save flow: a duplicate whose reload fails keeps its identity so a repeat selects it without a second request", { timeout: 5000 }, async () => {
  const existing = segment();
  const duplicated = segment({ id: 206, nativeSegmentId: 206, updatedAt: "2026-01-05T00:00:00Z" });
  const api = createFakeApi()
    .on("POST", "/videos/7/segments/101/duplicate", () => ({ id: 206 }))
    .on("POST", "/videos/7/history/actions", historyReply);
  let server;
  const editor = createFakeEditor({ segments: [existing], server: () => server.serve() });
  server = duplicateServer(editor, duplicated);
  editor.render({ onReload: async () => { throw new Error("offline"); } });
  await withEditorGlobals(api, async () => {
    await actionsFor(editor).duplicateSegment(false);
    assert.equal(editor.state.saveMessage, "Duplicate created, but the editor could not refresh it; repeat the duplicate shortcut to retry selection.");
    assert.equal(editor.displayedSegments.some((item) => item.id === -1), false);
    assert.equal(editor.state.selectedSegmentId, 101);

    server.duplicate();
    editor.render();
    await actionsFor(editor).duplicateSegment(false);
    assert.equal(api.sent("POST", "/videos/7/segments/101/duplicate").length, 1);
    assert.equal(editor.state.selectedSegmentId, 206);
    assert.equal(editor.state.saveMessage, "Duplicate created in place.");
  });
});

test("save flow: a duplicate at the playhead keeps the tag editor closed", { timeout: 5000 }, async () => {
  const existing = segment();
  const duplicated = segment({ id: 206, nativeSegmentId: 206, startSec: 0, updatedAt: "2026-01-05T00:00:00Z" });
  let server;
  const api = createFakeApi()
    .on("POST", "/videos/7/segments/101/duplicate", () => {
      server.duplicate();
      return { id: 206 };
    })
    .on("POST", "/videos/7/history/actions", historyReply);
  const editor = createFakeEditor({ segments: [existing], server: () => server.serve() });
  server = duplicateServer(editor, duplicated);
  await withEditorGlobals(api, async () => {
    await actionsFor(editor).duplicateSegment(true);

    assert.equal(editor.state.selectedSegmentId, 206);
    assert.equal(editor.refs.pendingTagEditSegmentIdRef.current, null);
    assert.equal(editor.state.saveMessage, "Duplicate created at the playhead.");
  });
});

test("save flow: a create whose reload fails drops the slots shown on the temporary segment", { timeout: 5000 }, async () => {
  const api = createFakeApi()
    .on("POST", "/videos/7/drafts", () => ({ draft: { itemId: 55, tagId: 1, startSec: 0, endSec: 20, reviewState: "approved", revision: 1 }, performerSlots: [slotFor(-55, 17, "Alpha")] }));
  const editor = createFakeEditor({ compatibilityMode: true });
  // The create runs as a queued task, so the failing reload has to be in the committed save context.
  editor.render({ onReload: async () => null });
  await withEditorGlobals(api, async () => {
    await actionsFor(editor).createSegment();

    assert.deepEqual(editor.state.detail.performerSlots, []);
    assert.equal(editor.displayedSegments.some((item) => item.id === -1), false);
  });
});

test("save flow: a failed create removes the temporary segment and restores the selection", { timeout: 5000 }, async () => {
  const api = createFakeApi().on("POST", "/videos/7/segments", reply(422, { error: "Tag is not allowed." }));
  const editor = createFakeEditor();
  await withEditorGlobals(api, async () => {
    await actionsFor(editor).createSegment();

    assert.deepEqual(editor.segments.map((item) => item.id), [101]);
    assert.equal(editor.state.selectedSegmentId, 101);
    assert.equal(editor.state.saveMessage, "Tag is not allowed.");
    assert.equal(editor.savingSegmentId, null);
  });
});

test("save flow: a timing save keeps editor changes that landed while it was in flight", { timeout: 5000 }, async () => {
  const api = createFakeApi().on("POST", "/videos/7/history/actions", historyReply);
  const put = api.hold("PUT", "/videos/7/segments/101");
  const editor = createFakeEditor();
  await withEditorGlobals(api, async () => {
    const saving = actionsFor(editor).mutateSegment(editor.segments[0], { startSec: 12, endSec: 20, tagId: 1 }, true, null, true);
    await put.arrived();
    // A performer slot save finished meanwhile.
    const slot = { segmentId: 101, slotDefinitionId: "giver", performerId: 3 };
    editor.context().onDetailChange((current) => ({ ...current, performerSlots: [slot] }), 7);
    put.release({ ...segment(), startSec: 12, updatedAt: "2026-01-02T00:00:00Z" });
    await saving;

    assert.deepEqual(editor.state.detail.performerSlots, [slot]);
    assert.equal(editor.segments[0].startSec, 12);
    assert.equal(editor.segments[0].updatedAt, "2026-01-02T00:00:00Z");
  });
});

test("save flow: an approval keeps editor changes that landed while it was in flight", { timeout: 5000 }, async () => {
  const api = createFakeApi();
  const put = api.hold("PUT", "/videos/7/segments/review-state");
  const editor = createFakeEditor();
  await withEditorGlobals(api, async () => {
    const reviewing = actionsFor(editor).saveSelectedReviewState("approved");
    const request = await put.arrived();
    assert.equal(request.body.reviewState, "approved");
    assert.equal(editor.displayedSegments[0].reviewState, "approved");
    assert.equal(editor.segments[0].reviewState, "unreviewed");
    const slot = { segmentId: 101, slotDefinitionId: "giver", performerId: 3 };
    editor.context().onDetailChange((current) => ({ ...current, performerSlots: [slot] }), 7);
    put.release({
      updatedCount: 1,
      items: [{ requestedNativeSegmentId: 101, nativeSegmentId: 101, itemId: null, updatedAt: "2026-01-02T00:00:00Z" }],
    });
    await reviewing;

    assert.deepEqual(editor.state.detail.performerSlots, [slot]);
    assert.equal(editor.segments[0].reviewState, "approved");
    assert.equal(editor.segments[0].updatedAt, "2026-01-02T00:00:00Z");
    assert.equal(editor.state.selectedSegmentId, 101);
    assert.equal(editor.state.saveMessage, "1 selected segment approved.");
  });
});

test("save flow: two creates started before a re-render send only one request", { timeout: 5000 }, async () => {
  const api = createFakeApi();
  const post = api.hold("POST", "/videos/7/segments");
  const editor = createFakeEditor();
  await withEditorGlobals(api, async () => {
    // Both calls come from the same render, so both see the editor as idle.
    const actions = actionsFor(editor);
    const first = actions.createSegment();
    const second = actions.createSegment();
    await post.arrived();
    await second;

    assert.equal(api.sent("POST", "/videos/7/segments").length, 1);
    assert.equal(editor.displayedSegments.filter((item) => item.id < 0).length, 1);
    assert.equal(editor.savingSegmentId, -1);
    post.fail(500, { error: "stop" });
    await first;
    assert.equal(editor.savingSegmentId, null);
  });
});

test("save flow: a review from the same render as another save is queued, not dropped", { timeout: 5000 }, async () => {
  const api = createFakeApi();
  const put = api.hold("PUT", "/videos/7/segments/101");
  const editor = createFakeEditor();
  await withEditorGlobals(api, async () => {
    const actions = actionsFor(editor);
    const saving = actions.mutateSegment(editor.segments[0], { startSec: 12, endSec: 20, tagId: 1 }, true, null, true);
    void actions.saveSelectedReviewState("approved");

    assert.equal(api.sent("PUT", "/videos/7/segments/review-state").length, 0);
    assert.deepEqual(editor.saveQueue.getSnapshot().queued.map((task) => task.kind), ["review"]);
    assert.equal(editor.state.saveMessage, "Approval queued…");
    editor.saveQueue.cancel(() => true);
    put.fail(500, { error: "stop" });
    await saving;
  });
});

test("save flow: the save lock is released when a save fails", { timeout: 5000 }, async () => {
  const api = createFakeApi().on("PUT", "/videos/7/segments/101", reply(500, { error: "Unavailable." }));
  const editor = createFakeEditor();
  await withEditorGlobals(api, async () => {
    await actionsFor(editor).mutateSegment(editor.segments[0], { startSec: 12, endSec: 20, tagId: 1 }, true, null, true);
    assert.equal(editor.savingSegmentId, null);
    editor.render();
    assert.ok(editor.saveQueue.acquire({ kind: "timing", lockId: 101 }));
  });
});

test("save flow: a confirmed timing edit is replaced by the saved segment in the same update", { timeout: 5000 }, async () => {
  const api = createFakeApi().on("POST", "/videos/7/history/actions", historyReply);
  const put = api.hold("PUT", "/videos/7/segments/101");
  const editor = createFakeEditor();
  await withEditorGlobals(api, async () => {
    const saving = actionsFor(editor).mutateSegment(editor.segments[0], { startSec: 12, endSec: 20, tagId: 1 }, true, null, true);
    await put.arrived();
    assert.equal(editor.displayedSegments[0].startSec, 12);
    put.release({ ...segment(), startSec: 12, updatedAt: "2026-01-02T00:00:00Z" });
    await saving;

    // The saved segment and the removal of the pending edit land together, so the display never falls back.
    assert.deepEqual(editor.state.pendingChanges, []);
    assert.equal(editor.displayedSegments[0].startSec, 12);
    assert.equal(editor.displayedSegments[0].updatedAt, "2026-01-02T00:00:00Z");
  });
});

test("save flow: a reload that confirms a tag change shows the server's values, not the local guess", { timeout: 5000 }, async () => {
  const first = segment();
  const second = segment({ id: 102, nativeSegmentId: 102, startSec: 40, endSec: 50 });
  let serverSegments = [first, second];
  const api = createFakeApi()
    .on("POST", "/videos/7/history/actions", historyReply)
    .on("PUT", "/videos/7/segments/tag", () => {
      serverSegments = serverSegments.map((item) => ({ ...item, tagId: 9, tagName: "Bulk tag", tagSortName: "bulk" }));
    });
  const editor = createFakeEditor({ segments: [first, second], server: () => ({ ...editor.state.detail, segments: serverSegments }) });
  editor.select([101, 102], 101);
  await withEditorGlobals(api, async () => {
    await actionsFor(editor).saveTag(9, "Bulk tag");
    editor.render();
    assert.deepEqual(editor.displayedSegments.map((item) => item.tagSortName), ["bulk", "bulk"]);
  });
});

test("save flow: a timing conflict discards the edit and loads the latest segment", { timeout: 5000 }, async () => {
  const api = createFakeApi().on("PUT", "/videos/7/segments/101", reply(409, { error: "Segment changed." }));
  const editor = createFakeEditor({
    server: () => ({ ...editor.state.detail, segments: [segment({ startSec: 30, endSec: 40, updatedAt: "2026-01-03T00:00:00Z" })] }),
  });
  await withEditorGlobals(api, async () => {
    await actionsFor(editor).mutateSegment(editor.segments[0], { startSec: 12, endSec: 20, tagId: 1 }, true, null, true);

    assert.deepEqual(editor.state.pendingChanges, []);
    assert.equal(editor.displayedSegments[0].startSec, 30);
    assert.equal(editor.state.saveMessage, "Conflict — loading the latest segment…");
    assert.equal(editor.savingSegmentId, null);
  });
});

test("save flow: a failed timing edit leaves newer reloaded values in place", { timeout: 5000 }, async () => {
  const api = createFakeApi();
  const put = api.hold("PUT", "/videos/7/segments/101");
  const editor = createFakeEditor();
  await withEditorGlobals(api, async () => {
    const saving = actionsFor(editor).mutateSegment(editor.segments[0], { startSec: 12, endSec: 20, tagId: 1 }, true, null, true);
    await put.arrived();
    // A reload during the save brought a new tag for the same segment.
    editor.context().onDetailChange((current) => ({ ...current, segments: [{ ...current.segments[0], tagId: 5, tagName: "Newer" }] }), 7);
    put.fail(500, { error: "Unavailable." });
    await saving;

    assert.equal(editor.displayedSegments[0].tagId, 5);
    assert.equal(editor.displayedSegments[0].startSec, 10);
  });
});

test("save flow: a mixed review sends published and draft segments with the history revision", { timeout: 5000 }, async () => {
  const published = segment();
  const pendingDraft = segment({ id: -55, itemId: 55, nativeSegmentId: null, published: false, revision: 2, startSec: 30, endSec: 35 });
  const nextHistory = { revision: 4, cursorSequence: 4, baselineSequence: 0, actions: [] };
  const api = createFakeApi().on("PUT", "/videos/7/segments/review-state", {
    updatedCount: 2,
    approvedSetVersion: "v2",
    history: nextHistory,
    items: [
      { requestedNativeSegmentId: 101, nativeSegmentId: 101, itemId: null, updatedAt: "2026-01-02T00:00:00Z" },
      { requestedItemId: 55, itemId: 55, nativeSegmentId: null, revision: 3, updatedAt: null },
    ],
  });
  const editor = createFakeEditor({ segments: [published, pendingDraft], compatibilityMode: true });
  editor.refs.historyRef.current = { ...editor.refs.historyRef.current, revision: 3 };
  editor.select([101, -55], 101);
  await withEditorGlobals(api, async () => {
    await actionsFor(editor).saveSelectedReviewState("approved");

    const [request] = api.sent("PUT", "/videos/7/segments/review-state");
    assert.equal(request.body.expectedHistoryRevision, 3);
    assert.deepEqual(request.body.segments, [
      { nativeSegmentId: 101, expectedUpdatedAt: "2026-01-01T00:00:00Z" },
      { itemId: 55, expectedRevision: 2 },
    ]);
    assert.deepEqual(editor.refs.historyRef.current, nextHistory);
    assert.equal(editor.state.detail.approvedSetVersion, "v2");
    assert.deepEqual(editor.segments.map((item) => [item.id, item.reviewState, item.revision]), [[101, "approved", 1], [-55, "approved", 3]]);
    assert.deepEqual(editor.state.selectedSegmentIds, [101, -55]);
    assert.equal(editor.state.saveMessage, "2 selected segments approved.");
  });
});

test("save flow: a rejection reloads the projection and keeps the selection on the reloaded segment", { timeout: 5000 }, async () => {
  let serverSegments = [segment()];
  const api = createFakeApi().on("PUT", "/videos/7/segments/review-state", () => {
    serverSegments = [segment({ id: 900, nativeSegmentId: 900, reviewState: "rejected" })];
    return { updatedCount: 1, items: [{ requestedNativeSegmentId: 101, nativeSegmentId: 900, itemId: null, updatedAt: null }] };
  });
  const editor = createFakeEditor({ server: () => ({ ...editor.state.detail, segments: serverSegments }) });
  await withEditorGlobals(api, async () => {
    await actionsFor(editor).saveSelectedReviewState("rejected");

    assert.deepEqual(editor.segments.map((item) => [item.id, item.reviewState]), [[900, "rejected"]]);
    assert.equal(editor.state.selectedSegmentId, 900);
    assert.equal(editor.state.saveMessage, "1 selected segment rejected.");
    editor.render();
    // The reloaded projection no longer has the reviewed segment's old identity, so its decision is retired.
    assert.deepEqual(editor.state.pendingChanges, []);
  });
});

test("save flow: a rejection applies the server's delta in place instead of refetching the projection", { timeout: 5000 }, async () => {
  const root = segment({ id: -601, itemId: 601, nativeSegmentId: null, published: false, revision: 1 });
  const derived = segment({ id: -602, itemId: 602, nativeSegmentId: null, published: false, revision: 1, startSec: 30, endSec: 40, isDerived: true });
  const rejectedRow = (item) => ({ ...item, reviewState: "rejected", revision: 2, updatedAt: "2026-01-02T00:00:00Z" });
  const api = createFakeApi().on("PUT", "/videos/7/segments/review-state", {
    updatedCount: 1,
    items: [{ requestedItemId: 601, itemId: 601, nativeSegmentId: null, revision: 2, updatedAt: "2026-01-02T00:00:00Z" }],
    // Rejecting cascaded to the derived segment, which only the delta reports.
    editorDelta: {
      upsertedSegments: [rejectedRow(root), rejectedRow(derived)],
      removedSegmentIds: [],
      identityChanges: [],
      approvedSetVersion: "version-2",
    },
  });
  const reloads = [];
  // Every projection refetch goes through the harness server, so an empty log means none happened.
  const editor = createFakeEditor({
    segments: [root, derived],
    server: () => { reloads.push("reload"); return editor.state.detail; },
  });
  await withEditorGlobals(api, async () => {
    await actionsFor(editor).saveSelectedReviewState("rejected");

    assert.deepEqual(reloads, []);
    assert.deepEqual(
      editor.segments.map((item) => [item.id, item.reviewState, item.revision]),
      [[-601, "rejected", 2], [-602, "rejected", 2]]);
    assert.equal(editor.state.detail.approvedSetVersion, "version-2");
    assert.equal(editor.state.selectedSegmentId, -601);
    assert.equal(editor.state.saveMessage, "1 selected segment rejected.");
    editor.render();
    assert.deepEqual(editor.state.pendingChanges, []);
  });
});

test("save flow: a rejection the server did not describe still reloads the projection", { timeout: 5000 }, async () => {
  const draft = segment({ id: -701, itemId: 701, nativeSegmentId: null, published: false, revision: 1 });
  // A bulk rejection too large to describe comes back without a delta.
  const api = createFakeApi().on("PUT", "/videos/7/segments/review-state", {
    updatedCount: 1,
    items: [{ requestedItemId: 701, itemId: 701, nativeSegmentId: null, revision: 2, updatedAt: "2026-01-02T00:00:00Z" }],
  });
  const reloads = [];
  const editor = createFakeEditor({
    segments: [draft],
    server: () => {
      reloads.push("reload");
      return { ...editor.state.detail, segments: [{ ...draft, reviewState: "rejected", revision: 2 }] };
    },
  });
  await withEditorGlobals(api, async () => {
    await actionsFor(editor).saveSelectedReviewState("rejected");

    assert.deepEqual(reloads, ["reload"]);
    assert.deepEqual(editor.segments.map((item) => [item.id, item.reviewState]), [[-701, "rejected"]]);
    assert.equal(editor.state.selectedSegmentId, -701);
    assert.equal(editor.state.saveMessage, "1 selected segment rejected.");
  });
});

test("save flow: a failed review discards its decision and restores the selection", { timeout: 5000 }, async () => {
  const api = createFakeApi();
  const put = api.hold("PUT", "/videos/7/segments/review-state");
  const editor = createFakeEditor({ segments: [segment(), segment({ id: 102, nativeSegmentId: 102, startSec: 40, endSec: 50 })] });
  await withEditorGlobals(api, async () => {
    const reviewing = actionsFor(editor).saveSelectedReviewState("approved");
    await put.arrived();
    editor.select([102]);
    put.fail(500, { error: "Review failed." });
    await reviewing;

    assert.deepEqual(editor.state.pendingChanges, []);
    assert.equal(editor.displayedSegments.find((item) => item.id === 101).reviewState, "unreviewed");
    assert.equal(editor.state.selectedSegmentId, 101);
    assert.equal(editor.state.saveMessage, "Review failed.");
  });
});

test("save flow: a tag change to a tag with no lane yet shows the segment in its group before the reload", { timeout: 5000 }, async () => {
  const api = createFakeApi().on("POST", "/videos/7/history/actions", historyReply);
  const put = api.hold("PUT", "/videos/7/segments/101");
  let serverSegments = [segment()];
  const editor = createFakeEditor({ server: () => ({ ...editor.state.detail, segments: serverSegments }) });
  // The editor response carries the whole tag group catalog, including tags without segments in this video.
  editor.state.detail = {
    ...editor.state.detail,
    segmentGroups: [{ id: 5, name: "Orgasm", sortOrder: 0, tags: [{ tagId: 9, tagName: "Facial", tagSortName: "facial", sortOrder: 0 }] }],
  };
  const groupOf = (segmentId) => ui.segmentGroupKeyForSegment(
    ui.groupSegmentsIntoSwimlanes(editor.displayedSegments, editor.state.detail.segmentGroups, editor.state.detail.performerSlots),
    segmentId,
  );
  assert.equal(groupOf(101), "ungrouped");
  await withEditorGlobals(api, async () => {
    const saving = actionsFor(editor).saveTag(9, "Facial");
    await put.arrived();
    // While the save is in flight the segment already sits in its catalog group, never under Ungrouped.
    assert.equal(groupOf(101), "group:5");
    serverSegments = [{ ...segment(), tagId: 9, tagName: "Facial", tagSortName: "facial", updatedAt: "2026-01-02T00:00:00Z" }];
    put.release(serverSegments[0]);
    await saving;
    editor.render();
    assert.equal(groupOf(101), "group:5");
    assert.equal(editor.segments[0].tagId, 9);
  });
});

test("save flow: a saved tag change keeps showing when the reload after it fails", { timeout: 5000 }, async () => {
  const api = createFakeApi()
    .on("PUT", "/videos/7/segments/101", (request) => ({ ...segment(), ...request.body, updatedAt: "2026-01-02T00:00:00Z" }))
    .on("POST", "/videos/7/history/actions", historyReply);
  const editor = createFakeEditor();
  await withEditorGlobals(api, async () => {
    const actions = actionsFor(editor, { onReload: async () => null });
    await actions.mutateSegment(editor.segments[0], { startSec: 10, endSec: 20, tagId: 9 }, true, null, true, { tagId: 9, tagName: "Saved tag" });
    editor.render();
    editor.render();

    assert.equal(editor.segments[0].tagId, 1);
    assert.equal(editor.displayedSegments[0].tagId, 9);
    assert.equal(editor.displayedSegments[0].tagName, "Saved tag");
  });
});

test("save flow: a native swimlane merge collapses the selection and applies the returned survivor", { timeout: 5000 }, async () => {
  const first = segment({ startSec: 10, endSec: 14 });
  const second = segment({ id: 102, nativeSegmentId: 102, startSec: 20, endSec: 26, updatedAt: "2026-01-01T00:01:00Z" });
  const api = createFakeApi()
    .on("POST", "/videos/7/segments/merge-selection", {
      survivor: { ...first, endSec: 26, updatedAt: "2026-01-02T00:00:00Z" },
      removedSegmentIds: [102],
    })
    .on("POST", "/videos/7/history/actions", historyReply);
  const editor = createFakeEditor({ segments: [first, second] });
  editor.select([101, 102], 101);
  await withEditorGlobals(api, async () => {
    const lane = { key: "tag:1", tagId: 1, markers: [{ segment: first }, { segment: second }] };
    const actions = actionsFor(editor, { selectedGroups: [{ key: "group:1", lanes: [lane] }] });
    await actions.mergeSelectedSwimlane(true);

    const [request] = api.sent("POST", "/videos/7/segments/merge-selection");
    assert.equal(request.body.survivorSegmentId, 101);
    assert.deepEqual(request.body.consumedSegments.map((consumed) => consumed.segmentId), [102]);
    assert.equal(api.sent("POST", "/videos/7/history/actions")[0].body.receiptId, request.body.historyReceiptId);
    assert.deepEqual(editor.segments.map((item) => [item.id, item.startSec, item.endSec]), [[101, 10, 26]]);
    assert.deepEqual(editor.state.selectedSegmentIds, [101]);
    assert.equal(editor.savingSegmentId, null);
  });
});

function createdSegmentServer(editor, created) {
  let segments = null;
  return {
    serve: () => ({ ...editor.state.detail, segments: segments || editor.state.detail.segments }),
    create: () => { segments = [created, ...editor.state.detail.segments]; },
    set: (next) => { segments = next; },
  };
}

test("save flow: a tag picked while a new segment saves is shown and then saved to the created segment", { timeout: 5000 }, async () => {
  const created = segment({ id: 205, nativeSegmentId: 205, startSec: 0, endSec: 20, updatedAt: "2026-01-05T00:00:00Z" });
  const api = createFakeApi()
    .on("POST", "/videos/7/history/actions", historyReply)
    .on("PUT", "/videos/7/segments/205", (request) => ({ ...created, ...request.body, updatedAt: "2026-01-06T00:00:00Z" }));
  const post = api.hold("POST", "/videos/7/segments");
  let server;
  const editor = createFakeEditor({ server: () => server.serve() });
  server = createdSegmentServer(editor, created);
  await withEditorGlobals(api, async () => {
    const creating = actionsFor(editor).createSegment();
    await post.arrived();
    assert.equal(editor.state.tagEditing, true);
    assert.equal(editor.state.creatingSegmentId, -1);

    // The user picks a tag on the temporary segment while its create is still saving.
    await actionsFor(editor).saveTag(9, "Held tag");
    assert.equal(editor.state.saveMessage, "Tag change queued…");
    assert.equal(editor.displayedSegments.find((item) => item.id === -1).tagId, 9);
    assert.equal(api.sent("PUT", /\/segments\/\d+$/).length, 0);

    server.create();
    post.release({ id: 205 });
    await creating;
    // The reloaded segment shows the held tag straight away.
    assert.equal(editor.displayedSegments.find((item) => item.id === 205).tagId, 9);
    assert.equal(editor.displayedSegments.some((item) => item.id === -1), false);
    editor.render();
    await editor.saveQueue.whenIdle();

    const [put] = api.sent("PUT", "/videos/7/segments/205");
    assert.equal(put.body.tagId, 9);
    assert.equal(put.body.expectedUpdatedAt, "2026-01-05T00:00:00Z");
    assert.equal(editor.state.selectedSegmentId, 205);
  });
});

test("save flow: a held tag waits while its tag field is reopened and saves once the user moves on", { timeout: 5000 }, async () => {
  const other = segment();
  const created = segment({ id: 205, nativeSegmentId: 205, startSec: 0, endSec: 20 });
  const api = createFakeApi()
    .on("POST", "/videos/7/history/actions", historyReply)
    .on("PUT", "/videos/7/segments/205", (request) => ({ ...created, ...request.body }));
  const post = api.hold("POST", "/videos/7/segments");
  let server;
  const editor = createFakeEditor({ segments: [other], server: () => server.serve() });
  server = createdSegmentServer(editor, created);
  await withEditorGlobals(api, async () => {
    const creating = actionsFor(editor).createSegment();
    await post.arrived();
    await actionsFor(editor).saveTag(9, "Held tag");
    // The user reopens the tag field on the new segment before the create finishes.
    editor.state.tagEditing = true;
    server.create();
    post.release({ id: 205 });
    await creating;
    editor.render();
    await settle();
    assert.equal(api.sent("PUT", "/videos/7/segments/205").length, 0);

    editor.state.tagEditing = false;
    editor.select([101]);
    editor.render();
    await editor.saveQueue.whenIdle();
    assert.equal(api.sent("PUT", "/videos/7/segments/205")[0].body.tagId, 9);
    // Saving in the background does not move the selection the user chose.
    assert.equal(editor.state.selectedSegmentId, 101);
  });
});

test("save flow: re-picking the original tag drops the held choice", { timeout: 5000 }, async () => {
  const api = createFakeApi().on("POST", "/videos/7/history/actions", historyReply);
  const post = api.hold("POST", "/videos/7/segments");
  const editor = createFakeEditor();
  await withEditorGlobals(api, async () => {
    const creating = actionsFor(editor).createSegment();
    await post.arrived();
    await actionsFor(editor).saveTag(9, "Held tag");
    await actionsFor(editor).saveTag(1, "Example tag");

    assert.equal(editor.state.saveMessage, "");
    assert.equal(editor.state.pendingChanges.filter((entry) => entry.meta?.kind === "held-tag").length, 0);
    assert.equal(editor.saveQueue.getSnapshot().queued.length, 0);
    post.fail(500, { error: "stop" });
    await creating;
  });
});

test("save flow: a failed create drops the tag held for it", { timeout: 5000 }, async () => {
  const api = createFakeApi();
  const post = api.hold("POST", "/videos/7/segments");
  const editor = createFakeEditor();
  await withEditorGlobals(api, async () => {
    const creating = actionsFor(editor).createSegment();
    await post.arrived();
    await actionsFor(editor).saveTag(9, "Held tag");
    post.fail(422, { error: "Tag is not allowed." });
    await creating;
    editor.render();
    await settle();
    editor.render();

    assert.equal(editor.state.saveMessage, "Tag is not allowed.");
    assert.deepEqual(editor.displayedSegments.map((item) => item.id), [101]);
    assert.deepEqual(editor.state.pendingChanges, []);
    assert.equal(api.sent("PUT", /\/segments\/\d+$/).length, 0);
    assert.equal(editor.state.selectedSegmentId, 101);
  });
});

test("save flow: an approval requested while a new segment saves applies to the created segment", { timeout: 5000 }, async () => {
  const created = segment({ id: 205, nativeSegmentId: 205, startSec: 0, endSec: 20 });
  const api = createFakeApi()
    .on("POST", "/videos/7/history/actions", historyReply)
    .on("PUT", "/videos/7/segments/review-state", { updatedCount: 1, items: [{ requestedNativeSegmentId: 205, nativeSegmentId: 205, itemId: null, updatedAt: null }] });
  const post = api.hold("POST", "/videos/7/segments");
  let server;
  const editor = createFakeEditor({ server: () => server.serve() });
  server = createdSegmentServer(editor, created);
  await withEditorGlobals(api, async () => {
    const creating = actionsFor(editor).createSegment();
    await post.arrived();
    editor.state.tagEditing = false;
    const reviewing = actionsFor(editor).saveSelectedReviewState("approved");
    assert.equal(editor.state.saveMessage, "Approval queued…");
    server.create();
    post.release({ id: 205 });
    await creating;
    editor.render();
    assert.equal((await reviewing).status, "fulfilled");

    const [request] = api.sent("PUT", "/videos/7/segments/review-state");
    assert.deepEqual(request.body.segments, [{ nativeSegmentId: 205, expectedUpdatedAt: "2026-01-01T00:00:00Z" }]);
    assert.notEqual(editor.state.saveMessage, "The queued review could not find its segment after refreshing.");
  });
});

function slotFor(segmentId, performerId, performerName) {
  return { segmentId, slotDefinitionId: "slot-1", label: null, sortOrder: 0, genderHints: [], performerId, performerName, allowSamePerformerInMultipleSlots: false };
}

test("save flow: a created draft shows the performer slots the server assigned before the reload", { timeout: 5000 }, async () => {
  const existing = segment({ id: -50, itemId: 50, nativeSegmentId: null, published: false, revision: 1 });
  const created = { ...existing, id: -55, itemId: 55, startSec: 0, endSec: 20 };
  let serverSegments = [existing];
  let serverSlots = [];
  let slotsSeenByReload = null;
  let revisionsSeenByReload = null;
  const api = createFakeApi()
    .on("POST", "/videos/7/drafts", () => {
      serverSegments = [created, existing];
      serverSlots = [slotFor(-55, 17, "Alpha")];
      return { draft: { itemId: 55, tagId: 1, startSec: 0, endSec: 20, reviewState: "approved", revision: 1 }, performerSlots: serverSlots, performerSlotRevision: "rev-a" };
    });
  const editor = createFakeEditor({
    segments: [existing],
    compatibilityMode: true,
    server: () => {
      slotsSeenByReload = editor.state.detail.performerSlots;
      revisionsSeenByReload = editor.state.detail.performerSlotRevisions;
      return { ...editor.state.detail, segments: serverSegments, performerSlots: serverSlots };
    },
  });
  await withEditorGlobals(api, async () => {
    await actionsFor(editor).createSegment();

    // The temporary segment carried the assignment from the create response while the reload was pending.
    assert.deepEqual(slotsSeenByReload, [slotFor(-1, 17, "Alpha")]);
    assert.equal(revisionsSeenByReload?.[-1], "rev-a");
    assert.deepEqual(editor.state.detail.performerSlots, [slotFor(-55, 17, "Alpha")]);
    assert.equal(editor.state.selectedSegmentId, -55);
  });
});

test("save flow: a draft tag change shows the remapped performer slots before the reload", { timeout: 5000 }, async () => {
  const draft = segment({ id: -55, itemId: 55, nativeSegmentId: null, published: false, revision: 3 });
  let serverSegments = [draft];
  let serverSlots = [];
  let slotsSeenByReload = null;
  const api = createFakeApi()
    .on("PUT", "/videos/7/drafts/55", (request) => {
      serverSegments = [{ ...draft, tagId: 9, tagName: "Retagged", revision: 4 }];
      serverSlots = [slotFor(-55, 23, "Beta")];
      return { draft: { ...draft, ...request.body, revision: 4 }, performerSlots: serverSlots, performerSlotRevision: "rev-b" };
    });
  const editor = createFakeEditor({
    segments: [draft],
    compatibilityMode: true,
    server: () => {
      slotsSeenByReload = editor.state.detail.performerSlots;
      return { ...editor.state.detail, segments: serverSegments, performerSlots: serverSlots };
    },
  });
  await withEditorGlobals(api, async () => {
    await actionsFor(editor).mutateSegment(draft, { startSec: 10, endSec: 20, tagId: 9 }, true, null, true);

    assert.deepEqual(slotsSeenByReload, [slotFor(-55, 23, "Beta")]);
    assert.deepEqual(editor.state.detail.performerSlots, [slotFor(-55, 23, "Beta")]);
    // Slot edits made before the reload save against the remapped revision, not the stale one.
    assert.equal(editor.state.detail.performerSlotRevisions?.[-55], "rev-b");
    assert.equal(editor.segments[0].tagId, 9);
  });
});

test("save flow: a Full-mode draft being created shows the approved state the server gives it", { timeout: 5000 }, async () => {
  const api = createFakeApi();
  const post = api.hold("POST", "/videos/7/drafts");
  const editor = createFakeEditor({ compatibilityMode: true });
  await withEditorGlobals(api, async () => {
    const creating = actionsFor(editor).createSegment();
    await post.arrived();
    assert.equal(editor.displayedSegments.find((item) => item.id < 0).reviewState, "approved");
    post.fail(500, { error: "stop" });
    await creating;
  });
});

test("editor reloads replaced by a newer reload resolve with the newer result instead of failing", { timeout: 5000 }, async () => {
  let requestCounter = 0;
  let currentVideo = 7;
  const gates = [];
  const applied = [];
  const reload = ui.createEditorReloader({
    beginRequest: () => ({ requestId: ++requestCounter, videoId: currentVideo }),
    fetchDetail: (request) => new Promise((resolve, reject) => gates.push({ request, resolve, reject })),
    isCurrent: (request) => request.requestId === requestCounter && request.videoId === currentVideo,
    isSameVideo: (request) => request.videoId === currentVideo,
  });
  const callbacks = { onLoaded: (loaded) => applied.push(loaded), onError: (error) => applied.push(error.message) };

  const first = reload(callbacks);
  const second = reload(callbacks);
  gates[0].resolve({ version: 1 });
  gates[1].resolve({ version: 2 });
  assert.deepEqual(await first, { version: 2 });
  assert.deepEqual(await second, { version: 2 });
  // Only the newest reload applies its data.
  assert.deepEqual(applied, [{ version: 2 }]);

  const failing = reload(callbacks);
  gates[2].reject(new Error("offline"));
  assert.equal(await failing, null);
  assert.deepEqual(applied.at(-1), "offline");

  const stale = reload(callbacks);
  currentVideo = 8;
  requestCounter += 1;
  gates[3].resolve({ version: 3 });
  assert.equal(await stale, null);
});

test("save flow: a shot edit requested during a segment save waits and records history against the saved revision", { timeout: 5000 }, async () => {
  const api = createFakeApi()
    .on("POST", "/videos/7/history/actions", (request) => ({ ...historyReply, revision: request.body.expectedRevision + 1 }))
    .on("POST", "/videos/7/shot-boundaries/split", [{ timeSec: 0 }, { timeSec: 30 }]);
  const put = api.hold("PUT", "/videos/7/segments/101");
  const editor = createFakeEditor();
  editor.state.detail = { ...editor.state.detail, shotBoundaries: [{ timeSec: 0 }] };
  await withEditorGlobals(api, async () => {
    const actions = actionsFor(editor);
    const saving = actions.mutateSegment(editor.segments[0], { startSec: 12, endSec: 20, tagId: 1 }, true, null, true);
    await put.arrived();
    const splitting = historyActionsFor(editor, actions).mutateShotBoundary("split", true, 30);
    assert.equal(editor.state.saveMessage, "Shot boundary queued…");
    assert.equal(api.sent("POST", "/videos/7/shot-boundaries/split").length, 0);

    put.release({ ...segment(), startSec: 12 });
    await saving;
    editor.render();
    assert.deepEqual(await splitting, [{ timeSec: 0 }, { timeSec: 30 }]);

    const history = api.sent("POST", "/videos/7/history/actions");
    assert.deepEqual(history.map((request) => [request.body.kind, request.body.expectedRevision]), [["segment.update", 0], ["shots.update", 1]]);
    assert.deepEqual(history[1].body.beforeState.boundaries, [{ timeSec: 0 }]);
    assert.deepEqual(editor.state.detail.shotBoundaries, [{ timeSec: 0 }, { timeSec: 30 }]);
    assert.equal(editor.state.saveMessage, "Shot boundary added.");
  });
});

test("save flow: work outside segment saves waits for the lock instead of racing a save", { timeout: 5000 }, async () => {
  const api = createFakeApi();
  const editor = createFakeEditor();
  const errors = {};
  const actions = actionsFor(editor, {
    autoAssignCandidates: [segment()],
    materializePreview: { createCount: 1, linkCount: 0, fingerprint: "f1" },
    incorrectExamples: [],
    setAutoAssignError: (message) => { errors.autoAssign = message; },
    setMaterializeError: (message) => { errors.materialize = message; },
    setAutoAssigning: () => {},
    setMaterializing: () => {},
    setRemovingExampleId: () => {},
  });
  editor.saveQueue.acquire({ kind: "timing", lockId: 101 });
  await withEditorGlobals(api, async () => {
    await actions.autoAssignPerformers();
    await actions.materializeDerivedSegments();
    await actions.removeIncorrectExample({ id: 3, itemId: 55, revision: 1, representationRevision: 1 });

    assert.equal(api.requests.length, 0);
    assert.equal(errors.autoAssign, "Wait for the current save to finish before assigning performers.");
    assert.equal(errors.materialize, "Wait for the current save to finish before materializing derived segments.");
    assert.equal(editor.state.saveMessage, "Wait for the current save to finish before removing the incorrect example.");
  });
});

test("save flow: auto-assign holds the save lock until its reload finishes", { timeout: 5000 }, async () => {
  const api = createFakeApi();
  const post = api.hold("POST", "/videos/7/segments/auto-assign-performer-slots");
  const editor = createFakeEditor();
  const actions = actionsFor(editor, {
    autoAssignCandidates: [segment()],
    setAutoAssignError: () => {},
    setAutoAssigning: () => {},
    setAutoAssignOpen: () => {},
  });
  await withEditorGlobals(api, async () => {
    const assigning = actions.autoAssignPerformers();
    await post.arrived();
    assert.equal(editor.savingSegmentId, -1);
    post.release({ assignedSegmentCount: 1, assignedSlotCount: 2 });
    await assigning;
    assert.equal(editor.savingSegmentId, null);
    assert.equal(editor.state.saveMessage, "1 segment received 2 performer-slot assignments.");
  });
});

test("save flow: deleting rejected segments hides them until the deletion is confirmed", { timeout: 5000 }, async () => {
  const kept = segment({ id: 102, nativeSegmentId: 102, startSec: 40, endSec: 50 });
  const rejected = segment({ reviewState: "rejected" });
  let serverSegments = [rejected, kept];
  const api = createFakeApi();
  const execute = api.hold("POST", "/videos/7/rejected/deletion/execute");
  const editor = createFakeEditor({ segments: [rejected, kept], server: () => ({ ...editor.state.detail, segments: serverSegments }) });
  const preview = { fingerprint: "fp", deletedSegmentCount: 1, deferredRejectedSegmentCount: 0 };
  await withEditorGlobals(api, async () => {
    const actions = actionsFor(editor, { incorrectExamples: [], setRejectedDeletionPreview: () => {} });
    const deleting = actions.deleteRejectedSegments(preview);
    await execute.arrived();
    assert.deepEqual(editor.displayedSegments.map((item) => item.id), [102]);
    assert.deepEqual(editor.segments.map((item) => item.id), [101, 102]);
    assert.equal(editor.state.selectedSegmentId, 102);

    serverSegments = [kept];
    execute.release({ deletedSegmentCount: 1 });
    await deleting;
    editor.render();
    assert.deepEqual(editor.displayedSegments.map((item) => item.id), [102]);
    assert.deepEqual(editor.state.pendingChanges, []);
    assert.equal(editor.state.saveMessage, "1 segment permanently deleted.");
  });
});

// The reported bug: rejecting a segment late in a video and deleting it sent the selection
// to the first unreviewed segment in the whole video, in another swimlane.
test("save flow: deleting the rejected selection stays in its swimlane near the deleted time", { timeout: 5000 }, async () => {
  const earlyOtherLane = segment({ id: 201, nativeSegmentId: 201, tagId: 2, tagName: "Face", startSec: 2, endSec: 8 });
  const neighbour = segment({ id: 202, nativeSegmentId: 202, tagId: 3, tagName: "Cumshot", startSec: 2000, endSec: 2010 });
  const deleted = segment({ id: 203, nativeSegmentId: 203, tagId: 3, tagName: "Cumshot", startSec: 2100, endSec: 2110, reviewState: "rejected" });
  let serverSegments = [earlyOtherLane, neighbour, deleted];
  const api = createFakeApi().on("POST", "/videos/7/rejected/deletion/execute", { deletedSegmentCount: 1 });
  const editor = createFakeEditor({
    segments: [earlyOtherLane, neighbour, deleted],
    server: () => ({ ...editor.state.detail, segments: serverSegments }),
  });
  editor.select([203]);
  await withEditorGlobals(api, async () => {
    serverSegments = [earlyOtherLane, neighbour];
    await actionsFor(editor, { incorrectExamples: [], setRejectedDeletionPreview: () => {} })
      .deleteRejectedSegments({ fingerprint: "fp", deletedSegmentCount: 1, deferredRejectedSegmentCount: 0 });
    assert.equal(editor.state.selectedSegmentId, 202);
    assert.deepEqual(editor.state.selectedSegmentIds, [202]);
  });
});

test("save flow: deleting rejected segments leaves an untouched selection alone", { timeout: 5000 }, async () => {
  const kept = segment({ id: 102, nativeSegmentId: 102, startSec: 40, endSec: 50 });
  const rejected = segment({ reviewState: "rejected" });
  let serverSegments = [rejected, kept];
  const api = createFakeApi().on("POST", "/videos/7/rejected/deletion/execute", { deletedSegmentCount: 1 });
  const editor = createFakeEditor({
    segments: [rejected, kept],
    server: () => ({ ...editor.state.detail, segments: serverSegments }),
  });
  editor.select([102]);
  await withEditorGlobals(api, async () => {
    serverSegments = [kept];
    await actionsFor(editor, { incorrectExamples: [], setRejectedDeletionPreview: () => {} })
      .deleteRejectedSegments({ fingerprint: "fp", deletedSegmentCount: 1, deferredRejectedSegmentCount: 0 });
    assert.equal(editor.state.selectedSegmentId, 102);
    assert.deepEqual(editor.state.selectedSegmentIds, [102]);
  });
});

test("save flow: moving to the bin prefers unreviewed work over a nearer reviewed segment", { timeout: 5000 }, async () => {
  const unreviewedBefore = segment({ id: 401, nativeSegmentId: 401, startSec: 2000, endSec: 2010 });
  const moved = segment({ id: 402, nativeSegmentId: 402, startSec: 2100, endSec: 2110 });
  const reviewedAfter = segment({ id: 403, nativeSegmentId: 403, startSec: 2120, endSec: 2130, reviewState: "approved" });
  const api = createFakeApi()
    .on("POST", "/videos/7/segments/move-to-bin", { items: [{ segmentId: 402, itemId: 9, revision: 2 }] })
    .on("POST", "/videos/7/history/actions", historyReply);
  const editor = createFakeEditor({ segments: [unreviewedBefore, moved, reviewedAfter] });
  editor.select([402]);
  await withEditorGlobals(api, async () => {
    await actionsFor(editor, { canMoveSelectionToBin: true }).moveToBin();
    // Nearest in time is the approved segment 10s later; the rule steps back to the
    // unreviewed one instead, because unprocessed work comes first.
    assert.equal(editor.state.selectedSegmentId, 401);
  });
});

test("save flow: moving the last unreviewed segment to the bin keeps a reviewed neighbour", { timeout: 5000 }, async () => {
  const reviewed = segment({ id: 301, nativeSegmentId: 301, startSec: 2200, endSec: 2210, reviewState: "approved" });
  const moved = segment({ id: 302, nativeSegmentId: 302, startSec: 2100, endSec: 2110 });
  const api = createFakeApi()
    .on("POST", "/videos/7/segments/move-to-bin", { items: [{ segmentId: 302, itemId: 9, revision: 2 }] })
    .on("POST", "/videos/7/history/actions", historyReply);
  const editor = createFakeEditor({ segments: [reviewed, moved] });
  editor.select([302]);
  await withEditorGlobals(api, async () => {
    await actionsFor(editor, { canMoveSelectionToBin: true }).moveToBin();
    assert.equal(editor.state.selectedSegmentId, 301);
  });
});

test("save flow: a failed rejected-segment deletion shows the segments again", { timeout: 5000 }, async () => {
  const kept = segment({ id: 102, nativeSegmentId: 102, startSec: 40, endSec: 50 });
  const rejected = segment({ reviewState: "rejected" });
  const api = createFakeApi().on("POST", "/videos/7/rejected/deletion/execute", reply(409, { error: "Deletion changed." }));
  const editor = createFakeEditor({ segments: [rejected, kept] });
  const preview = { fingerprint: "fp", deletedSegmentCount: 1, deferredRejectedSegmentCount: 0 };
  await withEditorGlobals(api, async () => {
    await actionsFor(editor, { incorrectExamples: [], setRejectedDeletionPreview: () => {} }).deleteRejectedSegments(preview);

    assert.deepEqual(editor.displayedSegments.map((item) => item.id), [101, 102]);
    assert.equal(editor.state.selectedSegmentId, 101);
    assert.equal(editor.state.saveMessage, "Deletion changed.");
    assert.equal(editor.savingSegmentId, null);
  });
});

test("save flow: a failed rejected-segment deletion leaves an untouched selection alone", { timeout: 5000 }, async () => {
  const kept = segment({ id: 102, nativeSegmentId: 102, startSec: 40, endSec: 50 });
  const rejected = segment({ reviewState: "rejected" });
  const api = createFakeApi().on("POST", "/videos/7/rejected/deletion/execute", reply(409, { error: "Deletion changed." }));
  const editor = createFakeEditor({ segments: [rejected, kept] });
  editor.select([102]);
  await withEditorGlobals(api, async () => {
    await actionsFor(editor, { incorrectExamples: [], setRejectedDeletionPreview: () => {} })
      .deleteRejectedSegments({ fingerprint: "fp", deletedSegmentCount: 1, deferredRejectedSegmentCount: 0 });
    // The failure restores only a selection the deletion had moved.
    assert.equal(editor.state.selectedSegmentId, 102);
    assert.deepEqual(editor.state.selectedSegmentIds, [102]);
    assert.equal(editor.state.saveMessage, "Deletion changed.");
  });
});

test("save flow: a bulk tag change is shown until the reload confirms it and records history", { timeout: 5000 }, async () => {
  const first = segment();
  const second = segment({ id: 102, nativeSegmentId: 102, startSec: 40, endSec: 50 });
  let serverSegments = [first, second];
  const api = createFakeApi().on("POST", "/videos/7/history/actions", historyReply);
  const put = api.hold("PUT", "/videos/7/segments/tag");
  const editor = createFakeEditor({ segments: [first, second], server: () => ({ ...editor.state.detail, segments: serverSegments }) });
  editor.select([101, 102], 101);
  await withEditorGlobals(api, async () => {
    const saving = actionsFor(editor).saveTag(9, "Bulk tag");
    const request = await put.arrived();
    assert.deepEqual(request.body.segments.map((item) => item.nativeSegmentId), [101, 102]);
    assert.deepEqual(editor.displayedSegments.map((item) => item.tagId), [9, 9]);
    assert.deepEqual(editor.segments.map((item) => item.tagId), [1, 1]);

    serverSegments = serverSegments.map((item) => ({ ...item, tagId: 9, tagName: "Bulk tag" }));
    put.release(undefined);
    await saving;
    editor.render();
    assert.deepEqual(editor.displayedSegments.map((item) => item.tagId), [9, 9]);
    const [history] = api.sent("POST", "/videos/7/history/actions");
    assert.equal(history.body.kind, "segments.tag");
    assert.equal(history.body.receiptId, request.body.historyReceiptId);
    assert.deepEqual(editor.state.selectedSegmentIds, [101, 102]);
    assert.equal(editor.state.saveMessage, "2 selected segments retagged.");
  });
});

test("save flow: a failed bulk tag change leaves newer reloaded values in place", { timeout: 5000 }, async () => {
  const first = segment();
  const second = segment({ id: 102, nativeSegmentId: 102, startSec: 40, endSec: 50 });
  const api = createFakeApi();
  const put = api.hold("PUT", "/videos/7/segments/tag");
  const editor = createFakeEditor({ segments: [first, second] });
  editor.select([101, 102], 101);
  await withEditorGlobals(api, async () => {
    const saving = actionsFor(editor).saveTag(9, "Bulk tag");
    await put.arrived();
    editor.context().onDetailChange((current) => ({ ...current, segments: current.segments.map((item) => ({ ...item, startSec: item.startSec + 1 })) }), 7);
    put.fail(500, { error: "Retag failed." });
    await saving;

    assert.deepEqual(editor.displayedSegments.map((item) => [item.tagId, item.startSec]), [[1, 11], [1, 41]]);
    assert.equal(editor.state.saveMessage, "Retag failed.");
  });
});

function lineageEditor(extraSegments = []) {
  const owned = segment({ id: -55, itemId: 55, nativeSegmentId: null, published: false, revision: 3 });
  const editor = createFakeEditor({ segments: [owned, ...extraSegments], compatibilityMode: true });
  return { owned, editor, extra: { lineage: { data: { children: [{ itemId: 56 }] } } } };
}

test("save flow: a lineage tag change holds the save lock through its confirmation", { timeout: 5000 }, async () => {
  const { editor, extra } = lineageEditor();
  let lockedDuringConfirm = null;
  const api = createFakeApi()
    .on("POST", "/items/55/tag-change/preview", { deletedItemIds: [56], removedEdgeIds: [7], componentFingerprint: "c1" })
    .on("POST", "/items/55/tag-change/execute", { ok: true });
  await withEditorGlobals(api, async () => {
    globalThis.window.confirm = () => {
      lockedDuringConfirm = editor.savingSegmentId;
      return true;
    };
    await actionsFor(editor, extra).saveTag(9, "Lineage tag");

    // The confirmation blocks the page, so keeping the lock lets nothing else take it in between.
    assert.equal(lockedDuringConfirm, -55);
    const [execute] = api.sent("POST", "/items/55/tag-change/execute");
    assert.equal(execute.body.expectedRevision, 3);
    assert.equal(execute.body.componentFingerprint, "c1");
    assert.equal(execute.body.tagId, 9);
    assert.equal(editor.state.saveMessage, "Tag changed and lineage reconciled.");
    assert.equal(editor.savingSegmentId, null);
  });
});

test("save flow: a lineage conflict discards the pending tag and loads the latest segments", { timeout: 5000 }, async () => {
  const { editor, extra } = lineageEditor();
  const api = createFakeApi()
    .on("POST", "/items/55/tag-change/preview", { deletedItemIds: [], removedEdgeIds: [7], componentFingerprint: "c1" })
    .on("POST", "/items/55/tag-change/execute", reply(409, { error: "Lineage changed." }));
  const reloads = [];
  await withEditorGlobals(api, async () => {
    globalThis.window.confirm = () => true;
    await actionsFor(editor, { ...extra, onConflict: async () => { reloads.push("conflict"); return editor.state.detail; } }).saveTag(9, "Lineage tag");

    assert.deepEqual(reloads, ["conflict"]);
    assert.deepEqual(editor.state.pendingChanges, []);
    assert.equal(editor.displayedSegments[0].tagId, 1);
    assert.equal(editor.state.saveMessage, "Lineage changed — loading the latest segments…");
    assert.equal(editor.savingSegmentId, null);
  });
});

test("save flow: cancelling a destructive lineage change sends nothing and leaves the tag", { timeout: 5000 }, async () => {
  const { editor, extra } = lineageEditor();
  const api = createFakeApi()
    .on("POST", "/items/55/tag-change/preview", { deletedItemIds: [56], removedEdgeIds: [], componentFingerprint: "c1" });
  await withEditorGlobals(api, async () => {
    globalThis.window.confirm = () => false;
    await actionsFor(editor, extra).saveTag(9, "Lineage tag");

    assert.equal(api.sent("POST", "/items/55/tag-change/execute").length, 0);
    assert.deepEqual(editor.state.pendingChanges, []);
    assert.equal(editor.state.saveMessage, "Tag change canceled.");
    assert.equal(editor.savingSegmentId, null);
  });
});

test("save flow: a merge shows the merged span until confirmed and a failure restores both segments", { timeout: 5000 }, async () => {
  const first = segment({ startSec: 10, endSec: 14 });
  const second = segment({ id: 102, nativeSegmentId: 102, startSec: 20, endSec: 26 });
  const api = createFakeApi();
  const post = api.hold("POST", "/videos/7/segments/merge-selection");
  const editor = createFakeEditor({ segments: [first, second] });
  editor.select([101, 102], 101);
  const lane = { key: "tag:1", tagId: 1, markers: [{ segment: first }, { segment: second }] };
  await withEditorGlobals(api, async () => {
    const merging = actionsFor(editor, { selectedGroups: [{ key: "group:1", lanes: [lane] }] }).mergeSelectedSwimlane(true);
    await post.arrived();
    assert.deepEqual(editor.displayedSegments.map((item) => [item.id, item.startSec, item.endSec]), [[101, 10, 26]]);
    assert.deepEqual(editor.segments.map((item) => item.id), [101, 102]);
    assert.deepEqual(editor.state.selectedSegmentIds, [101]);

    post.fail(500, { error: "Merge failed." });
    await merging;
    assert.deepEqual(editor.displayedSegments.map((item) => [item.id, item.startSec, item.endSec]), [[101, 10, 14], [102, 20, 26]]);
    assert.deepEqual(editor.state.selectedSegmentIds, [101, 102]);
    assert.equal(editor.state.saveMessage, "Merge failed.");
    assert.equal(editor.savingSegmentId, null);
  });
});

test("save flow: a history restore runs alone and refuses new saves until it finishes", { timeout: 5000 }, async () => {
  const api = createFakeApi().on("PUT", "/videos/7/segments/review-state", { updatedCount: 1, items: [] });
  const restore = api.hold("POST", "/videos/7/history/native-state");
  const editor = createFakeEditor();
  const history = {
    revision: 2,
    cursorSequence: 2,
    baselineSequence: 0,
    actions: [{ sequence: 2, kind: "segment.update", beforeState: { type: "segment" }, afterState: { type: "segment" } }],
  };
  editor.state.history = history;
  editor.refs.historyRef.current = history;
  await withEditorGlobals(api, async () => {
    const actions = actionsFor(editor);
    const restoring = historyActionsFor(editor, actions).restoreHistoryTarget(1);
    const request = await restore.arrived();
    assert.equal(request.body.expectedHistoryRevision, 2);
    assert.equal(editor.savingSegmentId, -1);

    // Neither a queued review nor a shot edit can be added behind a running restore.
    assert.equal(await actionsFor(editor).saveSelectedReviewState("approved"), null);
    assert.equal(editor.state.saveMessage, "Wait for the history restore to finish.");
    assert.equal(editor.saveQueue.getSnapshot().queued.length, 0);

    restore.release({ history: { ...history, cursorSequence: 1 } });
    await restoring;
    assert.equal(editor.savingSegmentId, null);
    assert.equal(editor.state.saveMessage, "History restored.");
    assert.equal(api.sent("PUT", "/videos/7/segments/review-state").length, 0);
  });
});

test("save flow: a history restore is refused while a held tag waits for its tag field", { timeout: 5000 }, async () => {
  const created = segment({ id: 205, nativeSegmentId: 205, startSec: 0, endSec: 20 });
  const api = createFakeApi().on("POST", "/videos/7/history/actions", historyReply);
  const post = api.hold("POST", "/videos/7/segments");
  let server;
  const editor = createFakeEditor({ server: () => server.serve() });
  server = createdSegmentServer(editor, created);
  const history = {
    revision: 2,
    cursorSequence: 2,
    baselineSequence: 0,
    actions: [{ sequence: 2, kind: "segment.update", beforeState: { type: "segment" }, afterState: { type: "segment" } }],
  };
  await withEditorGlobals(api, async () => {
    const creating = actionsFor(editor).createSegment();
    await post.arrived();
    await actionsFor(editor).saveTag(9, "Held tag");
    editor.state.tagEditing = true;
    server.create();
    post.release({ id: 205 });
    await creating;
    editor.render();
    editor.state.history = history;
    editor.refs.historyRef.current = history;

    const actions = actionsFor(editor);
    await historyActionsFor(editor, actions).restoreHistoryTarget(1);
    assert.equal(editor.state.saveMessage, "Finish the pending saves before restoring history.");
    assert.equal(api.sent("POST", "/videos/7/history/native-state").length, 0);
    // The held choice is still waiting and still shown.
    assert.equal(editor.displayedSegments.find((item) => item.id === 205).tagId, 9);
    assert.equal(editor.saveQueue.getSnapshot().queued.map((task) => task.kind).join(), "held-tag");
  });
});

test("save flow: a tag picked from a render that still shows the temporary segment is saved to the created segment", { timeout: 5000 }, async () => {
  const created = segment({ id: 205, nativeSegmentId: 205, startSec: 0, endSec: 20 });
  const api = createFakeApi()
    .on("POST", "/videos/7/history/actions", historyReply)
    .on("PUT", "/videos/7/segments/205", (request) => ({ ...created, ...request.body }));
  const post = api.hold("POST", "/videos/7/segments");
  let server;
  const editor = createFakeEditor({ server: () => server.serve() });
  server = createdSegmentServer(editor, created);
  await withEditorGlobals(api, async () => {
    const creating = actionsFor(editor).createSegment();
    await post.arrived();
    // Actions from the render that still shows the temporary segment.
    const staleActions = actionsFor(editor);
    server.create();
    post.release({ id: 205 });
    await creating;
    editor.state.tagEditing = false;

    await staleActions.saveTag(9, "Late tag");
    editor.render();
    await editor.saveQueue.whenIdle();
    assert.equal(api.sent("PUT", "/videos/7/segments/205")[0]?.body.tagId, 9);
  });
});

test("editor reloads never resolve with a reload for another video", { timeout: 5000 }, async () => {
  let requestCounter = 0;
  let currentVideo = 7;
  const gates = [];
  const reload = ui.createEditorReloader({
    beginRequest: () => ({ requestId: ++requestCounter, videoId: currentVideo }),
    fetchDetail: (request) => new Promise((resolve) => gates.push({ request, resolve })),
    isCurrent: (request) => request.requestId === requestCounter && request.videoId === currentVideo,
    isSameVideo: (request) => request.videoId === currentVideo,
  });
  const callbacks = { onLoaded: () => {}, onError: () => {} };
  const onA = reload(callbacks);
  currentVideo = 8;
  const onB = reload(callbacks);
  gates[1].resolve({ video: 8 });
  assert.deepEqual(await onB, { video: 8 });
  // The editor went back to the first video before its reload finished.
  currentVideo = 7;
  gates[0].resolve({ video: 7 });
  assert.equal(await onA, null);
});

test("save flow: re-picking a held tag keeps the earlier choice when the new one is refused", { timeout: 5000 }, async () => {
  const api = createFakeApi();
  const post = api.hold("POST", "/videos/7/segments");
  const editor = createFakeEditor();
  await withEditorGlobals(api, async () => {
    const creating = actionsFor(editor).createSegment();
    await post.arrived();
    await actionsFor(editor).saveTag(9, "First choice");
    // Nothing new can be queued (as during a history restore), so the second choice is refused.
    const refusing = actionsFor(editor, { enqueueSave: () => null });
    await refusing.saveTag(12, "Second choice");

    assert.equal(editor.state.saveMessage, "Wait for the history restore to finish.");
    assert.equal(editor.displayedSegments.find((item) => item.id === -1).tagId, 9);
    assert.equal(editor.saveQueue.getSnapshot().queued.map((task) => task.kind).join(), "held-tag");
    post.fail(500, { error: "stop" });
    await creating;
  });
});

test("save flow: a held tag whose segment disappeared says it was not saved", { timeout: 5000 }, async () => {
  const created = segment({ id: 205, nativeSegmentId: 205, startSec: 0, endSec: 20 });
  const api = createFakeApi().on("POST", "/videos/7/history/actions", historyReply);
  const post = api.hold("POST", "/videos/7/segments");
  let server;
  const editor = createFakeEditor({ server: () => server.serve() });
  server = createdSegmentServer(editor, created);
  await withEditorGlobals(api, async () => {
    const creating = actionsFor(editor).createSegment();
    await post.arrived();
    await actionsFor(editor).saveTag(9, "Held tag");
    server.create();
    post.release({ id: 205 });
    await creating;
    // The created segment was removed (for example undone elsewhere) before the held tag could save.
    editor.context().onDetailChange((current) => ({ ...current, segments: current.segments.filter((item) => item.id !== 205) }), 7);
    editor.state.tagEditing = false;
    editor.render();
    await editor.saveQueue.whenIdle();

    assert.equal(editor.state.saveMessage, "The new segment was not retagged to Held tag. Choose its tag again.");
    assert.equal(api.sent("PUT", /\/segments\/\d+$/).length, 0);
  });
});

test("save flow: a history restore replays the history current when it starts", { timeout: 5000 }, async () => {
  const api = createFakeApi();
  const restore = api.hold("POST", "/videos/7/history/native-state");
  const editor = createFakeEditor();
  const older = {
    revision: 2,
    cursorSequence: 2,
    baselineSequence: 0,
    actions: [{ sequence: 2, kind: "segment.update", beforeState: { type: "segment" }, afterState: { type: "segment" } }],
  };
  editor.state.history = older;
  editor.refs.historyRef.current = older;
  await withEditorGlobals(api, async () => {
    const historyActions = historyActionsFor(editor, actionsFor(editor));
    // A save recorded one more action after the dialog rendered.
    editor.refs.historyRef.current = {
      ...older,
      revision: 3,
      cursorSequence: 3,
      actions: [...older.actions, { sequence: 3, kind: "segment.update", beforeState: { type: "segment" }, afterState: { type: "segment" } }],
    };
    const restoring = historyActions.restoreHistoryTarget(1);
    const first = await restore.arrived();
    assert.equal(first.body.actionSequence, 3);
    restore.release({ history: { ...editor.refs.historyRef.current, cursorSequence: 2 } });
    const second = await restore.arrived();
    assert.equal(second.body.actionSequence, 2);
    restore.release({ history: { ...editor.refs.historyRef.current, cursorSequence: 1 } });
    await restoring;
  });
});

function countingServer(editor) {
  const server = { reloads: 0 };
  server.serve = () => {
    server.reloads += 1;
    return editor.state.detail;
  };
  return server;
}

test("save flow: a timing save of another segment while one saves is shown at once and sent after it", { timeout: 5000 }, async () => {
  const first = segment();
  const second = segment({ id: 102, nativeSegmentId: 102, startSec: 40, endSec: 50 });
  const api = createFakeApi()
    .on("PUT", "/videos/7/segments/102", (request) => ({ ...second, ...request.body, updatedAt: "2026-01-03T00:00:00Z" }))
    .on("POST", "/videos/7/history/actions", historyReply);
  const firstPut = api.hold("PUT", "/videos/7/segments/101");
  const editor = createFakeEditor({ segments: [first, second] });
  await withEditorGlobals(api, async () => {
    const saving = actionsFor(editor).mutateSegment(first, { startSec: 15, endSec: 20, tagId: 1 }, true, null, true);
    await firstPut.arrived();
    editor.select([102]);
    editor.render();

    const queued = actionsFor(editor).mutateSegment(second, { startSec: 45, endSec: 50, tagId: 1 }, true, null, true);
    // Shown at once, and not refused, while the other segment is still saving.
    assert.equal(editor.displayedSegments.find((item) => item.id === 102).startSec, 45);
    assert.equal(api.sent("PUT", "/videos/7/segments/102").length, 0);
    assert.deepEqual(editor.saveQueue.getSnapshot().queued.map((task) => task.kind), ["segment"]);

    firstPut.release({ ...first, startSec: 15, updatedAt: "2026-01-02T00:00:00Z" });
    await saving;
    editor.render();
    const saved = await queued;

    assert.equal(saved.startSec, 45);
    assert.deepEqual(api.sent("PUT", "/videos/7/segments/102")[0].body, {
      startSec: 45,
      endSec: 50,
      tagId: 1,
      expectedUpdatedAt: "2026-01-01T00:00:00Z",
      historyReceiptId: api.sent("PUT", "/videos/7/segments/102")[0].body.historyReceiptId,
    });
    assert.equal(editor.segments.find((item) => item.id === 102).startSec, 45);
  });
});

test("save flow: a timing save queued behind a tag change keeps the new tag", { timeout: 5000 }, async () => {
  let serverSegment = segment();
  const api = createFakeApi()
    .on("POST", "/videos/7/history/actions", historyReply);
  const put = api.hold("PUT", "/videos/7/segments/101");
  const editor = createFakeEditor({ server: () => ({ ...editor.state.detail, segments: [serverSegment] }) });
  await withEditorGlobals(api, async () => {
    const retagging = actionsFor(editor).mutateSegment(editor.segments[0], { startSec: 10, endSec: 20, tagId: 9 }, true, null, true, { tagId: 9 });
    await put.arrived();
    editor.render();
    // The w shortcut, as the reviewer presses it while the tag change is still saving.
    const timing = actionsFor(editor).applyShortcutTiming(12, 20);
    assert.equal(editor.displayedSegments[0].tagId, 9);
    assert.equal(editor.displayedSegments[0].startSec, 12);

    serverSegment = segment({ tagId: 9, updatedAt: "2026-01-02T00:00:00Z" });
    put.release(serverSegment);
    await retagging;
    editor.render();
    const second = await put.arrived();
    assert.equal(second.body.tagId, 9);
    assert.equal(second.body.startSec, 12);
    assert.equal(second.body.expectedUpdatedAt, "2026-01-02T00:00:00Z");
    serverSegment = segment({ tagId: 9, startSec: 12, updatedAt: "2026-01-03T00:00:00Z" });
    put.release(serverSegment);
    await timing;
  });
});

test("save flow: a queued approval shows at once while another segment saves", { timeout: 5000 }, async () => {
  const first = segment();
  const second = segment({ id: 102, nativeSegmentId: 102, startSec: 40, endSec: 50 });
  const api = createFakeApi()
    .on("PUT", "/videos/7/segments/review-state", { updatedCount: 1, items: [{ requestedNativeSegmentId: 102, nativeSegmentId: 102, itemId: null, updatedAt: "2026-01-02T00:00:00Z" }] })
    .on("POST", "/videos/7/history/actions", historyReply);
  const put = api.hold("PUT", "/videos/7/segments/101");
  const editor = createFakeEditor({ segments: [first, second] });
  await withEditorGlobals(api, async () => {
    const saving = actionsFor(editor).mutateSegment(first, { startSec: 15, endSec: 20, tagId: 1 }, true, null, true);
    await put.arrived();
    editor.select([102]);
    editor.render();

    const reviewing = actionsFor(editor).saveSelectedReviewState("approved");
    assert.equal(editor.displayedSegments.find((item) => item.id === 102).reviewState, "approved");
    assert.equal(api.sent("PUT", "/videos/7/segments/review-state").length, 0);

    put.release({ ...first, startSec: 15, updatedAt: "2026-01-02T00:00:00Z" });
    await saving;
    editor.render();
    await reviewing;
    assert.equal(editor.segments.find((item) => item.id === 102).reviewState, "approved");
    assert.deepEqual(editor.state.pendingChanges, []);
  });
});

test("save flow: a cancelled queued approval stops showing", { timeout: 5000 }, async () => {
  const api = createFakeApi();
  const editor = createFakeEditor();
  const release = editor.saveQueue.acquire({ kind: "segment", lockId: 101 });
  await withEditorGlobals(api, async () => {
    const reviewing = actionsFor(editor).saveSelectedReviewState("approved");
    assert.equal(editor.displayedSegments[0].reviewState, "approved");

    editor.saveQueue.cancel((task) => task.kind === "review");
    assert.equal((await reviewing).status, "cancelled");
    assert.equal(editor.displayedSegments[0].reviewState, "unreviewed");
    release();
  });
});

function fullDraft(overrides = {}) {
  return segment({ id: -55, itemId: 55, nativeSegmentId: null, published: false, revision: 3, key: "item:55", ...overrides });
}

test("save flow: a Full-mode split shows both halves at once and applies the server's description without reloading", { timeout: 5000 }, async () => {
  const draft = fullDraft();
  const api = createFakeApi();
  const split = api.hold("POST", "/videos/7/drafts/55/split");
  const editor = createFakeEditor({ segments: [draft], compatibilityMode: true, server: () => server.serve() });
  const server = countingServer(editor);
  await withEditorGlobals(api, async () => {
    const splitting = actionsFor(editor, { currentTime: 15 }).splitSegment();
    const request = await split.arrived();
    assert.equal(request.body.expectedRevision, 3);
    assert.deepEqual(editor.displayedSegments.map((item) => [item.startSec, item.endSec]), [[10, 15], [15, 20]]);

    split.release({
      draft: { itemId: 55, revision: 4 },
      createdDraft: { itemId: 56 },
      editorDelta: {
        upsertedSegments: [
          fullDraft({ endSec: 15, revision: 4 }),
          fullDraft({ id: -56, itemId: 56, key: "item:56", startSec: 15, revision: 0 }),
        ],
        removedSegmentIds: [],
        identityChanges: [],
        approvedSetVersion: "after-split",
        performerSlots: [{ segmentId: -56, slotDefinitionId: "slot", performerId: 3 }],
        performerSlotRevisions: { "-56": "copied" },
      },
    });
    await splitting;

    assert.equal(server.reloads, 0);
    assert.deepEqual(editor.segments.map((item) => [item.id, item.startSec, item.endSec]), [[-55, 10, 15], [-56, 15, 20]]);
    assert.deepEqual(editor.state.pendingChanges, []);
    assert.deepEqual(editor.state.detail.performerSlots, [{ segmentId: -56, slotDefinitionId: "slot", performerId: 3 }]);
    assert.equal(editor.state.detail.approvedSetVersion, "after-split");
    assert.equal(editor.state.selectedSegmentId, -55);
  });
});

test("save flow: a split the server did not describe still reloads the projection", { timeout: 5000 }, async () => {
  const api = createFakeApi().on("POST", "/videos/7/drafts/55/split", { draft: { itemId: 55 }, createdDraft: { itemId: 56 } });
  const editor = createFakeEditor({ segments: [fullDraft()], compatibilityMode: true, server: () => server.serve() });
  const server = countingServer(editor);
  await withEditorGlobals(api, async () => {
    await actionsFor(editor, { currentTime: 15 }).splitSegment();

    assert.equal(server.reloads, 1);
  });
});

test("save flow: a Full-mode tag change applies the server's description and slots without reloading", { timeout: 5000 }, async () => {
  const draft = fullDraft();
  const retagged = fullDraft({ tagId: 9, tagName: "Retagged", revision: 4 });
  const api = createFakeApi()
    .on("PUT", "/videos/7/drafts/55", {
      draft: { ...retagged },
      editorDelta: {
        upsertedSegments: [retagged],
        removedSegmentIds: [],
        identityChanges: [],
        approvedSetVersion: null,
        performerSlots: [],
        performerSlotRevisions: {},
      },
    })
    .on("POST", "/videos/7/history/actions", historyReply);
  const editor = createFakeEditor({ segments: [draft], compatibilityMode: true, server: () => server.serve() });
  editor.state.detail.performerSlots = [{ segmentId: -55, slotDefinitionId: "old", performerId: 1 }];
  const server = countingServer(editor);
  await withEditorGlobals(api, async () => {
    await actionsFor(editor).mutateSegment(draft, { startSec: 10, endSec: 20, tagId: 9 }, true, null, true, { tagId: 9 });

    assert.equal(server.reloads, 0);
    assert.equal(editor.segments[0].tagId, 9);
    assert.equal(editor.segments[0].tagName, "Retagged");
    assert.deepEqual(editor.state.detail.performerSlots, []);
    assert.deepEqual(editor.state.pendingChanges, []);
  });
});

test("save flow: a Full-mode create selects the described segment without reloading", { timeout: 5000 }, async () => {
  const existing = fullDraft();
  const created = fullDraft({ id: -60, itemId: 60, key: "item:60", startSec: 0, endSec: 20, reviewState: "approved", revision: 0 });
  const api = createFakeApi().on("POST", "/videos/7/drafts", {
    draft: { itemId: 60 },
    editorDelta: { upsertedSegments: [created], removedSegmentIds: [], identityChanges: [], approvedSetVersion: "created" },
  });
  const editor = createFakeEditor({ segments: [existing], compatibilityMode: true, server: () => server.serve() });
  const server = countingServer(editor);
  await withEditorGlobals(api, async () => {
    await actionsFor(editor).createSegment();

    assert.equal(server.reloads, 0);
    assert.deepEqual(editor.segments.map((item) => item.id).sort((left, right) => left - right), [-60, -55]);
    assert.equal(editor.state.selectedSegmentId, -60);
    assert.deepEqual(editor.state.pendingChanges, []);
  });
});

test("save flow: a duplicate queued behind a save of the same draft sends the saved revision", { timeout: 5000 }, async () => {
  const draft = fullDraft();
  const copy = fullDraft({ id: -70, itemId: 70, key: "item:70", reviewState: "approved", revision: 0 });
  const api = createFakeApi()
    .on("POST", "/videos/7/drafts/55/duplicate", {
      draft: { itemId: 55 },
      createdDraft: { itemId: 70 },
      editorDelta: { upsertedSegments: [copy], removedSegmentIds: [], identityChanges: [], approvedSetVersion: "copied" },
    });
  const put = api.hold("PUT", "/videos/7/drafts/55");
  const editor = createFakeEditor({ segments: [draft], compatibilityMode: true });
  await withEditorGlobals(api, async () => {
    const timing = actionsFor(editor).mutateSegment(draft, { startSec: 10, endSec: 18, tagId: 1 }, true, null, true);
    await put.arrived();
    editor.render();
    // The duplicate shortcut does not wait for the toolbar, so it is pressed while the save runs.
    const duplicating = actionsFor(editor).duplicateSegment(true);

    put.release({ draft: { ...draft, endSec: 18, revision: 4 } });
    await timing;
    editor.render();
    await duplicating;

    assert.equal(api.sent("POST", "/videos/7/drafts/55/duplicate")[0].body.expectedRevision, 4);
    assert.equal(editor.state.selectedSegmentId, -70);
  });
});

test("save flow: a queued save that fails after the user moved on restores one consistent selection", { timeout: 5000 }, async () => {
  const first = segment();
  const second = segment({ id: 102, nativeSegmentId: 102, startSec: 40, endSec: 50 });
  const third = segment({ id: 103, nativeSegmentId: 103, startSec: 60, endSec: 70 });
  const api = createFakeApi().on("PUT", "/videos/7/segments/101", reply(500, { error: "Storage unavailable." }));
  const blocking = api.hold("PUT", "/videos/7/segments/102");
  const editor = createFakeEditor({ segments: [first, second, third] });
  await withEditorGlobals(api, async () => {
    editor.select([102]);
    editor.render();
    const saving = actionsFor(editor).mutateSegment(second, { startSec: 45, endSec: 50, tagId: 1 }, true, null, true);
    await blocking.arrived();
    editor.select([101]);
    editor.render();
    const queued = actionsFor(editor).mutateSegment(first, { startSec: 12, endSec: 20, tagId: 1 }, true, null, true);
    // The user moves on before the queued save runs and fails.
    editor.select([103]);
    editor.render();
    blocking.release({ ...second, startSec: 45, updatedAt: "2026-01-02T00:00:00Z" });
    await saving;
    editor.render();
    assert.equal(await queued, null);

    // The user is on another segment now, so the failure leaves them there.
    assert.deepEqual(editor.state.selectedSegmentIds, [103]);
    assert.equal(editor.state.selectedSegmentId, 103);
    assert.equal(editor.displayedSegments.find((item) => item.id === 101).startSec, 10);
  });
});

test("save flow: a failed tag change restores the selection when the user stayed on it", { timeout: 5000 }, async () => {
  const first = segment();
  const second = segment({ id: 102, nativeSegmentId: 102, startSec: 40, endSec: 50 });
  const api = createFakeApi().on("PUT", "/videos/7/segments/101", reply(500, { error: "Storage unavailable." }));
  const editor = createFakeEditor({ segments: [first, second] });
  await withEditorGlobals(api, async () => {
    const actions = actionsFor(editor);
    // The optimistic tag can hide the segment and move the shown selection without the user moving.
    editor.state.selectedSegmentIds = [102];
    assert.equal(await actions.mutateSegment(first, { startSec: 10, endSec: 20, tagId: 9 }, true, null, true, { tagId: 9 }), null);

    assert.deepEqual(editor.state.selectedSegmentIds, [101]);
    assert.equal(editor.state.selectedSegmentId, 101);
  });
});

test("save flow: a tag picked before lineage arrives still reconciles a segment with descendants", { timeout: 5000 }, async () => {
  const draft = fullDraft();
  const api = createFakeApi()
    .on("GET", "/videos/7/items/55/metadata", { provenance: [], lineage: { children: [{ itemId: 60 }] } })
    .on("POST", "/items/55/tag-change/preview", { deletedItemIds: [], removedEdgeIds: [], componentFingerprint: "component" })
    .on("POST", "/items/55/tag-change/execute", {});
  const editor = createFakeEditor({ segments: [draft], compatibilityMode: true });
  await withEditorGlobals(api, async () => {
    await actionsFor(editor, { lineage: { loading: true, data: null } }).saveTag(9, "Retagged");

    assert.equal(api.sent("POST", "/items/55/tag-change/execute").length, 1);
    assert.equal(api.sent("PUT", "/videos/7/drafts/55").length, 0);
  });
});

test("editor reloads let the host replay changes applied after they began", { timeout: 5000 }, async () => {
  let requestCounter = 0;
  let updateSequence = 0;
  const gates = [];
  const shown = [];
  const reload = ui.createEditorReloader({
    beginRequest: () => ({ requestId: ++requestCounter, videoId: 7, updateSequence }),
    fetchDetail: (request) => new Promise((resolve) => gates.push({ request, resolve })),
    isCurrent: (request) => request.requestId === requestCounter,
    isSameVideo: () => true,
  });

  const loading = reload({
    // A change applied while the reload was in flight is replayed onto its older snapshot.
    prepare: (loaded, request) => (updateSequence > request.updateSequence ? { ...loaded, created: true } : loaded),
    onLoaded: (loaded) => shown.push(loaded),
    onError: () => {},
  });
  updateSequence += 1;
  gates[0].resolve({ version: 1 });

  assert.deepEqual(await loading, { version: 1, created: true });
  assert.deepEqual(shown, [{ version: 1, created: true }]);
});

// Browsers define crypto.randomUUID only on secure pages, so Cove opened over plain HTTP on a
// LAN address has crypto.getRandomValues but no randomUUID.
async function withoutRandomUuid(run) {
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, "crypto");
  const { getRandomValues } = globalThis.crypto;
  Object.defineProperty(globalThis, "crypto", {
    configurable: true,
    value: { getRandomValues: getRandomValues.bind(globalThis.crypto) },
  });
  try {
    return await run();
  } finally {
    Object.defineProperty(globalThis, "crypto", descriptor);
  }
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

test("save flow: moving to the bin on an insecure page sends UUIDs and finishes", { timeout: 5000 }, async () => {
  const moved = segment({ id: 402, nativeSegmentId: 402, startSec: 2100, endSec: 2110 });
  const api = createFakeApi()
    .on("POST", "/videos/7/segments/move-to-bin", { items: [{ segmentId: 402, itemId: 9, revision: 2 }] })
    .on("POST", "/videos/7/history/actions", historyReply);
  const editor = createFakeEditor({ segments: [moved] });
  editor.select([402]);
  await withoutRandomUuid(() => withEditorGlobals(api, async () => {
    await actionsFor(editor, { canMoveSelectionToBin: true }).moveToBin();
  }));
  const [request] = api.sent("POST", "/videos/7/segments/move-to-bin");
  assert.ok(request, "the move-to-bin request was sent");
  assert.match(request.body.operationId, UUID_PATTERN);
  assert.match(request.body.historyReceiptId, UUID_PATTERN);
  assert.equal(editor.state.saveMessage, "Moved 1 segment to recycling bin.");
});

test("save flow: a native timing save on an insecure page sends a UUID history receipt", { timeout: 5000 }, async () => {
  const api = createFakeApi()
    .on("PUT", "/videos/7/segments/101", (request) => ({ ...segment(), ...request.body, updatedAt: "2026-01-02T00:00:00Z" }))
    .on("POST", "/videos/7/history/actions", historyReply);
  const editor = createFakeEditor();
  const saved = await withoutRandomUuid(() => withEditorGlobals(api, () =>
    actionsFor(editor).mutateSegment(editor.segments[0], { startSec: 12, endSec: 20, tagId: 1 }, true, null, true)));
  assert.equal(saved?.startSec, 12);
  const [put] = api.sent("PUT", "/videos/7/segments/101");
  assert.match(put.body.historyReceiptId, UUID_PATTERN);
});

test("save flow: a stored timestamp operation ID from an earlier version is replaced with a UUID", { timeout: 5000 }, async () => {
  const moved = segment({ id: 402, nativeSegmentId: 402, startSec: 2100, endSec: 2110 });
  const api = createFakeApi()
    .on("POST", "/videos/7/segments/move-to-bin", { items: [{ segmentId: 402, itemId: 9, revision: 2 }] })
    .on("POST", "/videos/7/history/actions", historyReply);
  const editor = createFakeEditor({ segments: [moved] });
  editor.select([402]);
  await withEditorGlobals(api, async () => {
    // What an earlier version stored on a plain-HTTP page before its move to the bin failed.
    window.localStorage.setItem("segment-studio.operations.v1", JSON.stringify({
      [`bulk-move:7:402:${moved.updatedAt}`]: "1765000000000-abcdef12345",
    }));
    await actionsFor(editor, { canMoveSelectionToBin: true }).moveToBin();
  });
  const [request] = api.sent("POST", "/videos/7/segments/move-to-bin");
  assert.match(request.body.operationId, UUID_PATTERN);
});

test("save flow: a failure while preparing a move to the bin releases the editor", { timeout: 5000 }, async () => {
  const moved = segment({ id: 402, nativeSegmentId: 402, startSec: 2100, endSec: 2110 });
  const api = createFakeApi();
  const editor = createFakeEditor({ segments: [moved] });
  editor.select([402]);
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, "crypto");
  // No crypto at all, so creating the operation ID throws.
  Object.defineProperty(globalThis, "crypto", { configurable: true, value: {} });
  try {
    await withEditorGlobals(api, () => actionsFor(editor, { canMoveSelectionToBin: true }).moveToBin());
  } finally {
    Object.defineProperty(globalThis, "crypto", descriptor);
  }
  assert.deepEqual(api.sent("POST", "/videos/7/segments/move-to-bin"), []);
  assert.equal(editor.savingSegmentId, null);
  assert.notEqual(editor.state.saveMessage, "Moving 1 segment to recycling bin…");
});

test("source: the UI creates every UUID through the helper that works on plain-HTTP pages", () => {
  const uiRoot = new URL("../../../src/SegmentStudio/ui/", import.meta.url);
  const offenders = [];
  const visit = (directory) => {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const child = new URL(entry.name + (entry.isDirectory() ? "/" : ""), directory);
      if (entry.isDirectory()) {
        if (entry.name !== "node_modules") visit(child);
      } else if (entry.name.endsWith(".js")
        && child.pathname !== new URL("shared/api.js", uiRoot).pathname
        && /randomUUID/.test(fs.readFileSync(child, "utf8"))) {
        offenders.push(child.pathname.slice(uiRoot.pathname.length));
      }
    }
  };
  visit(uiRoot);
  assert.deepEqual(offenders, []);
});
