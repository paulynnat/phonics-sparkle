import assert from "node:assert/strict";
import test from "node:test";
import { chooseEngine, usePlaybackSession } from "../js/audio.js";

const IPHONE_SAFARI =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 15_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.6 Mobile/15E148 Safari/604.1";
const IPAD_SAFARI =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Safari/605.1.15";
const DESKTOP =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

test("navigator.audioSession.type is set to playback", () => {
  const session = { type: "ambient" };
  const nav = { audioSession: session, userAgent: IPHONE_SAFARI };
  usePlaybackSession(nav);
  assert.equal(nav.audioSession.type, "playback");
  assert.equal(session.type, "playback");
});

test("a throwing audio session does not stop playback setup", () => {
  const nav = {
    get audioSession() {
      return {
        set type(_) {
          throw new Error("unavailable");
        },
      };
    },
  };
  assert.equal("audioSession" in nav, true);
  assert.doesNotThrow(() => usePlaybackSession(nav));
});

test("older iOS Safari uses the audio element, and a session keeps the context", () => {
  const oldIphone = { userAgent: IPHONE_SAFARI, platform: "iPhone", maxTouchPoints: 5 };
  assert.equal("audioSession" in oldIphone, false);
  assert.equal(chooseEngine(oldIphone), "element");

  const oldIpad = { userAgent: IPAD_SAFARI, platform: "MacIntel", maxTouchPoints: 5 };
  assert.equal(chooseEngine(oldIpad), "element");

  const withSession = { ...oldIphone, audioSession: { type: "ambient" } };
  assert.equal(chooseEngine(withSession), "context");
  usePlaybackSession(withSession);
  assert.equal(withSession.audioSession.type, "playback");

  assert.equal(chooseEngine({ userAgent: DESKTOP, platform: "Win32", maxTouchPoints: 0 }), "context");
  assert.equal(chooseEngine(undefined), "context");
});
