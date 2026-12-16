/** Read the printed QR query: index.html?book=prek&unit=N */

import { laterMessage } from "./copy.js";

export function parseLaunch(search) {
  const params = new URLSearchParams(String(search || "").replace(/^\?/, ""));
  const book = (params.get("book") || "prek").toLowerCase();
  const raw = params.get("unit");
  let unit = null;
  if (raw !== null && raw !== "") {
    const number = Number(raw);
    unit = Number.isInteger(number) ? number : Number.NaN;
  }

  if (book !== "prek") {
    return {
      screen: "later",
      book,
      unit: Number.isInteger(unit) ? unit : null,
      message: laterMessage(book),
    };
  }
  if (unit === null) return { screen: "home", book: "prek", unit: null, message: "" };
  if (!Number.isInteger(unit) || unit < 1) {
    return { screen: "missing", book: "prek", unit: null, message: "" };
  }
  return { screen: "unit", book: "prek", unit, message: "" };
}

export function settleLaunch(launch, units) {
  if (launch.screen !== "unit") return { ...launch, unitData: null };
  const unitData = (units || []).find((item) => item.unit === launch.unit) || null;
  if (!unitData) return { ...launch, screen: "missing", unitData: null };
  return { ...launch, unitData };
}
