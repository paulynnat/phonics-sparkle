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
  playing: "Playing",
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
  micNote: "Recording isn't available here. You can still say the words aloud together.",
  grownCue: "Grown-up: after listening, tap",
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

export function allCopy() {
  return Object.values(UI);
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
