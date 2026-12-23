import { asset } from "./assets.js";
import { BOOKS, unitAudio, unitToken } from "./books.js";
import { UI, esc } from "./copy.js";
import { oriSvg } from "./icons.js";

const STAR = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2l2.9 6.1 6.7.8-4.9 4.6 1.3 6.6L12 17.1 6 20.3l1.3-6.6L2.4 9.1l6.7-.8z"/></svg>`;

function pair(unit) {
  const upper = unit.letter[0];
  const lower = unit.letter[1] || upper.toLowerCase();
  return { upper, lower };
}

function tokenFace(unit) {
  if (unit.letter) {
    const faces = pair(unit);
    return `<span class="cap">${esc(faces.upper)}</span><span>${esc(faces.lower)}</span>`;
  }
  return `<span class="fam">${esc(unitToken(unit))}</span>`;
}

function hearLabel(book, unit) {
  if (unit.letter) {
    const faces = pair(unit);
    return `${UI.hearLetter} ${faces.upper} ${faces.lower}`;
  }
  if (unit.family) return `Hear the family ${unit.family}`;
  return `Hear the pattern ${unit.pattern}`;
}

function stars(model) {
  if (model.screen !== "unit" || !model.bookMeta) return "";
  const done = new Set(model.stars || []);
  const total = (model.units || []).length;
  const marks = (model.units || [])
    .map((unit) => {
      const cls = ["pu"];
      if (done.has(unit.unit)) cls.push("done");
      if (unit.unit === model.unit.unit) cls.push("cur");
      return `<span class="${cls.join(" ")}" data-star="${unit.unit}" title="${esc(UI.unitWord)} ${unit.unit}">${STAR}</span>`;
    })
    .join("");
  return `<div class="unit-progress" role="img" aria-label="${done.size} of ${total} done">${marks}</div>`;
}

function shell(model, body, withNav) {
  const meta = model.bookMeta;
  const homeTo = model.screen === "unit" && meta ? `book=${meta.id}` : "";
  const pills =
    model.screen === "unit" && model.unit
      ? `${stars(model)}<span class="unit-pill">${esc(UI.unitWord)} ${model.unit.unit}</span><span class="letter-pill">${esc(unitToken(model.unit))}</span>`
      : `<span class="unit-pill">${esc(model.screen === "picker" ? UI.books : meta ? meta.short : UI.books)}</span>`;
  const nav = withNav
    ? `<nav class="nav" aria-label="${esc(UI.navLabel)}">
        <button type="button" data-act="nav" data-to="book=${meta.id}" data-tab="letters">${esc(meta.listLabel)}</button>
        <button type="button" data-act="top" data-tab="meet" aria-current="page">${esc(UI.meetTab)}</button>
        <button type="button" data-act="jump" data-tab="find">${esc(UI.findTab)}</button>
      </nav>`
    : "";
  return `<div class="shell${withNav ? " has-nav" : ""}">
    <header class="top">
      <button type="button" class="brand" data-act="nav" data-to="${homeTo}">${oriSvg()}<span>${esc(UI.appName)}</span></button>
      ${pills}
    </header>
    <main>${body}</main>
    ${nav}
  </div>`;
}

function home(model) {
  const meta = model.bookMeta;
  const keys = model.units
    .map((unit) => {
      const face = unit.letter ? `<span class="cap">${esc(pair(unit).upper)}</span><span>${esc(pair(unit).lower)}</span>` : `<span class="fam">${esc(unitToken(unit))}</span>`;
      return `<button type="button" class="letter-key" data-act="open" data-unit="${unit.unit}" aria-label="${esc(hearLabel(meta, unit))}">${face}</button>`;
    })
    .join("");
  return `<section class="screen hero" data-screen="home">
    <p class="eyebrow">${esc(meta.level)}</p>
    <h1>${esc(UI.appName)}</h1>
    <p class="lead">${esc(meta.homeLead || UI.homeLead)}</p>
    <button type="button" class="big-choice" data-act="welcome">${oriSvg()}<span>${esc(UI.hearOri)}</span></button>
    <h2>${esc(meta.listLabel)}</h2>
    <div class="letter-grid">${keys}</div>
    <button type="button" class="btn btn-quiet" data-act="nav" data-to="">${esc(UI.allBooks)}</button>
  </section>`;
}

function picker() {
  const cards = Object.values(BOOKS)
    .map(
      (book, index) => `<button type="button" class="book-card c${index + 1}" data-act="nav" data-to="book=${book.id}">
        <img class="cover" src="${asset(book.cover)}" alt="${esc(book.title)} front cover">
        <span class="nm">${esc(book.title)}</span>
        <span class="sub">${esc(book.level)}</span>
      </button>`,
    )
    .join("");
  return `<section class="screen hero" data-screen="picker">
    <p class="eyebrow">${esc(UI.chooseBook)}</p>
    <h1>${esc(UI.appName)}</h1>
    <p class="lead">${esc(UI.pickBook)}</p>
    <div class="book-grid">${cards}</div>
  </section>`;
}

function unitScreen(model) {
  const unit = model.unit;
  const meta = model.bookMeta || BOOKS.prek;
  const audio = unitAudio(meta, unit);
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
          <button type="button" class="letter-hit" data-act="hear-letter" data-say="letter" aria-label="${esc(hearLabel(meta, unit))}">
            ${tokenFace(unit)}
          </button>
        </h1>
      </div>
      <div class="stage-words">
        <div class="pic-row cols-${audio.words.length}">${pictures}</div>
        <p class="hint" data-say="prompt">${esc(UI.sayWith)}</p>
        <p class="status" data-status></p>
      </div>
    </div>
    <div class="stage-actions">
      <div class="actions play-row">
        ${oriSvg().replace('class="ori"', 'class="ori ori-reader"')}
        <button type="button" class="btn btn-green btn-play" data-act="play">${esc(UI.play)}</button>
      </div>
    </div>
    <div class="say-back">
      <div class="say-child">
        <p class="say-kicker">${esc(UI.yourTurn)}</p>
        <p class="say-title">${esc(UI.sayBack)}</p>
        <div class="actions say-actions">
          <button type="button" class="btn btn-green" data-act="record" aria-pressed="false">${esc(UI.record)}</button>
          <button type="button" class="btn btn-quiet" data-act="hear-self" disabled aria-disabled="true">${esc(UI.hearSelf)}</button>
        </div>
        <p class="hear-hint" data-hear-hint>${esc(UI.hearHint)}</p>
        <p class="mic-note" data-mic-note hidden></p>
      </div>
      <div class="say-grown">
        <div class="grown-open"><p class="grown-head">${esc(UI.forGrown)}</p><p class="grown-text">${esc(meta.grownNote)}</p></div>
        <p class="quiet">${esc(UI.grownCue)}</p>
        <div class="actions">
          <button type="button" class="btn btn-green" data-act="got">${esc(UI.got)}</button>
          <button type="button" class="btn btn-quiet" data-act="nearly">${esc(UI.nearly)}</button>
          <button type="button" class="btn btn-orange" data-act="replay" hidden>${esc(UI.listenAgain)}</button>
        </div>
      </div>
    </div>
    <section id="find" class="game">
      <div class="game-bar">
        <div>
          <h2>${esc(meta.findTitle)}</h2>
          <div class="talk-row">
            ${oriSvg()}
            <p data-find-status>${esc(meta.findLead)}</p>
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
  if (model.screen === "picker") return shell(model, picker(), false);
  if (model.screen === "home") return shell(model, home(model), false);
  if (model.screen === "unit" && model.unit) return shell(model, unitScreen(model), true);
  return shell(model, messageScreen(model), false);
}
