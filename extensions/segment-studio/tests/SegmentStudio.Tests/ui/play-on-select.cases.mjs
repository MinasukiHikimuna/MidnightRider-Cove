import test from "node:test";
import { assert, sourceByModule, ui } from "../SegmentStudioUiHarness.mjs";

function fakePlayer() {
  const calls = [];
  const timers = new Map();
  let nextTimer = 1;
  const controller = ui.createPlayOnSelectController({
    seek: (time, play) => calls.push(["seek", time, play]),
    pause: () => calls.push(["pause"]),
    setTimer: (callback, delay) => {
      const id = nextTimer++;
      timers.set(id, { callback, delay });
      return id;
    },
    clearTimer: (id) => timers.delete(id),
  });
  const fireTimers = () => {
    const due = [...timers.values()];
    timers.clear();
    due.forEach(({ callback }) => callback());
  };
  return { calls, controller, fireTimers, timers };
}

const segment = { id: 7, startSec: 10, endSec: 20 };

test("play on select applies only to one plain pointer or keyboard selection when it is on", () => {
  const start = ui.playOnSelectStart;
  assert.equal(start({ enabled: true, trigger: "pointer" }), "now");
  assert.equal(start({ enabled: true, trigger: "keyboard" }), "delayed");
  assert.equal(start({ enabled: false, trigger: "pointer" }), null);
  assert.equal(start({ enabled: true, trigger: null }), null);
  assert.equal(start({ enabled: true, trigger: "pointer", additive: true }), null);
  assert.equal(start({ enabled: true, trigger: "pointer", rangeSegmentIds: [1, 2] }), null);
  assert.equal(start({ enabled: true, trigger: "pointer", rangeSegmentIds: [] }), "now");
});

test("a pointer selection plays from the start and pauses once at the segment's end", () => {
  const { calls, controller } = fakePlayer();
  controller.select(segment, "now");
  assert.deepEqual(calls, [["seek", 10, true]]);

  controller.timeUpdate(3); // the old position, before the seek lands
  controller.timeUpdate(10.2);
  controller.timeUpdate(19.8);
  assert.deepEqual(calls, [["seek", 10, true]]);
  controller.timeUpdate(20.1);
  assert.deepEqual(calls, [["seek", 10, true], ["pause"]]);
  controller.timeUpdate(20.3);
  assert.equal(calls.length, 2);
});

test("playback that the user moves elsewhere is no longer paused at the segment's end", () => {
  const { calls, controller } = fakePlayer();
  controller.select(segment, "now");
  controller.timeUpdate(12);
  controller.timeUpdate(45); // the user seeked past the end
  controller.timeUpdate(12);
  controller.timeUpdate(20.2);
  assert.deepEqual(calls, [["seek", 10, true]]);

  const other = fakePlayer();
  other.controller.select(segment, "now");
  other.controller.timeUpdate(14);
  other.controller.timeUpdate(2); // the user seeked before the start
  other.controller.timeUpdate(20.2);
  assert.deepEqual(other.calls, [["seek", 10, true]]);
});

test("a segment whose playhead never arrives gives up playback", () => {
  const { calls, controller } = fakePlayer();
  controller.select(segment, "now");
  for (let index = 0; index < ui.PLAY_ON_SELECT_ARRIVAL_UPDATES; index += 1) controller.timeUpdate(50);
  controller.timeUpdate(15);
  controller.timeUpdate(20.2);
  assert.deepEqual(calls, [["seek", 10, true]]);
});

test("an open-ended segment plays on without a pause", () => {
  const { calls, controller } = fakePlayer();
  controller.select({ id: 8, startSec: 30, endSec: null }, "now");
  controller.timeUpdate(30.1);
  controller.timeUpdate(400);
  assert.deepEqual(calls, [["seek", 30, true]]);
});

test("a keyboard selection seeks at once and plays only after the keys settle", () => {
  const { calls, controller, fireTimers, timers } = fakePlayer();
  controller.select(segment, "delayed");
  assert.deepEqual(calls, [["pause"], ["seek", 10, false]]);
  assert.equal(controller.pending, true);
  assert.equal([...timers.values()][0].delay, ui.PLAY_ON_SELECT_KEYBOARD_DELAY_MS);

  controller.select({ id: 9, startSec: 40, endSec: 44 }, "delayed");
  assert.equal(timers.size, 1);
  fireTimers();
  assert.deepEqual(calls.slice(2), [["pause"], ["seek", 40, false], ["seek", 40, true]]);
  assert.equal(controller.pending, false);
  controller.timeUpdate(44.1);
  assert.deepEqual(calls.at(-1), ["pause"]);
});

