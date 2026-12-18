/** Stars stay on this device only. */

const KEY = "sparkle-stars";

export function readStars(storage) {
  try {
    const data = JSON.parse(storage.getItem(KEY) || "{}");
    return data && typeof data === "object" ? data : {};
  } catch {
    return {};
  }
}

export function starsFor(storage, bookId) {
  const list = readStars(storage)[bookId];
  return Array.isArray(list) ? list.filter((n) => Number.isInteger(n)) : [];
}

export function markStar(storage, bookId, unit) {
  const all = readStars(storage);
  const next = new Set(starsFor(storage, bookId));
  next.add(unit);
  all[bookId] = [...next].sort((a, b) => a - b);
  storage.setItem(KEY, JSON.stringify(all));
  return all[bookId];
}
