import { requestJson } from "./api.js";

// The user's editor playback choices, stored on the server so that they follow the user.
// Until they load, the editor behaves as if every choice is off.
const DEFAULT_PLAYBACK_PREFERENCES = Object.freeze({ playOnSelect: false });

function normalizePlaybackPreferences(value) {
  return { playOnSelect: value?.playOnSelect === true };
}

async function loadPlaybackPreferences(signal) {
  return normalizePlaybackPreferences(
    await requestJson("/preferences/playback", signal ? { signal } : undefined));
}

async function savePlaybackPreferences(preferences) {
  return normalizePlaybackPreferences(await requestJson("/preferences/playback", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(normalizePlaybackPreferences(preferences)),
  }));
}

export { DEFAULT_PLAYBACK_PREFERENCES, loadPlaybackPreferences, normalizePlaybackPreferences, savePlaybackPreferences };
