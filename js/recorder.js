/** A take stays in memory only. Nothing is uploaded or written to storage. */

export const RECORD_LIMIT_MS = 15000;

export const MIME_CANDIDATES = [
  "audio/mp4",
  "audio/mp4;codecs=mp4a.40.2",
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/ogg;codecs=opus",
];

export function pickMimeType(isTypeSupported) {
  if (typeof isTypeSupported !== "function") return "";
  for (const type of MIME_CANDIDATES) {
    let ok = false;
    try {
      ok = Boolean(isTypeSupported(type));
    } catch {
      ok = false;
    }
    if (ok) return type;
  }
  return "";
}

export function recorderAvailable(mediaDevices, Recorder) {
  return Boolean(mediaDevices && typeof mediaDevices.getUserMedia === "function" && typeof Recorder === "function");
}

export function createLocalRecorder(deps) {
  const mediaDevices = deps.mediaDevices;
  const Recorder = deps.MediaRecorder;
  const createUrl = deps.createObjectURL;
  const revoke = deps.revokeObjectURL || (() => {});
  const setTimer = deps.setTimeout || setTimeout;
  const clearTimer = deps.clearTimeout || clearTimeout;
  const AudioEl = deps.Audio;

  let stream = null;
  let recorder = null;
  let chunks = [];
  let blob = null;
  let url = "";
  let player = null;
  let timer = 0;
  let drop = false;
  const listeners = new Set();
  const revoked = [];

  function snapshot() {
    return {
      supported: recorderAvailable(mediaDevices, Recorder),
      recording: Boolean(recorder && recorder.state === "recording"),
      hasTake: Boolean(blob),
      playing: Boolean(player && !player.paused && !player.ended),
    };
  }

  function notify() {
    const state = snapshot();
    for (const fn of listeners) fn(state);
    return state;
  }

  function stopTracks(current = stream) {
    if (!current || typeof current.getTracks !== "function") return 0;
    let count = 0;
    for (const track of current.getTracks()) {
      try {
        track.stop();
        count += 1;
      } catch {
        /* already stopped */
      }
    }
    if (current === stream) stream = null;
    return count;
  }

  function revokeUrl() {
    if (!url) return;
    const gone = url;
    url = "";
    try {
      revoke(gone);
    } catch {
      /* ignore */
    }
    revoked.push(gone);
  }

  function stopPlayback() {
    if (player) {
      try {
        player.pause();
      } catch {
        /* ignore */
      }
      try {
        player.src = "";
      } catch {
        /* ignore */
      }
      player = null;
    }
    revokeUrl();
    return notify();
  }

  function discard() {
    drop = true;
    clearTimer(timer);
    timer = 0;
    if (recorder && recorder.state !== "inactive") {
      try {
        recorder.stop();
      } catch {
        /* ignore */
      }
    }
    recorder = null;
    chunks = [];
    stopTracks();
    stopPlayback();
    blob = null;
    revokeUrl();
    drop = false;
    return notify();
  }

  function stop() {
    clearTimer(timer);
    timer = 0;
    if (!recorder || recorder.state === "inactive") {
      stopTracks();
      return notify();
    }
    try {
      recorder.stop();
    } catch {
      stopTracks();
      recorder = null;
    }
    return snapshot();
  }

  function interrupt() {
    clearTimer(timer);
    timer = 0;
    if (recorder && recorder.state !== "inactive") {
      drop = true;
      try {
        recorder.stop();
      } catch {
        stopTracks();
        recorder = null;
        drop = false;
      }
    } else {
      stopTracks();
    }
    stopPlayback();
    return notify();
  }

  async function start() {
    if (!recorderAvailable(mediaDevices, Recorder)) return { ok: false, reason: "unsupported" };
    stopPlayback();
    if (recorder && recorder.state === "recording") stop();
    blob = null;
    revokeUrl();
    let nextStream;
    try {
      nextStream = await mediaDevices.getUserMedia({ audio: true });
    } catch {
      stopTracks();
      notify();
      return { ok: false, reason: "denied" };
    }
    stream = nextStream;
    chunks = [];
    drop = false;
    const mime = pickMimeType(typeof Recorder.isTypeSupported === "function" ? (type) => Recorder.isTypeSupported(type) : null);
    try {
      recorder = mime ? new Recorder(stream, { mimeType: mime }) : new Recorder(stream);
    } catch {
      try {
        recorder = new Recorder(stream);
      } catch {
        stopTracks();
        notify();
        return { ok: false, reason: "unsupported" };
      }
    }
    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size) chunks.push(event.data);
    };
    recorder.onstop = () => {
      const live = stream;
      stopTracks(live);
      const type = (recorder && recorder.mimeType) || mime;
      recorder = null;
      if (!drop && chunks.length) blob = new deps.Blob(chunks, type ? { type } : undefined);
      chunks = [];
      drop = false;
      notify();
    };
    try {
      recorder.start();
    } catch {
      stopTracks();
      recorder = null;
      notify();
      return { ok: false, reason: "unsupported" };
    }
    timer = setTimer(() => {
      stop();
    }, RECORD_LIMIT_MS);
    notify();
    return { ok: true, mime };
  }

  function play() {
    if (!blob || !AudioEl) return false;
    stopPlayback();
    url = createUrl(blob);
    player = new AudioEl();
    if ("playsInline" in player) player.playsInline = true;
    if (typeof player.setAttribute === "function") player.setAttribute("playsinline", "");
    player.src = url;
    player.onended = () => {
      stopPlayback();
    };
    const pending = player.play();
    if (pending && typeof pending.catch === "function") pending.catch(() => stopPlayback());
    notify();
    return true;
  }

  return {
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    snapshot,
    start,
    stop,
    play,
    stopPlayback,
    interrupt,
    discard,
    revoked: () => revoked.slice(),
  };
}

export function createBrowserRecorder() {
  return createLocalRecorder({
    mediaDevices: typeof navigator !== "undefined" ? navigator.mediaDevices : undefined,
    MediaRecorder: typeof MediaRecorder !== "undefined" ? MediaRecorder : undefined,
    createObjectURL: (blob) => URL.createObjectURL(blob),
    revokeObjectURL: (url) => URL.revokeObjectURL(url),
    Blob: typeof Blob !== "undefined" ? Blob : undefined,
    Audio: typeof Audio !== "undefined" ? Audio : undefined,
  });
}
