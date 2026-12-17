import { asset } from "./assets.js";
import { BOOKS, unitAudio } from "./books.js";
import { UI, esc } from "./copy.js";
import { oriSvg } from "./icons.js";

function pair(unit) {
  const upper = unit.letter[0];
  const lower = unit.letter[1] || upper.toLowerCase();
  return { upper, lower };
}

function shell(model, body, withNav) {
  const pills =
    model.screen === "unit" && model.unit
      ? `<span class="unit-pill">${esc(UI.unitWord)} ${model.unit.unit}</span><span class="letter-pill">${esc(model.unit.letter)}</span>`
      : `<span class="unit-pill">${esc(UI.bookShort)}</span>`;
  const nav = withNav
    ? `<nav class="nav" aria-label="${esc(UI.navLabel)}">
        <button type="button" data-act="nav" data-to="book=prek" data-tab="letters">${esc(UI.letters)}</button>
        <button type="button" data-act="top" data-tab="meet" aria-current="page">${esc(UI.meetTab)}</button>
        <button type="button" data-act="jump" data-tab="find">${esc(UI.findTab)}</button>
      </nav>`
    : "";
  return `<div class="shell${withNav ? " has-nav" : ""}">
    <header class="top">
      <button type="button" class="brand" data-act="nav" data-to="book=prek">${oriSvg()}<span>${esc(UI.appName)}</span></button>
      ${pills}
    </header>
    <main>${body}</main>
    ${nav}
  </div>`;
}

function home(model) {
  const keys = model.units
    .map((unit) => {
      const faces = pair(unit);
      return `<button type="button" class="letter-key" data-act="open" data-unit="${unit.unit}" aria-label="${esc(UI.hearLetter)} ${esc(faces.upper)} ${esc(faces.lower)}"><span class="cap">${esc(faces.upper)}</span><span>${esc(faces.lower)}</span></button>`;
    })
    .join("");
  return `<section class="screen hero" data-screen="home">
    <p class="eyebrow">${esc(UI.book)}</p>
    <h1>${esc(UI.appName)}</h1>
    <p class="lead">${esc(UI.homeLead)}</p>
    <button type="button" class="big-choice" data-act="welcome">${oriSvg()}<span>${esc(UI.hearOri)}</span></button>
    <h2>${esc(UI.letters)}</h2>
    <div class="letter-grid">${keys}</div>
  </section>`;
}

function unitScreen(model) {
  const unit = model.unit;
  const meta = model.bookMeta || BOOKS.prek;
  const audio = unitAudio(meta, unit);
  const faces = pair(unit);
  const pictures = audio.words
    .map(
      (word, index) => `<button type="button" class="pic-card with-word" data-act="hear-word" data-index="${index}" data-say="word-${index}">
        <img src="${asset(word.picture)}" alt="">
        <span class="word">${esc(word.word)}</span>
      </button>`,
    )
    .join("");
  return `<section class="screen unit-screen" data-screen="unit" data-unit="${unit.unit}">
    <div class="stage">
      <div class="stage-letter">
        <h1 class="letter-title">
          <button type="button" class="letter-hit" data-act="hear-letter" data-say="letter" aria-label="${esc(UI.hearLetter)} ${esc(faces.upper)} ${esc(faces.lower)}">
            <span class="cap">${esc(faces.upper)}</span><span>${esc(faces.lower)}</span>
          </button>
        </h1>
      </div>
      <div class="stage-words">
        <div class="pic-row">${pictures}</div>
        <p class="hint" data-say="prompt">${esc(UI.sayWith)}</p>
        <p class="status" data-status></p>
      </div>
    </div>
    <div class="stage-actions">
      <div class="actions">
        <button type="button" class="btn btn-green btn-play" data-act="play">${esc(UI.play)}</button>
      </div>
    </div>
    <div class="say-back">
      <div class="say-child">
        <p class="say-kicker">${esc(UI.yourTurn)}</p>
        <p class="say-title">${esc(UI.sayBack)}</p>
        <div class="actions say-actions">
          <button type="button" class="btn btn-green" data-act="record" aria-pressed="false">${esc(UI.record)}</button>
          <button type="button" class="btn btn-quiet" data-act="hear-self" hidden>${esc(UI.hearSelf)}</button>
        </div>
        <p class="mic-note" data-mic-note hidden></p>
      </div>
      <div class="say-grown">
        <p class="quiet">${esc(UI.grownCue)}</p>
        <div class="actions">
          <button type="button" class="btn btn-green" data-act="got">${esc(UI.got)}</button>
          <button type="button" class="btn btn-quiet" data-act="nearly">${esc(UI.nearly)}</button>
          <button type="button" class="btn btn-orange" data-act="replay" hidden>${esc(UI.listenAgain)}</button>
        </div>
      </div>
    </div>
    <details class="grown">
      <summary>${esc(UI.forGrown)}</summary>
      <p>${esc(UI.grownNote)}</p>
    </details>
    <section id="find" class="game">
      <div class="game-bar">
        <div>
          <h2>${esc(UI.findTitle)}</h2>
          <div class="talk-row">
            ${oriSvg()}
            <p data-find-status>${esc(UI.findLead)}</p>
          </div>
        </div>
        <button type="button" class="btn btn-green" data-act="ask">${esc(UI.findIt)}</button>
      </div>
      <div class="tiles" data-tiles></div>
    </section>
  </section>`;
}

function messageScreen(model) {
  return `<section class="screen" data-screen="${esc(model.screen)}">
    <h1>${esc(UI.appName)}</h1>
    <p class="lead">${esc(model.message || UI.laterBook)}</p>
    <button type="button" class="btn btn-green" data-act="nav" data-to="book=prek">${esc(UI.back)}</button>
  </section>`;
}

export function renderApp(model) {
  if (model.screen === "home") return shell(model, home(model), false);
  if (model.screen === "unit" && model.unit) return shell(model, unitScreen(model), true);
  return shell(model, messageScreen(model), false);
}
