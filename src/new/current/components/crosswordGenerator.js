/*
  Number Bonds Crossword generator.

  Every call builds a brand-new crossword SHAPE (not just new numbers):
  equations of the form  N + N = N  are laid across and down, crossing each
  other on number squares, sometimes closing loops — like the printed puzzle.
*/

const DIRS = {
  across: [0, 1],
  down: [1, 0],
};

// Board limits (same size as the reference puzzle, fits on phones).
const MAX_COLS = 9;
const MAX_ROWS = 13;

// How big each level's crossword is, and how many squares are left empty.
const LEVEL_SETTINGS = {
  5: { equations: 9, blanksBelowMax: 2 },
  10: { equations: 10, blanksBelowMax: 1 },
  20: { equations: 11, blanksBelowMax: 0 },
};

const cellKey = (row, col) => `${row},${col}`;

export const randomInt = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

export const shuffle = (array) => {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

/* ------------------------------------------------------------------ */
/* 1. Layout                                                           */
/* ------------------------------------------------------------------ */

function equationCells(row, col, direction) {
  const [dr, dc] = DIRS[direction];
  return [0, 1, 2, 3, 4].map((k) => [row + dr * k, col + dc * k]);
}

// Checks whether an equation can go at (row, col). Returns null if not.
function tryPlace(state, row, col, direction) {
  const [dr, dc] = DIRS[direction];
  const cells = equationCells(row, col, direction);

  // The squares just before and just after the equation must be empty,
  // otherwise two lines would run into each other.
  if (state.grid.has(cellKey(row - dr, col - dc))) return null;
  if (state.grid.has(cellKey(row + dr * 5, col + dc * 5))) return null;

  let crossings = 0;

  for (let k = 0; k < 5; k++) {
    const [r, c] = cells[k];
    const existing = state.grid.get(cellKey(r, c));
    const isNumberSlot = k % 2 === 0;

    if (existing) {
      // Lines may only cross on a number square that has a free direction.
      if (!isNumberSlot || existing.type !== "number" || existing.dirs.has(direction)) {
        return null;
      }
      crossings++;
    } else {
      // New squares may not touch other squares from the side.
      if (state.grid.has(cellKey(r + dc, c + dr))) return null;
      if (state.grid.has(cellKey(r - dc, c - dr))) return null;
    }
  }

  if (state.equations.length > 0 && crossings === 0) return null;

  // Stay inside the board size.
  let { minRow, maxRow, minCol, maxCol } = state.bounds;
  cells.forEach(([r, c]) => {
    minRow = Math.min(minRow, r);
    maxRow = Math.max(maxRow, r);
    minCol = Math.min(minCol, c);
    maxCol = Math.max(maxCol, c);
  });

  if (maxRow - minRow + 1 > MAX_ROWS || maxCol - minCol + 1 > MAX_COLS) return null;

  return { row, col, direction, cells, crossings, bounds: { minRow, maxRow, minCol, maxCol } };
}

function commit(state, placement) {
  const { direction, cells, bounds } = placement;
  const ids = [];

  cells.forEach(([r, c], k) => {
    const key = cellKey(r, c);

    if (k % 2 === 0) {
      let cell = state.grid.get(key);
      if (!cell) {
        cell = { type: "number", id: `n${state.nextId++}`, row: r, col: c, dirs: new Set() };
        state.grid.set(key, cell);
      }
      cell.dirs.add(direction);
      ids.push(cell.id);
    } else {
      state.grid.set(key, { type: "symbol", symbol: k === 1 ? "+" : "=", row: r, col: c });
    }
  });

  state.equations.push({
    id: `E${state.equations.length + 1}`,
    direction,
    ids,
    positions: [cells[0], cells[2], cells[4]],
  });
  state.bounds = bounds;
}

function buildLayout(targetEquations) {
  const state = {
    grid: new Map(),
    equations: [],
    nextId: 0,
    bounds: { minRow: 0, maxRow: 0, minCol: 0, maxCol: 0 },
  };

  const firstDirection = Math.random() < 0.5 ? "across" : "down";
  commit(state, tryPlace(state, 0, 0, firstDirection));

  while (state.equations.length < targetEquations) {
    const candidates = [];

    state.grid.forEach((cell) => {
      if (cell.type !== "number" || cell.dirs.size !== 1) return;

      const direction = cell.dirs.has("across") ? "down" : "across";
      const [dr, dc] = DIRS[direction];

      // The crossing square can be the 1st, 2nd or 3rd number of the new line.
      [0, 1, 2].forEach((index) => {
        const placement = tryPlace(
          state,
          cell.row - dr * index * 2,
          cell.col - dc * index * 2,
          direction
        );
        if (placement) candidates.push(placement);
      });
    });

    if (candidates.length === 0) return null;

    // Sometimes prefer lines that close a loop (more interesting, like the reference).
    const loops = candidates.filter((item) => item.crossings > 1);
    const pool = loops.length > 0 && Math.random() < 0.5 ? loops : candidates;

    commit(state, pool[randomInt(0, pool.length - 1)]);
  }

  // Move everything so the top-left square is (0, 0).
  const { minRow, minCol, maxRow, maxCol } = state.bounds;

  const cells = {};
  const symbols = [];

  state.grid.forEach((cell) => {
    const row = cell.row - minRow;
    const col = cell.col - minCol;
    if (cell.type === "number") cells[cell.id] = { id: cell.id, row, col };
    else symbols.push({ symbol: cell.symbol, row, col, key: `s${row}-${col}` });
  });

  const equations = state.equations.map((equation) => ({
    ...equation,
    positions: equation.positions.map(([r, c]) => [r - minRow, c - minCol]),
  }));

  // A text fingerprint of the shape, used to avoid repeats.
  const signature = Object.values(cells)
    .map((cell) => cellKey(cell.row, cell.col))
    .concat(symbols.map((item) => `${item.row},${item.col}${item.symbol}`))
    .sort()
    .join("|");

  return {
    cells,
    symbols,
    equations,
    rows: maxRow - minRow + 1,
    cols: maxCol - minCol + 1,
    signature,
  };
}

/* ------------------------------------------------------------------ */
/* 2. Numbers                                                          */
/* ------------------------------------------------------------------ */

// Finds numbers 0..max that make every equation true (random each time).
function assignValues(equations, ids, max) {
  let steps = 0;

  const propagate = (values) => {
    let changed = true;

    while (changed) {
      changed = false;

      for (const equation of equations) {
        const [a, b, c] = equation.ids.map((id) => values[id]);
        const known = [a, b, c].filter((value) => value !== undefined).length;

        if (known === 3) {
          if (a + b !== c) return false;
        } else if (known === 2) {
          let missingId;
          let value;

          if (c === undefined) [missingId, value] = [equation.ids[2], a + b];
          else if (b === undefined) [missingId, value] = [equation.ids[1], c - a];
          else [missingId, value] = [equation.ids[0], c - b];

          if (value < 0 || value > max) return false;
          values[missingId] = value;
          changed = true;
        }
      }
    }

    return true;
  };

  const order = shuffle(ids);

  const solve = (values) => {
    if (++steps > 4000) return null;
    if (!propagate(values)) return null;

    const next = order.find((id) => values[id] === undefined);
    if (!next) return values;

    // Try non-zero numbers first so puzzles aren't full of zeros.
    const options = shuffle(Array.from({ length: max }, (_, i) => i + 1));
    options.push(0);

    for (const option of options) {
      const result = solve({ ...values, [next]: option });
      if (result) return result;
    }

    return null;
  };

  return solve({});
}

function bestValues(equations, ids, max) {
  let best = null;
  let bestZeros = Infinity;

  for (let attempt = 0; attempt < 12; attempt++) {
    const values = assignValues(equations, ids, max);
    if (!values) continue;

    const zeros = Object.values(values).filter((value) => value === 0).length;
    if (zeros < bestZeros) {
      best = values;
      bestZeros = zeros;
      if (zeros === 0) break;
    }
  }

  return best;
}

/* ------------------------------------------------------------------ */
/* 3. Empty squares                                                    */
/* ------------------------------------------------------------------ */

// Solvable = you can keep finding an equation with only one empty square
// until everything is filled. This also means there is exactly one answer.
function isSolvable(equations, ids, blankIds) {
  const known = new Set(ids.filter((id) => !blankIds.has(id)));
  let progress = true;

  while (progress) {
    progress = false;
    equations.forEach((equation) => {
      const unknown = equation.ids.filter((id) => !known.has(id));
      if (unknown.length === 1) {
        known.add(unknown[0]);
        progress = true;
      }
    });
  }

  return known.size === ids.length;
}

function pickBlankIds(equations, ids, count) {
  let best = new Set();

  for (let attempt = 0; attempt < 100; attempt++) {
    const blanks = new Set();

    for (const id of shuffle(ids)) {
      if (blanks.size >= count) break;
      blanks.add(id);
      if (!isSolvable(equations, ids, blanks)) blanks.delete(id);
    }

    if (blanks.size > best.size) best = blanks;
    if (blanks.size === count) break;
  }

  return best;
}

/* ------------------------------------------------------------------ */
/* 4. Public function                                                  */
/* ------------------------------------------------------------------ */

/**
 * Creates a new crossword whose shape is not in `usedSignatures`.
 * @param {number} max            5, 10 or 20
 * @param {Set<string>} usedSignatures  shapes already shown this session
 */
export function createPuzzle(max, usedSignatures = new Set()) {
  const settings = LEVEL_SETTINGS[max] ?? LEVEL_SETTINGS[10];
  let fallback = null;

  for (let attempt = 0; attempt < 300; attempt++) {
    // Slightly vary the size too, so the shapes feel different.
    const target = settings.equations - randomInt(0, 1);
    const layout = buildLayout(target);
    if (!layout) continue;

    const ids = Object.keys(layout.cells);
    const values = bestValues(layout.equations, ids, max);
    if (!values) continue;

    const blankCount = layout.equations.length - settings.blanksBelowMax;
    const blankIds = pickBlankIds(layout.equations, ids, blankCount);

    ids.forEach((id) => {
      layout.cells[id].answer = values[id];
    });

    const puzzle = { ...layout, blankIds };

    if (!usedSignatures.has(layout.signature)) return puzzle;
    if (!fallback) fallback = puzzle;
  }

  return fallback;
}