// Sudoku generator for 4×4, 6×6 and 9×9 grids.
// Every puzzle has exactly one solution.

export const BOXES = { 4: [2, 2], 6: [2, 3], 9: [3, 3] }; // [box rows, box columns]

// How many numbers are already filled in at the start.
export const GIVENS = {
  4: { easy: 10, medium: 8, hard: 6 },
  6: { easy: 24, medium: 20, hard: 16 },
  9: { easy: 40, medium: 32, hard: 26 },
};

const shuffle = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function candidates(g, n, br, bc, r, c) {
  const used = new Set();
  for (let i = 0; i < n; i++) {
    used.add(g[r][i]);
    used.add(g[i][c]);
  }
  const r0 = r - (r % br);
  const c0 = c - (c % bc);
  for (let i = 0; i < br; i++) for (let j = 0; j < bc; j++) used.add(g[r0 + i][c0 + j]);
  const out = [];
  for (let v = 1; v <= n; v++) if (!used.has(v)) out.push(v);
  return out;
}

// Finds the empty cell with the fewest choices.
function bestCell(g, n, br, bc) {
  let best = null;
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++)
      if (!g[r][c]) {
        const cand = candidates(g, n, br, bc, r, c);
        if (!best || cand.length < best.cand.length) {
          best = { r, c, cand };
          if (cand.length <= 1) return best;
        }
      }
  return best;
}

function fill(g, n, br, bc) {
  const cell = bestCell(g, n, br, bc);
  if (!cell) return true;
  for (const v of shuffle(cell.cand)) {
    g[cell.r][cell.c] = v;
    if (fill(g, n, br, bc)) return true;
  }
  g[cell.r][cell.c] = 0;
  return false;
}

/** Counts solutions, stopping at `limit`. */
export function countSolutions(g, n, limit = 2) {
  const [br, bc] = BOXES[n];
  let count = 0;
  const solve = () => {
    const cell = bestCell(g, n, br, bc);
    if (!cell) {
      count++;
      return;
    }
    for (const v of cell.cand) {
      g[cell.r][cell.c] = v;
      solve();
      if (count >= limit) break;
    }
    g[cell.r][cell.c] = 0;
  };
  solve();
  return count;
}

export function newSudoku(n = 4, difficulty = 'easy') {
  const [br, bc] = BOXES[n];
  const target = GIVENS[n][difficulty];
  let best = null;
  for (let attempt = 0; attempt < 6; attempt++) {
    const solution = Array.from({ length: n }, () => Array(n).fill(0));
    fill(solution, n, br, bc);
    const puzzle = solution.map((row) => row.slice());
    let filled = n * n;
    const cells = shuffle([...Array(n * n).keys()]);
    for (const idx of cells) {
      if (filled <= target) break;
      const r = Math.floor(idx / n);
      const c = idx % n;
      const keep = puzzle[r][c];
      puzzle[r][c] = 0;
      if (countSolutions(puzzle.map((row) => row.slice()), n) === 1) filled--;
      else puzzle[r][c] = keep;
    }
    if (!best || filled < best.filled) best = { puzzle, solution, filled };
    if (filled <= target) break;
  }
  return { size: n, difficulty, box: [br, bc], puzzle: best.puzzle, solution: best.solution };
}
