import { playSteps, prefetch, primeAudio, stopAudio } from "./audio.js";
import { BOOKS, loadBook, meetSteps, sharedAudio, unitAudio } from "./books.js";
import { UI, esc } from "./copy.js";
import { buildRound, buildTokenRound } from "./game.js";
import { markStar, starsFor } from "./stars.js";
import { createBrowserRecorder } from "./recorder.js";
import { parseLaunch, settleLaunch } from "./launch.js";
import { renderApp } from "./views.js";

const app = document.querySelector("#app");
const live = document.querySelector("#live");
const loaded = {};
const recorder = createBrowserRecorder();
recorder.subscribe(() => paintTake());

function activeBook() {
  return BOOKS[state.book] || null;
}

function unitsFor(id) {
  return loaded[id] || [];
}
const welcomeKey = "sparkle-b1-welcome";

let routeKey = "";
let booted = false;
let keepAudioOnce = false;
let uiRun = 0;
let gameRound = 0;
let activeRound = null;
let welcomed = false;

try {
  welcomed = sessionStorage.getItem(welcomeKey) === "1";
} catch {
  welcomed = false;
}

const state = {
  screen: "home",
  book: "prek",
  unit: null,
  message: "",
  focus: false,
};

function announce(text) {
  if (!live || !text) return;
  live.textContent = "";
  live.textContent = text;
}

function markWelcomed() {
  welcomed = true;
  try {
    sessionStorage.setItem(welcomeKey, "1");
  } catch {
    /* private mode */
  }
}

function model() {
  const meta = activeBook();
  return {
    ...state,
    units: unitsFor(state.book),
    bookMeta: meta,
    stars: meta ? starsFor(localStorage, meta.id) : [],
  };
}

function urlsFor(unit) {
  const meta = activeBook();
  const audio = unitAudio(meta, unit);
  const shared = sharedAudio(meta);
  return [audio.letter, ...audio.words.map((word) => word.file), audio.prompt, audio.game, shared.got, shared.nearly];
}

function syncFromUrl() {
  const parsed = parseLaunch(location.search);
  const launch = settleLaunch(parsed, unitsFor(parsed.book));
  const key = `${launch.screen}:${launch.book}:${launch.unitData ? launch.unitData.unit : ""}`;
  const changed = key !== routeKey;
  routeKey = key;
  state.screen = launch.screen;
  state.book = launch.book;
  state.unit = launch.unitData;
  state.message = launch.screen === "missing" ? UI.missing : launch.message || "";
  if (!changed) return;
  recorder.discard();
  if (keepAudioOnce) keepAudioOnce = false;
  else stopAudio();
  uiRun += 1;
  gameRound = 0;
  activeRound = null;
  state.focus = booted;
  booted = true;
}

function render() {
  app.innerHTML = renderApp(model());
  const title = app.querySelector("h1");
  const heading = title ? title.textContent.replace(/\s+/g, " ").trim() : UI.appName;
  document.title = !heading || heading === UI.appName ? UI.appName : `${heading} · ${UI.appName}`;
  if (state.focus && title) {
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
    state.focus = false;
  }
  const meta = activeBook();
  document.documentElement.dataset.book = meta ? meta.id : "";
  if (state.screen === "unit" && state.unit && meta) prefetch(urlsFor(state.unit));
  else if (state.screen === "home" && meta) prefetch([sharedAudio(meta).welcome]);
  paintTake();
  const said = state.screen === "unit" && state.unit ? state.unit.letter : heading;
  if (said) announce(said);
}

function navigate(search, options = {}) {
  keepAudioOnce = Boolean(options.keepAudio);
  const url = new URL(location.href);
  url.search = search ? `?${String(search).replace(/^\?/, "")}` : "";
  url.hash = "";
  history.pushState(null, "", url);
  syncFromUrl();
  render();
}

function setSpeaking(id) {
  document.querySelectorAll("[data-say]").forEach((el) => {
    const on = Boolean(id) && el.dataset.say === id;
    el.classList.toggle("is-speaking", on);
    el.classList.toggle("lit", on && el.classList.contains("pic-card"));
  });
}

function setPlaying(on) {
  const button = document.querySelector("[data-act=play]");
  if (!button) return;
  button.textContent = on ? UI.playing : UI.play;
  button.setAttribute("aria-busy", on ? "true" : "false");
}

