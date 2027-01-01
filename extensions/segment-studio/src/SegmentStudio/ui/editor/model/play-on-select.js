// Playing a segment when the user selects it, for users who turn it on in Segment Studio's settings.
//
// A single, plain selection plays the segment from its start and pauses at its end. A pointer
// selection plays at once. A keyboard selection seeks at once but plays only after the keys have
// been still for a moment, so stepping through segments does not restart playback at every step.
// Every other selection (several segments, a selection relative to the playhead, one after an
// edit) leaves playback alone and cancels a play that is still waiting.

const PLAY_ON_SELECT_KEYBOARD_DELAY_MS = 300;

// Timeupdate events arrive a few times a second, so playback that runs past the end is noticed
// within this margin. A time further past the end, or before the start, means the playhead is
// somewhere else.
const PLAY_ON_SELECT_TIME_TOLERANCE_SEC = 1;

// How many time updates in a row must place the playhead outside the segment before the segment
// gives up playback. A single stray update, such as the old position that a transcoded stream
// reports while it restarts at the new one, does not count as the user moving the playhead.
const PLAY_ON_SELECT_MOVED_UPDATES = 3;

// Closer than this, the playhead already sits at the segment's start and playback starts without a
// seek. Cove seeks a transcoded stream by restarting it at the new time, and a seek to the time it
// already starts at changes nothing, so it would never start playing.
const PLAY_ON_SELECT_AT_START_SEC = 0.05;

// Cove restarts a transcoded stream only when a seek asks for a different start time, so a second
// seek to the time the last one asked for, such as replaying a segment after it ended, would do
// nothing. That seek asks for a time this much later instead, which nobody can see or hear.
const PLAY_ON_SELECT_RESEEK_NUDGE_SEC = 0.001;

const PLAY_ON_SELECT_TRIGGERS = Object.freeze({ pointer: "pointer", keyboard: "keyboard" });

/** How a selection starts playback: "now", "delayed", or null to leave playback alone. */
function playOnSelectStart({ enabled, trigger, additive = false, rangeSegmentIds = null }) {
  if (!enabled || additive || (Array.isArray(rangeSegmentIds) && rangeSegmentIds.length > 0))
    return null;
  if (trigger === PLAY_ON_SELECT_TRIGGERS.pointer) return "now";
  if (trigger === PLAY_ON_SELECT_TRIGGERS.keyboard) return "delayed";
  return null;
}

/**
 * What the playhead means for a segment that a selection is playing: "end" when playback reached
 * its end, "moved" when the playhead is somewhere else, or null while it plays inside it.
 */
function playOnSelectProgress(target, currentTime) {
  const time = Number(currentTime);
  if (!target || !Number.isFinite(time)) return null;
  if (time < target.startSec - PLAY_ON_SELECT_TIME_TOLERANCE_SEC) return "moved";
  if (target.endSec == null) return null;
  if (time > target.endSec + PLAY_ON_SELECT_TIME_TOLERANCE_SEC) return "moved";
  return time >= target.endSec ? "end" : null;
}

/**
 * Keeps the state of one editor's play-on-select: the play that waits for the keys to settle and
 * the segment whose end pauses playback. `seek(time, play)`, `play()` and `pause()` drive the
 * player, and `timeUpdate` must receive every time the player reports, including its report of a
 * seek.
 */
function createPlayOnSelectController({
  seek,
  play,
  pause,
  delayMs = PLAY_ON_SELECT_KEYBOARD_DELAY_MS,
  setTimer = (callback, delay) => setTimeout(callback, delay),
  clearTimer = (timer) => clearTimeout(timer),
}) {
  let pendingTimer = null;
  let target = null;
  let movedUpdates = 0;
  let playheadSec = null;
  // The time the last seek asked for, whoever made it. A stream starts at 0 before any seek.
  let lastSeekSec = 0;

  function cancelPending() {
    if (pendingTimer != null) clearTimer(pendingTimer);
    pendingTimer = null;
  }

  function seekTo(startSec, play) {
    const time = Math.abs(lastSeekSec - startSec) < PLAY_ON_SELECT_RESEEK_NUDGE_SEC / 2
      ? startSec + PLAY_ON_SELECT_RESEEK_NUDGE_SEC
      : startSec;
    lastSeekSec = time;
    seek(time, play);
  }

  function atSegmentStart(startSec) {
    return playheadSec != null && Math.abs(playheadSec - startSec) < PLAY_ON_SELECT_AT_START_SEC;
  }

  function playFrom(segment) {
    target = {
      startSec: Number(segment.startSec),
      endSec: segment.endSec == null ? null : Number(segment.endSec),
    };
    movedUpdates = 0;
    if (atSegmentStart(target.startSec)) play();
    else seekTo(target.startSec, true);
  }

  return {
    /**
     * Applies one selection. `start` comes from `playOnSelectStart`. A selection that does not
     * play only cancels a play that is still waiting; a segment that is playing keeps its stop.
     */
    select(segment, start) {
      cancelPending();
      if (!segment || !start) return;
      if (start === "now") {
        playFrom(segment);
        return;
      }
      target = null;
      const startSec = Number(segment.startSec);
      pause();
      seekTo(startSec, false);
      pendingTimer = setTimer(() => {
        pendingTimer = null;
        // The user took the playhead elsewhere in the meantime, through the player itself.
        if (!atSegmentStart(startSec)) return;
        playFrom(segment);
      }, delayMs);
    },
    /** Cancels a play that is still waiting, and keeps the stop of a segment that is playing. */
    cancelPending,
    /** Records a seek made anywhere in the editor, so a later seek to the same time still restarts the stream. */
    noteSeek(time) {
      const value = Number(time);
      if (Number.isFinite(value)) lastSeekSec = value;
    },
    /** Cancels a waiting play and lets playback run on, for transport input, seeks and leaving. */
    release() {
      cancelPending();
      target = null;
    },
    /** Follows the player's time and pauses at the end of the segment that a selection played. */
    timeUpdate(currentTime) {
      const time = Number(currentTime);
      if (Number.isFinite(time)) playheadSec = time;
      if (!target) return;
      const progress = playOnSelectProgress(target, time);
      if (progress === "end") {
        target = null;
        pause();
      } else if (progress === "moved") {
        movedUpdates += 1;
        if (movedUpdates >= PLAY_ON_SELECT_MOVED_UPDATES) target = null;
      } else {
        movedUpdates = 0;
      }
    },
    /** Whether a play is still waiting for the keys to settle. */
    get pending() {
      return pendingTimer != null;
    },
    /** Whether a segment that a selection played will pause playback at its end. */
    get stopping() {
      return target != null;
    },
  };
}

export {
  PLAY_ON_SELECT_AT_START_SEC,
  PLAY_ON_SELECT_KEYBOARD_DELAY_MS,
  PLAY_ON_SELECT_MOVED_UPDATES,
  PLAY_ON_SELECT_RESEEK_NUDGE_SEC,
  PLAY_ON_SELECT_TIME_TOLERANCE_SEC,
  PLAY_ON_SELECT_TRIGGERS,
  createPlayOnSelectController,
  playOnSelectProgress,
  playOnSelectStart,
};
