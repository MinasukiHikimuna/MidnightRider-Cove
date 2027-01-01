import test from "node:test";
import { assert, sourceByModule, ui } from "../SegmentStudioUiHarness.mjs";

// A player that behaves like Cove's: a seek reports the new time at once, and on a transcoded
// stream a seek restarts the stream at that time, so a seek to the time it starts at does nothing.
function fakePlayer({ transcoded = false, time = 0 } = {}) {
  const calls = [];
  const timers = new Map();
  let nextTimer = 1;
  const player = { time, playing: false, streamStart: time };
  let controller = null;
  const report = (value) => {
    player.time = value;
    controller.timeUpdate(value);
  };
  controller = ui.createPlayOnSelectController({
    seek: (value, play) => {
      calls.push(["seek", value, play]);
      const shouldPlay = play || player.playing;
      report(value);
      if (transcoded && value === player.streamStart) return;
      player.streamStart = value;
      player.playing = shouldPlay;
    },
    play: () => {
      calls.push(["play"]);
      player.playing = true;
    },
    pause: () => {
      calls.push(["pause"]);
      player.playing = false;
    },
    setTimer: (callback, delay) => {
      const id = nextTimer++;
      timers.set(id, { callback, delay });
      return id;
    },
    clearTimer: (id) => timers.delete(id),
  });
  controller.timeUpdate(time); // the player reports where it starts
  const fireTimers = () => {
    const due = [...timers.values()];
    timers.clear();
    due.forEach(({ callback }) => callback());
  };
  // Playback moving on, as the player's own time updates report it.
  const playTo = (value) => report(value);
  // A seek made elsewhere in the editor, which the editor reports to the controller.
  const seekElsewhere = (value) => {
    controller.noteSeek(value);
    report(value);
    if (transcoded && value === player.streamStart) return;
    player.streamStart = value;
  };
  return { calls, controller, fireTimers, player, playTo, seekElsewhere, timers };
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
  const { calls, controller, player, playTo } = fakePlayer({ time: 3 });
  controller.select(segment, "now");
  assert.deepEqual(calls, [["seek", 10, true]]);
  assert.equal(player.playing, true);

  playTo(10.2);
  playTo(19.8);
  assert.equal(calls.length, 1);
  playTo(20.1);
  assert.deepEqual(calls, [["seek", 10, true], ["pause"]]);
  assert.equal(player.playing, false);
  playTo(20.3);
  assert.equal(calls.length, 2);
});

test("a segment plays on a transcoded stream even when the playhead already sits at its start", () => {
  // Pointer: the playhead waits at the start, as after stepping onto the segment with the keys.
  const pointer = fakePlayer({ transcoded: true, time: 10 });
  pointer.controller.select(segment, "now");
  assert.deepEqual(pointer.calls, [["play"]]);
  assert.equal(pointer.player.playing, true);

  // Keyboard: the seek lands at once, and the settled keys start playback without another seek.
  const keyboard = fakePlayer({ transcoded: true, time: 3 });
  keyboard.controller.select(segment, "delayed");
  keyboard.fireTimers();
  assert.deepEqual(keyboard.calls, [["pause"], ["seek", 10, false], ["play"]]);
  assert.equal(keyboard.player.playing, true);
  keyboard.playTo(20.1);
  assert.deepEqual(keyboard.calls.at(-1), ["pause"]);

  // Replaying a segment that just stopped at its end seeks back to its start, a millisecond later
  // than last time so that the transcoded stream restarts.
  const replay = fakePlayer({ transcoded: true, time: 3 });
  replay.controller.select(segment, "now");
  replay.playTo(20.1);
  replay.controller.select(segment, "now");
  assert.deepEqual(replay.calls.at(-1), ["seek", 10 + ui.PLAY_ON_SELECT_RESEEK_NUDGE_SEC, true]);
  assert.equal(replay.player.playing, true);
});

test("a replay restarts a transcoded stream that another seek or play started at the segment's start", () => {
  // The editor opened at the segment from a link, then the user clicks it twice.
  const linked = fakePlayer({ transcoded: true });
  linked.seekElsewhere(10);
  linked.controller.select(segment, "now");
  assert.deepEqual(linked.calls, [["play"]]);
  linked.playTo(20.1);
  linked.controller.select(segment, "now");
  assert.deepEqual(linked.calls.slice(1), [["pause"], ["seek", 10 + ui.PLAY_ON_SELECT_RESEEK_NUDGE_SEC, true]]);
  assert.equal(linked.player.playing, true);

  // A segment at 0:00, where every stream starts before the first seek.
  const opening = fakePlayer({ transcoded: true, time: 0 });
  const first = { id: 1, startSec: 0, endSec: 4 };
  opening.controller.select(first, "now");
  opening.playTo(4.1);
  opening.controller.select(first, "now");
  assert.deepEqual(opening.calls, [["play"], ["pause"], ["seek", ui.PLAY_ON_SELECT_RESEEK_NUDGE_SEC, true]]);
  assert.equal(opening.player.playing, true);
});