test("any other selection or playback input cancels a play that is still waiting", () => {
  const exempt = fakePlayer();
  exempt.controller.select(segment, "delayed");
  exempt.controller.select({ id: 3, startSec: 5, endSec: 6 }, null);
  assert.equal(exempt.timers.size, 0);
  exempt.fireTimers();
  assert.deepEqual(exempt.calls, [["pause"], ["seek", 10, false]]);

  const cancelled = fakePlayer();
  cancelled.controller.select(segment, "delayed");
  cancelled.controller.cancel();
  assert.equal(cancelled.timers.size, 0);
  assert.equal(cancelled.controller.pending, false);

  const playing = fakePlayer();
  playing.controller.select(segment, "now");
  playing.controller.cancel();
  playing.controller.timeUpdate(10.5);
  playing.controller.timeUpdate(20.5);
  assert.deepEqual(playing.calls, [["seek", 10, true]]);
});

test("the editor decides play on select for the selections agreed with the maintainer", () => {
  const selection = sourceByModule["editor/actions/selection.js"];
  assert.match(selection, /playOnSelectRef\?\.current\?\.select\(segment, playOnSelectStart\(\{\s*enabled: playOnSelectEnabled,\s*trigger: playTrigger,\s*additive,\s*rangeSegmentIds,/);
  for (const name of ["replaceSegmentSelection", "selectSegmentCollection", "selectAllVideoSegments"])
    assert.match(selection, new RegExp(`function ${name}\\([^)]*\\) \\{\\n\\s*playOnSelectRef\\?\\.current\\?\\.cancel\\(\\);`));

  const shortcuts = sourceByModule["editor/actions/shortcuts.js"];
  assert.match(shortcuts, /findSwimlaneSelection\(swimlanes, selectedSegment\?\.id, direction, currentTime\);\s*if \(target\) selectSegment\(target, \{ focusEditor: true, seekToSegment: false, playTrigger: keyboardPlayTrigger\(target\) \}\)/);
  assert.match(shortcuts, /findUnreviewedSelection\([\s\S]{0,200}selectSegment\(target, \{ focusEditor: !invocation\.preserveFocus, seekToSegment: false, playTrigger: keyboardPlayTrigger\(target\) \}\)/);
  // A key that finds no other segment keeps the selection without replaying it.
  assert.match(shortcuts, /function keyboardPlayTrigger\(target\) \{\s*return target\.id === selectedSegment\?\.id \? null : "keyboard";/);
  // Selections relative to the playhead, and range extension, leave playback alone.
  for (const finder of ["findSegmentFromPlayhead", "findNearestSegmentInCurrentSwimlane", "findSegmentNearPlayhead", "findSwimlaneRangeSelection"])
    assert.doesNotMatch(shortcuts, new RegExp(`${finder}\\([\\s\\S]{0,260}playTrigger`));
  assert.match(shortcuts, /if \(shortcut\.id\.startsWith\("video\."\)\) playOnSelectRef\?\.current\?\.cancel\(\);\s*action\(\);/);

  const view = sourceByModule["editor/SegmentEditorView.js"];
  assert.match(view, /selectSegment\(segment, \{ additive: event\.metaKey \|\| event\.ctrlKey, playTrigger: "pointer" \}\)/);
  assert.match(view, /onSelect: \(segment, options\) => selectSegment\(segment, \{ \.\.\.options, playTrigger: "pointer" \}\)/);
  assert.match(view, /setQuickSearchOpen\(false\);\s*selectSegment\(segment, \{ focusEditor: true, seekToSegment: false, playTrigger: "pointer" \}\)/);
  assert.match(view, /onReduceSelection: \(segment\) => \{\s*selectSegment\(segment\);/);

  const editor = sourceByModule["editor/SegmentEditor.js"];
  assert.match(editor, /loadPlaybackPreferences\(controller\.signal\)\.then\(setPlaybackPreferences\)/);
  assert.match(editor, /playOnSelectEnabled: playbackPreferences\.playOnSelect/);
  assert.match(editor, /setCurrentTime: trackPlayerTime/);
});

test("the play on select setting is stored for the user and off until it loads", () => {
  assert.deepEqual(ui.DEFAULT_PLAYBACK_PREFERENCES, { playOnSelect: false });
  assert.deepEqual(ui.normalizePlaybackPreferences({ playOnSelect: true }), { playOnSelect: true });
  assert.deepEqual(ui.normalizePlaybackPreferences({ playOnSelect: "yes" }), { playOnSelect: false });
  assert.deepEqual(ui.normalizePlaybackPreferences(null), { playOnSelect: false });

  const playback = sourceByModule["shared/playback.js"];
  assert.match(playback, /requestJson\("\/preferences\/playback", \{\s*method: "PUT"/);
  const settings = sourceByModule["settings/SegmentStudioSettingsPage.js"];
  assert.match(settings, /"Play a segment when I select it"/);
  assert.match(settings, /checked: playOnSelect === true,\s*disabled: playOnSelect == null \|\| playbackSaving,/);
  assert.match(settings, /catch \(error\) \{\s*setPlayOnSelect\(previous\);/);
});
