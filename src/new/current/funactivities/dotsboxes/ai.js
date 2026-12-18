// Dots and Boxes rules and computer player.
// The board has R rows and C columns of boxes. Lines are named
//   h{r}-{c}  horizontal line above box row r (r = 0..R), column c (0..C-1)
//   v{r}-{c}  vertical line left of box column c (c = 0..C), row r (0..R-1)
// `lines` is an object { lineId: player } of the lines already drawn.

export const SIZES = { easy: [3, 3], medium: [4, 4], hard: [5, 5] };

export function allLines(R, C) {
  const out = [];
  for (let r = 0; r <= R; r++) for (let c = 0; c < C; c++) out.push(`h${r}-${c}`);
  for (let r = 0; r < R; r++) for (let c = 0; c <= C; c++) out.push(`v${r}-${c}`);
  return out;
}

export const boxSides = (r, c) => [`h${r}-${c}`, `h${r + 1}-${c}`, `v${r}-${c}`, `v${r}-${c + 1}`];

export function parseLine(id) {
  const [r, c] = id.slice(1).split('-').map(Number);
  return { dir: id[0], r, c };
}

/** The boxes [r, c] on either side of a line. */
export function boxesOf(id, R, C) {
  const { dir, r, c } = parseLine(id);
  const out = [];
  if (dir === 'h') {
    if (r > 0) out.push([r - 1, c]);
    if (r < R) out.push([r, c]);
  } else {
    if (c > 0) out.push([r, c - 1]);
    if (c < C) out.push([r, c]);
  }
  return out;
}

const drawnSides = (lines, r, c) => boxSides(r, c).filter((s) => lines[s] !== undefined).length;

/** Boxes that become complete when line `id` is drawn. */
export function boxesCompletedBy(lines, id, R, C) {
  return boxesOf(id, R, C).filter(([r, c]) => drawnSides(lines, r, c) === 3);
}

const pick = (list) => list[Math.floor(Math.random() * list.length)];

// How many boxes the other player could take in a row after `id` is drawn.
function giveaway(lines, id, R, C, free) {
  const sim = { ...lines, [id]: 1 };
  let taken = 0;
  let found = true;
  while (found) {
    found = false;
    for (const l of free) {
      if (sim[l] !== undefined) continue;
      const n = boxesCompletedBy(sim, l, R, C).length;
      if (n) {
        sim[l] = 0;
        taken += n;
        found = true;
      }
    }
  }
  return taken;
}

/**
 * The computer's line.
 *  easy   – usually takes a free box, otherwise any line
 *  medium – takes boxes, avoids giving the 3rd side of a box
 *  hard   – as medium, and when it must give boxes away, gives the fewest
 */
export function computerLine(lines, R, C, level = 'medium') {
  const free = allLines(R, C).filter((l) => lines[l] === undefined);
  const taking = free.filter((l) => boxesCompletedBy(lines, l, R, C).length > 0);
  if (taking.length && (level !== 'easy' || Math.random() < 0.7)) return pick(taking);
  if (level === 'easy') return pick(free);
  const safe = free.filter((l) => boxesOf(l, R, C).every(([r, c]) => drawnSides(lines, r, c) < 2));
  if (safe.length) return pick(safe);
  if (level === 'medium') return pick(free);
  let best = Infinity;
  let moves = [];
  for (const l of free) {
    const g = giveaway(lines, l, R, C, free);
    if (g < best) {
      best = g;
      moves = [l];
    } else if (g === best) moves.push(l);
  }
  return pick(moves);
}
