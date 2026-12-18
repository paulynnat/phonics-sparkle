/**
 * A book is data: a units JSON file plus pictures and clips in one folder.
 * Book 1 (Pre-K) is ready. A later book is another record and another folder.
 */

import { asset } from "./assets.js";
import { BOOK_COPY } from "./copy.js";

/** Quiet gap after the lead line and after each word, so the child can echo. */
export const PAUSE_MS = 1700;

export const BOOKS = Object.freeze({
  prek: Object.freeze({
    id: "prek",
    code: "B1",
    title: "Book 1",
    short: "Book 1",
    kind: "letter",
    ready: true,
    unitsFile: "assets/book1/book1_units.json",
    mediaRoot: "assets/book1",
    cover: "assets/book1/book1_cover.webp",
    ...BOOK_COPY.prek,
  }),
  k1: Object.freeze({
    id: "k1",
    code: "B2",
    title: "Book 2",
    short: "Book 2",
    kind: "family",
    ready: true,
    unitsFile: "assets/book2/book2_units.json",
    mediaRoot: "assets/book2",
    cover: "assets/book2/book2_cover.webp",
    ...BOOK_COPY.k1,
  }),
  k2: Object.freeze({
    id: "k2",
    code: "B3",
    title: "Book 3",
    short: "Book 3",
    kind: "pattern",
    ready: true,
    unitsFile: "assets/book3/book3_units.json",
    mediaRoot: "assets/book3",
    cover: "assets/book3/book3_cover.webp",
    ...BOOK_COPY.k2,
  }),
});

export const BOOK_ALIASES = Object.freeze({
  "2": "k1",
  book2: "k1",
  "3": "k2",
  book3: "k2",
});

export function bookById(id) {
  return BOOKS[id] || null;
}

export async function loadBook(book) {
  const response = await fetch(asset(book.unitsFile));
  if (!response.ok) throw new Error(book.id);
  const units = await response.json();
  if (!Array.isArray(units) || units.length === 0) throw new Error(book.id);
  return units.slice().sort((a, b) => a.unit - b.unit);
}

export function sharedAudio(book) {
  const root = `${book.mediaRoot}/audio`;
  return {
    welcome: `${root}/${book.code}_welcome.mp3`,
    got: `${root}/${book.code}_nudge_gotit.mp3`,
    nearly: `${root}/${book.code}_nudge_nearly.mp3`,
  };
}

export function unitToken(unit) {
  if (unit.letter) return unit.letter;
  if (unit.family) return unit.family;
  return unit.pattern || "";
}

export function unitAudio(book, unit) {
  const root = book.mediaRoot;
  if (unit.audio) {
    const lead = unit.audio.family || unit.audio.pattern;
    return {
      letter: `${root}/${lead}`,
      words: unit.words.map((word, index) => ({
        word,
        picture: `${root}/${unit.pictures[index]}`,
        file: `${root}/${unit.audio.words[index]}`,
      })),
      prompt: `${root}/${unit.audio.prompt}`,
      game: `${root}/${lead}`,
    };
  }
  const n = String(unit.unit).padStart(2, "0");
  const pair = unit.letter;
  const stem = `${book.code}_U${n}_${pair}`;
  const audioRoot = `${root}/audio`;
  return {
    letter: `${audioRoot}/${stem}_1_letter.mp3`,
    words: unit.words.map((word, index) => ({
      word,
      picture: `${root}/${unit.pictures[index]}`,
      file: `${audioRoot}/${stem}_${index + 2}_word${index + 1}.mp3`,
    })),
    prompt: `${audioRoot}/${stem}_5_prompt.mp3`,
    game: `${audioRoot}/game/${book.code}_game_find_${pair[0]}.mp3`,
  };
}

/** Lead line, each word, then the invitation. Pauses sit between them. */
export function meetSteps(book, unit) {
  const audio = unitAudio(book, unit);
  return [
    { id: "letter", url: audio.letter, pause: PAUSE_MS },
    ...audio.words.map((word, index) => ({
      id: `word-${index}`,
      url: word.file,
      pause: PAUSE_MS,
    })),
    { id: "prompt", url: audio.prompt, pause: 0 },
  ];
}

export function mediaFiles(book, units) {
  const files = new Set([book.unitsFile]);
  const shared = sharedAudio(book);
  files.add(shared.welcome);
  files.add(shared.got);
  files.add(shared.nearly);
  for (const unit of units) {
    const audio = unitAudio(book, unit);
    files.add(audio.letter);
    files.add(audio.prompt);
    files.add(audio.game);
    for (const word of audio.words) {
      files.add(word.file);
      files.add(word.picture);
    }
  }
  return [...files].sort();
}