test("playback that the user moves elsewhere is no longer paused at the segment's end", () => {
  const { calls, controller, playTo } = fakePlayer();
  controller.select(segment, "now");
  playTo(12);
  for (let index = 0; index < ui.PLAY_ON_SELECT_MOVED_UPDATES; index += 1) playTo(45 + index / 4);
  playTo(12);
  playTo(20.2);
  assert.deepEqual(calls, [["seek", 10, true]]);

  const other = fakePlayer();
  other.controller.select(segment, "now");
  other.playTo(14);
  for (let index = 0; index < ui.PLAY_ON_SELECT_MOVED_UPDATES; index += 1) other.playTo(2 + index / 4);
  other.playTo(20.2);
  assert.deepEqual(other.calls, [["seek", 10, true]]);
});

test("a stray time update outside the segment does not release its stop", () => {
  // A transcoded stream can report its old position once while it restarts at the new one.
  const { calls, controller, playTo } = fakePlayer({ time: 3 });
  controller.select(segment, "now");
  playTo(3);
  playTo(10.3);
  playTo(20.1);
  assert.deepEqual(calls, [["seek", 10, true], ["pause"]]);
});

test("an open-ended segment plays on without a pause", () => {
  const { calls, controller, playTo } = fakePlayer();
  controller.select({ id: 8, startSec: 30, endSec: null }, "now");
  playTo(30.1);
  playTo(400);
  assert.deepEqual(calls, [["seek", 30, true]]);
});

test("a keyboard selection seeks at once and plays only after the keys settle", () => {
  const { calls, controller, fireTimers, player, playTo, timers } = fakePlayer();
  controller.select(segment, "delayed");
  assert.deepEqual(calls, [["pause"], ["seek", 10, false]]);
  assert.equal(player.playing, false);
  assert.equal(controller.pending, true);
  assert.equal([...timers.values()][0].delay, ui.PLAY_ON_SELECT_KEYBOARD_DELAY_MS);

  controller.select({ id: 9, startSec: 40, endSec: 44 }, "delayed");
  assert.equal(timers.size, 1);
  fireTimers();
  assert.deepEqual(calls.slice(2), [["pause"], ["seek", 40, false], ["play"]]);
  assert.equal(controller.pending, false);
  assert.equal(player.playing, true);
  playTo(44.1);
  assert.deepEqual(calls.at(-1), ["pause"]);

  // The user moved the playhead through the player before the keys settled: nothing plays.
  const moved = fakePlayer();
  moved.controller.select(segment, "delayed");
  moved.playTo(55);
  moved.fireTimers();
  assert.deepEqual(moved.calls, [["pause"], ["seek", 10, false]]);
  assert.equal(moved.controller.stopping, false);
});

test("a selection that leaves playback alone cancels a waiting play and keeps a playing segment's stop", () => {
  const waiting = fakePlayer();
  waiting.controller.select(segment, "delayed");
  waiting.controller.select({ id: 3, startSec: 5, endSec: 6 }, null);
  assert.equal(waiting.timers.size, 0);
  waiting.fireTimers();
  assert.deepEqual(waiting.calls, [["pause"], ["seek", 10, false]]);

  const pending = fakePlayer();
  pending.controller.select(segment, "delayed");
  pending.controller.cancelPending();
  assert.equal(pending.timers.size, 0);
  assert.equal(pending.controller.pending, false);

  // A key that finds no other segment, or a Ctrl-click, while the segment plays.
  const playing = fakePlayer();
  playing.controller.select(segment, "now");
  playing.playTo(15);
  playing.controller.select(segment, null);
  playing.controller.cancelPending();
  assert.equal(playing.controller.stopping, true);
  playing.playTo(20.1);
  assert.deepEqual(playing.calls, [["seek", 10, true], ["pause"]]);
});

test("playback input and seeks release playback from the selection", () => {
  const waiting = fakePlayer();
  waiting.controller.select(segment, "delayed");
  waiting.controller.release();
  assert.equal(waiting.timers.size, 0);

  const playing = fakePlayer();
  playing.controller.select(segment, "now");
  playing.controller.release();
  playing.playTo(10.5);
  playing.playTo(20.5);
  assert.deepEqual(playing.calls, [["seek", 10, true]]);
});

