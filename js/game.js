/**
 * Find-the-letter tiles for one unit.
 * Tiles come from letters taught so far (this unit included).
 * Unit 1 has only A, so O and T join it: a round letter and a crossed letter,
 * both easy to tell apart from pointed A. Unit 2 stays A and B only.
 */

const DISTINCT_FROM_A = ["O", "T"];

function shuffle(list, random) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const swap = out[i];
    out[i] = out[j];
    out[j] = swap;
  }
  return out;
}

export function taughtFrom(units, unitNumber) {
  return units
    .filter((unit) => unit.unit <= unitNumber)
    .sort((a, b) => a.unit - b.unit)
    .map((unit) => unit.letter[0].toUpperCase());
}

export function buildRound(units, unitNumber, roundIndex = 0, random = Math.random) {
  const current = units.find((unit) => unit.unit === unitNumber);
  if (!current) return null;
  const target = current.letter[0].toUpperCase();
  const taught = [...new Set(taughtFrom(units, unitNumber))];
  let letters;
  if (taught.length >= 3) {
    const others = shuffle(
      taught.filter((letter) => letter !== target),
      random,
    );
    letters = shuffle([target, ...others.slice(0, Math.min(3, others.length))], random);
  } else if (taught.length === 2) {
    letters = shuffle(taught, random);
  } else {
    const extra = target === "A" ? DISTINCT_FROM_A.filter((letter) => letter !== target) : [];
    letters = shuffle([target, ...extra], random);
  }

  const targetUpper = Math.abs(Number(roundIndex) || 0) % 2 === 0;
  let distractors = 0;
  const tiles = letters.map((letter) => {
    let upper;
    if (letter === target) upper = targetUpper;
    else {
      upper = distractors % 2 === 0 ? !targetUpper : targetUpper;
      distractors += 1;
    }
    return {
      letter,
      glyph: upper ? letter : letter.toLowerCase(),
      correct: letter === target,
    };
  });
  return { target, tiles };
}

/** Families and patterns. Only units already taught, including this one. */
export function buildTokenRound(units, unitNumber, roundIndex = 0, random = Math.random) {
  const current = units.find((unit) => unit.unit === unitNumber);
  if (!current) return null;
  const target = current.family || current.pattern;
  if (!target) return null;
  const taught = units
    .filter((unit) => unit.unit <= unitNumber)
    .sort((a, b) => a.unit - b.unit)
    .map((unit) => unit.family || unit.pattern);
  const unique = [...new Set(taught)];
  let chosen;
  if (unique.length >= 3) {
    const others = shuffle(unique.filter((token) => token !== target), random);
    chosen = shuffle([target, ...others.slice(0, Math.min(3, others.length))], random);
  } else {
    chosen = shuffle(unique, random);
  }
  return {
    target,
    tiles: chosen.map((token) => ({ letter: token, glyph: token, correct: token === target })),
  };
}
