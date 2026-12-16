/**
 * A book is data: a units JSON file plus pictures and clips in one folder.
 * Book 1 (Pre-K) is ready. A later book is another record and another folder.
 */

import { asset } from "./assets.js";

/** Quiet gap after the letter and after each word, so the child can echo. */
export const PAUSE_MS = 1700;

export const BOOKS = Object.freeze({
  prek: Object.freeze({
    id: "prek",
    code: "B1",
    title: "Pre-K Book 1",
    short: "Book 1",
    ready: true,
    unitsFile: "assets/book1/book1_units.json",
    mediaRoot: "assets/book1",
  }),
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

export function unitAudio(book, unit) {
  const n = String(unit.unit).padStart(2, "0");
  const pair = unit.letter;
  const stem = `${book.code}_U${n}_${pair}`;
  const root = `${book.mediaRoot}/audio`;
  return {
    letter: `${root}/${stem}_1_letter.mp3`,
    words: unit.words.map((word, index) => ({
      word,
      picture: `${book.mediaRoot}/${unit.pictures[index]}`,
      file: `${root}/${stem}_${index + 2}_word${index + 1}.mp3`,
    })),
    prompt: `${root}/${stem}_5_prompt.mp3`,
    game: `${root}/game/${book.code}_game_find_${pair[0]}.mp3`,
  };
}

/** Letter line, three words, then the invitation. Pauses sit between them. */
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
