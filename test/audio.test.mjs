import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { MIME_CANDIDATES, RECORD_LIMIT_MS, createLocalRecorder, pickMimeType, recorderAvailable } from "../js/recorder.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function fakeStream() {
  const tracks = [{ stopped: false, stop() { this.stopped = true; } }];
  return { getTracks: () => tracks, tracks };
}

function fakeRecorderClass(supported) {
  class FakeRecorder {
    constructor(stream, options) {
      this.stream = stream;
      this.mimeType = options?.mimeType || "";
      this.state = "inactive";
      this.ondataavailable = null;
      this.onstop = null;
    }

    start() {
      this.state = "recording";
    }

    stop() {
      this.state = "inactive";
      this.ondataavailable?.({ data: { size: 8 } });
      this.onstop?.();
    }

    static isTypeSupported(type) {
      return supported(type);
    }
  }
  return FakeRecorder;
}

function harness(supported) {
  const revoked = [];
  const timers = [];
  const stream = fakeStream();
  const Recorder = fakeRecorderClass(supported);
  const recorder = createLocalRecorder({
    mediaDevices: {
      async getUserMedia() {
        return stream;
      },
    },
    MediaRecorder: Recorder,
    createObjectURL: () => `blob:take-${revoked.length + 1}`,
    revokeObjectURL: (url) => revoked.push(url),
    Blob: class {
      constructor(parts, options) {
        this.parts = parts;
        this.type = options?.type || "";
      }
    },
    Audio: class {
      constructor() {
        this.paused = true;
        this.ended = false;
        this.src = "";
      }

      setAttribute() {}

      play() {
        this.paused = false;
        return Promise.resolve();
      }

      pause() {
        this.paused = true;
      }
    },
    setTimeout: (fn, ms) => {
      timers.push({ fn, ms });
      return timers.length;
    },
    clearTimeout: () => {},
  });
  return { recorder, revoked, timers, stream };
}

test("MIME type prefers the first supported clip type, or the browser default", () => {
  assert.deepEqual(MIME_CANDIDATES[0], "audio/mp4");
  assert.equal(pickMimeType((type) => type === "audio/mp4" || type === "audio/webm"), "audio/mp4");
  assert.equal(pickMimeType((type) => type === "audio/webm;codecs=opus"), "audio/webm;codecs=opus");
  assert.equal(pickMimeType(() => false), "");
  assert.equal(pickMimeType(null), "");
  assert.equal(RECORD_LIMIT_MS, 15000);
});

test("an unsupported recorder fails calmly and does not ask for the microphone", async () => {
  let asked = false;
  const recorder = createLocalRecorder({
    mediaDevices: {
      async getUserMedia() {
        asked = true;
        return fakeStream();
      },
    },
    MediaRecorder: undefined,
    createObjectURL: () => "blob:x",
    revokeObjectURL: () => {},
    Blob,
  });
  assert.equal(recorderAvailable({ getUserMedia() {} }, undefined), false);
  const result = await recorder.start();
  assert.equal(result.ok, false);
  assert.equal(result.reason, "unsupported");
  assert.equal(asked, false);
  assert.equal(recorder.snapshot().supported, false);
});

test("leaving the unit revokes the clip and stops the microphone", async () => {
  const { recorder, revoked, timers, stream } = harness((type) => type === "audio/webm");
  const started = await recorder.start();
  assert.equal(started.ok, true);
  assert.equal(started.mime, "audio/webm");
  assert.equal(timers[0].ms, 15000);
  assert.equal(recorder.snapshot().recording, true);
  recorder.stop();
  assert.equal(stream.tracks[0].stopped, true);
  assert.equal(recorder.snapshot().hasTake, true);
  assert.equal(recorder.play(), true);
  assert.equal(revoked.length, 0);
  const before = recorder.snapshot();
  assert.equal(before.playing, true);
  recorder.discard();
  assert.equal(revoked.length, 1);
  assert.equal(recorder.snapshot().hasTake, false);
  assert.equal(recorder.snapshot().playing, false);
  assert.equal(recorder.snapshot().recording, false);
});

test("the recorder never stores or uploads a take", () => {
  const text = fs.readFileSync(path.join(root, "js/recorder.js"), "utf8");
  assert.equal(/localStorage|indexedDB|XMLHttpRequest|\bfetch\(/.test(text), false);
});