function setStatus(text) {
  const el = document.querySelector("[data-status]");
  if (el) el.textContent = text || "";
}

function setFindStatus(text) {
  const el = document.querySelector("[data-find-status]");
  if (el) el.textContent = text || UI.findLead;
}

function hideGrown() {
  const again = document.querySelector("[data-act=replay]");
  if (again) again.hidden = true;
}

function revealGrown() {
  const again = document.querySelector("[data-act=replay]");
  if (again) again.hidden = true;
  announce(UI.wasClear);
}

function quietChild() {
  recorder.interrupt();
  paintTake();
}

function paintTake() {
  const snap = recorder.snapshot();
  const rec = document.querySelector("[data-act=record]");
  const hear = document.querySelector("[data-act=hear-self]");
  const note = document.querySelector("[data-mic-note]");
  if (note) {
    note.hidden = snap.supported && !note.dataset.denied;
    if (!snap.supported) note.textContent = UI.micNote;
  }
  if (!rec) return;
  rec.hidden = !snap.supported;
  rec.textContent = snap.recording ? UI.stop : UI.record;
  rec.classList.toggle("is-recording", snap.recording);
  rec.setAttribute("aria-pressed", snap.recording ? "true" : "false");
  const hint = document.querySelector("[data-hear-hint]");
  if (hint) hint.hidden = !snap.supported || snap.hasTake;
  if (!hear) return;
  hear.hidden = !snap.supported;
  const ready = snap.supported && snap.hasTake && !snap.recording;
  hear.disabled = !ready;
  hear.setAttribute("aria-disabled", ready ? "false" : "true");
  hear.textContent = snap.playing ? UI.stop : UI.hearSelf;
  hear.setAttribute("aria-pressed", snap.playing ? "true" : "false");
}

function showMicNote() {
  const note = document.querySelector("[data-mic-note]");
  if (!note) return;
  note.dataset.denied = "1";
  note.hidden = false;
  note.textContent = UI.micNote;
}

function clearTiles() {
  const box = document.querySelector("[data-tiles]");
  if (box) box.innerHTML = "";
  activeRound = null;
}

function lockTiles(locked) {
  document.querySelectorAll("[data-act=tile]").forEach((tile) => {
    tile.disabled = locked;
  });
}

function renderTiles(round) {
  const box = document.querySelector("[data-tiles]");
  if (!box) return;
  box.innerHTML = round.tiles
    .map((tile) => {
      const label = String(tile.glyph).length > 1
        ? tile.glyph
        : tile.glyph === tile.letter
          ? `${UI.capital} ${tile.letter}`
          : `${UI.lower} ${tile.glyph}`;
      const wide = String(tile.glyph).length > 1 ? " token" : "";
      return `<button type="button" class="tile${wide}" data-act="tile" data-letter="${esc(tile.letter)}" aria-label="${esc(label)}"><span aria-hidden="true">${esc(tile.glyph)}</span></button>`;
    })
    .join("");
  const nav = document.querySelector(".nav");
  const limit = nav ? nav.getBoundingClientRect().top : window.innerHeight;
  if (box.getBoundingClientRect().bottom > limit - 8) {
    box.scrollIntoView({ block: "end", behavior: "smooth" });
  }
}

let moodTimer = 0;

function setMood(name) {
  document.documentElement.dataset.mood = name;
  window.clearTimeout(moodTimer);
  moodTimer = window.setTimeout(() => {
    if (document.documentElement.dataset.mood === name) delete document.documentElement.dataset.mood;
  }, name === "happy" ? 1400 : 900);
}

function burst() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelector(".burst")?.remove();
  const layer = document.createElement("div");
  layer.className = "burst";
  layer.setAttribute("aria-hidden", "true");
  const colours = ["#f3921f", "#e86b5c", "#f0c14a", "#146b34", "#e7c6f2"];
  for (let i = 0; i < 18; i += 1) {
    const bit = document.createElement("span");
    bit.textContent = i % 2 === 0 ? "✦" : "★";
    bit.style.color = colours[i % colours.length];
    bit.style.left = `${18 + Math.random() * 64}%`;
    bit.style.setProperty("--dx", `${Math.round(Math.random() * 280 - 140)}px`);
    bit.style.setProperty("--dy", `${Math.round(-70 - Math.random() * 200)}px`);
    layer.appendChild(bit);
  }
  document.body.appendChild(layer);
  window.setTimeout(() => layer.remove(), 1200);
}

