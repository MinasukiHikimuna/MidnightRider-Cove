// Playing a segment when the user selects it, for users who turn it on in Segment Studio's settings.
//
// A single, plain selection plays the segment from its start and pauses at its end. A pointer
// selection plays at once. A keyboard selection seeks at once but plays only after the keys have
// been still for a moment, so stepping through segments does not restart playback at every step.
// Every other selection (several segments, a selection relative to the playhead, one after an
// edit) leaves playback alone and cancels a play that is still waiting.

const PLAY_ON_SELECT_KEYBOARD_DELAY_MS = 300;

// Timeupdate events arrive a few times a second, so playback that runs past the end is noticed
// within this margin. A time further past the end, or before the start, means the user moved the
// playhead, and the segment no longer owns playback.
const PLAY_ON_SELECT_TIME_TOLERANCE_SEC = 1;

// A seek lands within a few time updates. When the playhead never arrives, the user took it
// elsewhere first, and the segment gives up playback.
const PLAY_ON_SELECT_ARRIVAL_UPDATES = 8;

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
 * its end, "moved" when the user put the playhead somewhere else, or null while it plays inside it.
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
 * the segment whose end pauses playback. `seek(time, play)` and `pause()` drive the player.
 */
function createPlayOnSelectController({
  seek,
  pause,
  delayMs = PLAY_ON_SELECT_KEYBOARD_DELAY_MS,
  setTimer = (callback, delay) => setTimeout(callback, delay),
  clearTimer = (timer) => clearTimeout(timer),
}) {
  let pendingTimer = null;
  let target = null;
  // The first time updates after a seek can still report the old position. The segment takes
  // charge of playback only once the playhead has arrived inside it.
  let arrived = false;
  let updatesBeforeArrival = 0;

  function cancelPending() {
    if (pendingTimer != null) clearTimer(pendingTimer);
    pendingTimer = null;
  }

  function playFromStart(segment) {
    target = { startSec: Number(segment.startSec), endSec: segment.endSec == null ? null : Number(segment.endSec) };
    arrived = false;
    updatesBeforeArrival = 0;
    seek(target.startSec, true);
  }

  return {
    /** Applies one selection. `start` comes from `playOnSelectStart`. */
    select(segment, start) {
      cancelPending();
      target = null;
      if (!segment || !start) return;
      if (start === "now") {
        playFromStart(segment);
        return;
      }
      pause();
      seek(Number(segment.startSec), false);
      pendingTimer = setTimer(() => {
        pendingTimer = null;
        playFromStart(segment);
      }, delayMs);
    },
    /** Stops a waiting play and releases playback, for transport input, deselection or leaving. */
    cancel() {
      cancelPending();
      target = null;
    },
    /** Follows the player's time and pauses at the end of the segment that a selection played. */
    timeUpdate(currentTime) {
      if (!target) return;
      const progress = playOnSelectProgress(target, currentTime);
      if (!arrived) {
        if (progress === "moved") {
          updatesBeforeArrival += 1;
          if (updatesBeforeArrival >= PLAY_ON_SELECT_ARRIVAL_UPDATES) target = null;
          return;
        }
        arrived = true;
      }
      if (progress === "end") {
        target = null;
        pause();
      } else if (progress === "moved") {
        target = null;
      }
    },
    /** Whether a play is still waiting for the keys to settle. */
    get pending() {
      return pendingTimer != null;
    },
  };
}

export {
  PLAY_ON_SELECT_ARRIVAL_UPDATES,
  PLAY_ON_SELECT_KEYBOARD_DELAY_MS,
  PLAY_ON_SELECT_TIME_TOLERANCE_SEC,
  PLAY_ON_SELECT_TRIGGERS,
  createPlayOnSelectController,
  playOnSelectProgress,
  playOnSelectStart,
};