test("the editor decides play on select for the selections agreed with the maintainer", () => {
  const selection = sourceByModule["editor/actions/selection.js"];
  assert.match(selection, /playOnSelectRef\?\.current\?\.select\(segment, playOnSelectStart\(\{\s*enabled: playOnSelectEnabled,\s*trigger: playTrigger,\s*additive,\s*rangeSegmentIds,/);
  for (const name of ["replaceSegmentSelection", "selectSegmentCollection", "selectAllVideoSegments"])
    assert.match(selection, new RegExp(`function ${name}\\([^)]*\\) \\{\\n\\s*playOnSelectRef\\?\\.current\\?\\.cancelPending\\(\\);`));

  const shortcuts = sourceByModule["editor/actions/shortcuts.js"];
  assert.match(shortcuts, /findSwimlaneSelection\(swimlanes, selectedSegment\?\.id, direction, currentTime\);\s*if \(target\) selectSegment\(target, \{ focusEditor: true, seekToSegment: false, playTrigger: keyboardPlayTrigger\(target\) \}\)/);
  assert.match(shortcuts, /findUnreviewedSelection\([\s\S]{0,200}selectSegment\(target, \{ focusEditor: !invocation\.preserveFocus, seekToSegment: false, playTrigger: keyboardPlayTrigger\(target\) \}\)/);
  // A key that finds no other segment keeps the selection without replaying it.
  assert.match(shortcuts, /function keyboardPlayTrigger\(target\) \{\s*return target\.id === selectedSegment\?\.id \? null : "keyboard";/);
  // Selections relative to the playhead, and range extension, leave playback alone.
  for (const finder of ["findSegmentFromPlayhead", "findNearestSegmentInCurrentSwimlane", "findSegmentNearPlayhead", "findSwimlaneRangeSelection"])
    assert.doesNotMatch(shortcuts, new RegExp(`${finder}\\([\\s\\S]{0,260}playTrigger`));
  assert.match(shortcuts, /if \(shortcut\.id\.startsWith\("video\."\)\) playOnSelectRef\?\.current\?\.release\(\);\s*action\(\);/);
  // Frame steps seek too, and take playback over from the selection.
  assert.match(shortcuts, /function stepVideoFrames\(frameCount\) \{\s*playOnSelectRef\?\.current\?\.release\(\);/);

  const view = sourceByModule["editor/SegmentEditorView.js"];
  assert.match(view, /selectSegment\(segment, \{ additive: event\.metaKey \|\| event\.ctrlKey, playTrigger: event\.shiftKey \? null : "pointer" \}\)/);
  assert.match(view, /onSelect: \(segment, options\) => selectSegment\(segment, \{ \.\.\.options, playTrigger: "pointer" \}\)/);
  assert.match(view, /setQuickSearchOpen\(false\);\s*selectSegment\(segment, \{ focusEditor: true, seekToSegment: false, playTrigger: "pointer" \}\)/);
  assert.match(view, /onReduceSelection: \(segment\) => \{\s*selectSegment\(segment\);/);

  const editor = sourceByModule["editor/SegmentEditor.js"];
  assert.match(editor, /loadPlaybackPreferences\(controller\.signal\)\.then\(setPlaybackPreferences\)/);
  assert.match(editor, /playOnSelectEnabled: playbackPreferences\.playOnSelect/);
  assert.match(editor, /setCurrentTime: trackPlayerTime/);
  assert.match(editor, /play: \(\) => \{ Promise\.resolve\(playbackControlsRef\.current\?\.play\(\)\)\.catch\(\(\) => \{\}\); \},/);
  // Seeks on the timeline, the ruler and shot boundaries included, take playback over; leaving the video does too.
  assert.match(editor, /function seekFromTimeline\(time\) \{\s*playOnSelectRef\.current\?\.release\(\);\s*seekRef\.current\?\.\(time, false\);/);
  assert.match(view, /onSeekTime: seekFromTimeline,/);
  // Every editor seek reaches the controller, so a replay after the linked segment's seek restarts the stream.
  assert.match(editor, /function registerSeek\(seek\) \{\s*seekRef\.current = \(time, play\) => \{\s*playOnSelectRef\.current\?\.noteSeek\(time\);/);
  assert.match(view, /onSeekRegister: \(seek\) => \{\s*registerSeek\(seek\);/);
  assert.doesNotMatch(view, /seekRef\.current = /);
  assert.match(editor, /useEffect\(\(\) => \(\) => playOnSelectRef\.current\?\.release\(\), \[video\.id\]\);/);
  assert.match(editor, /if \(selectedSegmentId == null\) playOnSelectRef\.current\?\.cancelPending\(\);/);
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