function cheer() {
  setMood("happy");
  burst();
}

function encourage() {
  setMood("nearly");
}

function markTab(id) {
  document.querySelectorAll(".nav button").forEach((button) => {
    if (button.dataset.tab === id) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
}

async function runMeet() {
  const unit = state.unit;
  if (!unit) return;
  const my = ++uiRun;
  quietChild();
  setPlaying(true);
  setStatus("");
  hideGrown();
  const result = await playSteps(meetSteps(activeBook(), unit), (id) => {
    if (my === uiRun) setSpeaking(id);
  });
  if (my !== uiRun) return;
  setPlaying(false);
  setSpeaking("");
  if (result === "played") revealGrown();
  else if (result !== "cancelled") setStatus(UI.tryPlay);
}

async function hearOne(id, url) {
  const my = ++uiRun;
  quietChild();
  setPlaying(false);
  const result = await playSteps([{ id, url, pause: 0 }], (stepId) => {
    if (my === uiRun) setSpeaking(stepId);
  });
  if (my !== uiRun) return;
  setSpeaking("");
  if (result === "blocked" || result === "failed") setStatus(UI.tryPlay);
}

function openUnit(unitNumber) {
  if (!Number.isInteger(unitNumber) || unitNumber < 1) return;
  markWelcomed();
  navigate(`book=${state.book}&unit=${unitNumber}`, { keepAudio: true });
  if (state.screen === "unit" && state.unit) void runMeet();
}

async function onNearly() {
  const my = ++uiRun;
  quietChild();
  setPlaying(false);
  encourage();
  announce(UI.nearly);
  const result = await playSteps([{ id: "nearly", url: sharedAudio(activeBook()).nearly, pause: 0 }]);
  if (my !== uiRun || result === "cancelled") return;
  const again = document.querySelector("[data-act=replay]");
  if (again) {
    again.hidden = false;
    again.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
}

async function onAsk() {
  const unit = state.unit;
  if (!unit) return;
  const my = ++uiRun;
  quietChild();
  setPlaying(false);
  const meta = activeBook();
  const round = meta.kind === "letter" ? buildRound(unitsFor(meta.id), unit.unit, gameRound) : buildTokenRound(unitsFor(meta.id), unit.unit, gameRound);
  gameRound += 1;
  if (!round) return;
  clearTiles();
  const ask = document.querySelector("[data-act=ask]");
  if (ask) ask.textContent = UI.findIt;
  setFindStatus(UI.listen);
  announce(UI.listen);
  const result = await playSteps([{ id: "ask", url: unitAudio(meta, unit).game, pause: 0 }]);
  if (my !== uiRun) return;
  if (result !== "played") {
    setFindStatus(UI.tryPlay);
    return;
  }
  activeRound = round;
  renderTiles(round);
  lockTiles(false);
  setFindStatus(meta.findLead);
}

async function onTile(button) {
  if (!activeRound || button.disabled) return;
  quietChild();
  const letter = button.dataset.letter;
  const my = ++uiRun;
  lockTiles(true);
  if (letter !== activeRound.target) {
    button.classList.add("is-soft");
    encourage();
    announce(UI.nearly);
    await playSteps([{ id: "nearly", url: sharedAudio(activeBook()).nearly, pause: 0 }]);
    if (my !== uiRun) return;
    button.classList.remove("is-soft");
    lockTiles(false);
    return;
  }
  button.classList.add("is-sparkle");
  const ask = document.querySelector("[data-act=ask]");
  if (ask) ask.textContent = UI.again;
  cheer();
  announce(UI.got);
  await playSteps([{ id: "got", url: sharedAudio(activeBook()).got, pause: 0 }]);
}

app.addEventListener("click", (event) => {
  const el = event.target.closest("[data-act]");
  if (!el || !app.contains(el)) return;
  primeAudio();
  const act = el.dataset.act;
  if (act === "nav") navigate(el.hasAttribute("data-to") ? el.dataset.to : "book=prek");
  else if (act === "open") openUnit(Number(el.dataset.unit));
  else if (act === "welcome") {
    markWelcomed();
    quietChild();
    void playSteps([{ id: "welcome", url: sharedAudio(activeBook()).welcome, pause: 0 }]);
  } else if (act === "play" || act === "replay") void runMeet();
  else if (act === "record") void onRecord();
  else if (act === "hear-self") onHearSelf();
  else if (act === "hear-letter" && state.unit) void hearOne("letter", unitAudio(activeBook(), state.unit).letter);
  else if (act === "hear-word" && state.unit) {
    const index = Number(el.dataset.index);
    const word = unitAudio(activeBook(), state.unit).words[index];
    if (word) void hearOne(`word-${index}`, word.file);
  } else if (act === "got") {
    const my = ++uiRun;
    quietChild();
    setPlaying(false);
    if (state.book && state.unit) {
      markStar(localStorage, state.book, state.unit.unit);
      document.querySelector(`[data-star="${state.unit.unit}"]`)?.classList.add("done");
    }
    cheer();
    announce(UI.got);
    void playSteps([{ id: "got", url: sharedAudio(activeBook()).got, pause: 0 }]).then(() => {
      if (my === uiRun) setSpeaking("");
    });
  } else if (act === "nearly") void onNearly();
  else if (act === "ask") void onAsk();
  else if (act === "tile") void onTile(el);
  else if (act === "top") {
    markTab("meet");
    app.querySelector(".letter-hit")?.scrollIntoView({ block: "start", behavior: "smooth" });
  } else if (act === "jump") {
    markTab("find");
    document.getElementById("find")?.scrollIntoView({ block: "start", behavior: "smooth" });
  }
});

function typingField(node) {
  const tag = node && node.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

window.addEventListener("keydown", (event) => {
  if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
  if (typingField(event.target) || state.screen !== "unit") return;
  if (/^[a-zA-Z]$/.test(event.key)) {
    const tile = document.querySelector(`[data-act="tile"][data-letter="${event.key.toUpperCase()}"]`);
    if (!tile || tile.disabled) return;
    event.preventDefault();
    primeAudio();
    tile.focus();
    void onTile(tile);
    return;
  }
  if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
    const tiles = [...document.querySelectorAll("[data-act=tile]")];
    if (!tiles.length) return;
    const current = tiles.indexOf(document.activeElement);
    const step = event.key === "ArrowRight" ? 1 : -1;
    const next = tiles[(current + step + tiles.length) % tiles.length];
    event.preventDefault();
    next.focus();
    return;
  }
  const tag = event.target && event.target.tagName;
  if (tag === "BUTTON" || tag === "SUMMARY" || tag === "A") return;
  if (event.key === " " || event.key === "Enter") {
    event.preventDefault();
    primeAudio();
    void runMeet();
  }
});

async function onRecord() {
  if (recorder.snapshot().recording) {
    recorder.stop();
    paintTake();
    return;
  }
  stopAudio();
  uiRun += 1;
  setPlaying(false);
  setSpeaking("");
  const result = await recorder.start();
  if (!result.ok) showMicNote();
  paintTake();
}

function onHearSelf() {
  if (recorder.snapshot().playing) {
    recorder.stopPlayback();
    paintTake();
    return;
  }
  stopAudio();
  uiRun += 1;
  setPlaying(false);
  setSpeaking("");
  recorder.interrupt();
  recorder.play();
  paintTake();
}

window.addEventListener("pagehide", () => {
  recorder.discard();
});

window.addEventListener("popstate", () => {
  keepAudioOnce = false;
  syncFromUrl();
  render();
});

async function boot() {
  try {
    await Promise.all(
      Object.values(BOOKS).map(async (item) => {
        loaded[item.id] = await loadBook(item);
      }),
    );
  } catch {
    app.innerHTML = `<p class="boot">${esc(UI.loadError)}</p>`;
    return;
  }
  syncFromUrl();
  render();
  if ("serviceWorker" in navigator) {
    let hadController = Boolean(navigator.serviceWorker.controller);
    let refreshing = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController) {
        hadController = true;
        return;
      }
      if (refreshing) return;
      refreshing = true;
      location.reload();
    });
    navigator.serviceWorker
      .register(new URL("../sw.js", import.meta.url), { updateViaCache: "none" })
      .then((reg) => reg.update())
      .catch(() => {});
  }
}

boot();
