/** On-screen words. Ori is the guide. British spelling. No letter sounds. */

export const UI = {
  appName: "Phonics Sparkle",
  book: "Pre-K Book 1",
  bookShort: "Book 1",
  homeLead: "Tap a letter. Ori will say its name and three words.",
  hearOri: "Hear Ori",
  letters: "Letters",
  meetTab: "Meet",
  findTab: "Find",
  unitWord: "Unit",
  play: "Play",
  playing: "Playing…",
  sayWith: "Say the words with Ori.",
  grown: "Grown-ups",
  wasClear: "Was that clear?",
  got: "Got it!",
  nearly: "Nearly",
  yourTurn: "Your turn",
  sayBack: "Say it back",
  record: "Record",
  stop: "Stop",
  hearSelf: "Hear myself",
  hearHint: "Record first, then tap Hear myself.",
  micNote: "Recording isn't available here. You can still say the words aloud together.",
  grownCue: "After listening, tap",
  chooseBook: "Choose a book",
  pickBook: "Pick your book. Ori will read with you.",
  books: "Books",
  allBooks: "All books",
  listenAgain: "Listen again",
  findTitle: "Find the letter",
  findLead: "Ori says a letter. Tap the one you hear.",
  findIt: "Find it",
  again: "Again",
  listen: "Listen to Ori.",
  tryPlay: "Tap Play to hear Ori.",
  forGrown: "For grown-ups",
  grownNote:
    "Ori says the letter name, then the three words. After your child has a go, tap Got it or Nearly. The space bar plays the words. A letter key picks a tile.",
  laterK1: "K1 is not here yet.",
  laterK2: "K2 is not here yet.",
  laterBook: "That book is not here yet.",
  missing: "That letter is not in this book.",
  back: "Back to the letters",
  capital: "Capital",
  lower: "Lower case",
  hearLetter: "Hear the letter",
  loadError: "Ori cannot open the letters just now.",
  navLabel: "Pages",
};

export function laterMessage(bookId) {
  if (bookId === "k1") return UI.laterK1;
  if (bookId === "k2") return UI.laterK2;
  return UI.laterBook;
}

export const BOOK_COPY = {
  prek: {
    level: "Pre-K · Letters",
    homeLead: "Tap a letter. Ori will say its name and three words.",
    listLabel: "Letters",
    findTitle: "Find the letter",
    findLead: "Ori says a letter. Tap the one you hear.",
    grownNote:
      "Ori says the letter name, then the three words. After your child has a go, tap Got it or Nearly. The space bar plays the words. A letter key picks a tile.",
  },
  k1: {
    level: "K1 · Word families",
    homeLead: "Tap a word family. Ori will say it and four words.",
    listLabel: "Families",
    findTitle: "Find the word family",
    findLead: "Ori says a word family. Tap the one you hear.",
    grownNote:
      "Ori says the word family, then the four train words. After your child has a go, tap Got it or Nearly. The space bar plays the words.",
  },
  k2: {
    level: "K2 · Patterns",
    homeLead: "Tap a pattern. Ori will say it and three words.",
    listLabel: "Patterns",
    findTitle: "Find the pattern",
    findLead: "Ori says a pattern. Tap the one you hear.",
    grownNote:
      "Ori says the pattern, then the three words. After your child has a go, tap Got it or Nearly. The space bar plays the words.",
  },
};

export function allCopy() {
  return [...Object.values(UI), ...Object.values(BOOK_COPY).flatMap((book) => Object.values(book))];
}

export function esc(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));
}
