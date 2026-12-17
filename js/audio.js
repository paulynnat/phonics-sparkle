/**
 * Play recorded clips. One AudioContext, started from a tap, so a pause
 * between clips still works on iOS Safari. No speech synthesis.
 */

import { asset } from "./assets.js";

let ctx = null;
let token = 0;
let currentSource = null;
let elementNode = null;
const rawCache = new Map();
const decoded = new Map();
const decoding = new Map();

function phase(name) {
  if (typeof document !== "undefined") document.documentElement.dataset.audio = name;
}

function currentNavigator() {
  return typeof navigator !== "undefined" ? navigator : undefined;
}

/** iPhone Silent Mode mutes the ambient session. Playback is the media session. */
export function usePlaybackSession(nav = currentNavigator()) {
  try {
    if (nav && "audioSession" in nav && nav.audioSession) {
      nav.audioSession.type = "playback";
    }
  } catch {
    /* the setter can throw; playback still continues */
  }
}

function isIosSafari(nav) {
  const ua = String(nav.userAgent || "");
  const touchMac = nav.platform === "MacIntel" && Number(nav.maxTouchPoints) > 1;
  const ios = /iPad|iPhone|iPod/.test(ua) || touchMac;
  if (!ios || /CriOS|FxiOS|EdgiOS|OPiOS/.test(ua)) return false;
  return /Safari|WebKit/i.test(ua);
}

/** Older iOS Safari has no audioSession, so the audio element is the path that ignores Silent Mode. */
export function chooseEngine(nav = currentNavigator()) {
  if (nav && "audioSession" in nav && nav.audioSession) return "context";
  if (nav && isIosSafari(nav)) return "element";
  return "context";
}

export function primeAudio() {
  usePlaybackSession();
  if (chooseEngine() === "element") return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

async function ensureRunning() {
  usePlaybackSession();
  primeAudio();
  if (chooseEngine() === "element" || !ctx) return false;
  if (ctx.state !== "running") {
    let timer;
    try {
      await Promise.race([
        ctx.resume(),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error("resume-timeout")), 1500);
        }),
      ]);
    } catch {
      return false;
    } finally {
      clearTimeout(timer);
    }
  }
  return ctx.state === "running";
}

function halt() {
  const src = currentSource;
  currentSource = null;
  if (src) {
    try {
      src.stop();
    } catch {
      /* already stopped */
    }
  }
  if (elementNode) elementNode.pause();
}

export function stopAudio() {
  token += 1;
  halt();
  phase("idle");
}

function delay(ms, my) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(my === token), ms);
  });
}

function warm(url) {
  const full = asset(url);
  if (!rawCache.has(full)) {
    rawCache.set(
      full,
      fetch(full).then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.arrayBuffer();
      }),
    );
  }
  return rawCache.get(full).catch((error) => {
    rawCache.delete(full);
    throw error;
  });
}

export function prefetch(urls) {
  for (const url of urls) warm(url).catch(() => {});
}

async function bufferFor(url) {
  const full = asset(url);
  if (decoded.has(full)) return decoded.get(full);
  if (!decoding.has(full)) {
    decoding.set(
      full,
      (async () => {
        try {
          const bytes = await warm(url);
          const running = await ensureRunning();
          if (!running || !ctx) throw new Error("no-context");
          const audioBuf = await ctx.decodeAudioData(bytes.slice(0));
          decoded.set(full, audioBuf);
          return audioBuf;
        } catch (error) {
          decoding.delete(full);
          throw error;
        }
      })(),
    );
  }
  return decoding.get(full);
}

function playBuffer(buf, my) {
  return new Promise((resolve) => {
    if (my !== token || !ctx) return resolve("cancelled");
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    currentSource = src;
    src.onended = () => {
      if (currentSource === src) currentSource = null;
      resolve(my === token ? "played" : "cancelled");
    };
    try {
      usePlaybackSession();
      src.start();
    } catch {
      resolve(my === token ? "failed" : "cancelled");
    }
  });
}

function element() {
  if (!elementNode) {
    elementNode = new Audio();
    elementNode.preload = "auto";
    elementNode.playsInline = true;
    elementNode.setAttribute("playsinline", "");
  }
  return elementNode;
}

function playElement(url, my) {
  const node = element();
  node.src = asset(url);
  return new Promise((resolve) => {
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      node.removeEventListener("ended", onEnded);
      node.removeEventListener("error", onError);
      resolve(result);
    };
    const onEnded = () => finish(my === token ? "played" : "cancelled");
    const onError = () => finish(my === token ? "failed" : "cancelled");
    node.addEventListener("ended", onEnded);
    node.addEventListener("error", onError);
    usePlaybackSession();
    node.play().then(
      () => {
        if (my !== token) finish("cancelled");
      },
      (error) => {
        const blocked = error && error.name === "NotAllowedError";
        finish(my !== token ? "cancelled" : blocked ? "blocked" : "failed");
      },
    );
  });
}

async function playOne(url, my) {
  usePlaybackSession();
  if (chooseEngine() === "element") return playElement(url, my);
  try {
    const buf = await bufferFor(url);
    if (my !== token) return "cancelled";
    const running = await ensureRunning();
    if (!running) return playElement(url, my);
    return await playBuffer(buf, my);
  } catch {
    if (my !== token) return "cancelled";
    return playElement(url, my);
  }
}

export async function playSteps(steps, onStep) {
  const my = ++token;
  halt();
  primeAudio();
  phase("playing");
  for (const step of steps) {
    if (my !== token) return "cancelled";
    onStep?.(step.id);
    const result = await playOne(step.url, my);
    if (result !== "played") {
      if (my === token) {
        onStep?.("");
        phase(result === "blocked" ? "blocked" : "idle");
      }
      return result;
    }
    if (step.pause) {
      const still = await delay(step.pause, my);
      if (!still) return "cancelled";
    }
  }
  if (my !== token) return "cancelled";
  onStep?.("");
  phase("idle");
  return "played";
}
