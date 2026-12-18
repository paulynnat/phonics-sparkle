/** Read a QR link: index.html?book=<id>&unit=N. No book opens the picker. */

import { BOOK_ALIASES, BOOKS } from "./books.js";
import { laterMessage } from "./copy.js";

function bookId(raw) {
  const id = String(raw || "").toLowerCase();
  return BOOK_ALIASES[id] || id;
}

export function parseLaunch(search) {
  const params = new URLSearchParams(String(search || "").replace(/^\?/, ""));
  const rawBook = params.get("book");
  const raw = params.get("unit");
  let unit = null;
  if (raw !== null && raw !== "") {
    const number = Number(raw);
    unit = Number.isInteger(number) ? number : Number.NaN;
  }
  if (!rawBook) return { screen: "picker", book: null, unit: null, message: "" };

  const book = bookId(rawBook);
  if (!BOOKS[book]) {
    return { screen: "later", book, unit: Number.isInteger(unit) ? unit : null, message: laterMessage(book) };
  }
  if (unit === null) return { screen: "home", book, unit: null, message: "" };
  if (!Number.isInteger(unit) || unit < 1) return { screen: "missing", book, unit: null, message: "" };
  return { screen: "unit", book, unit, message: "" };
}

export function settleLaunch(launch, units) {
  if (launch.screen !== "unit") return { ...launch, unitData: null };
  const unitData = (units || []).find((item) => item.unit === launch.unit) || null;
  if (!unitData) return { ...launch, screen: "missing", unitData: null };
  return { ...launch, unitData };
}
