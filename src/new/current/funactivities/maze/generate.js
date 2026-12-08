// Maze generator (one path from start to finish, no loops).
// Each cell stores its walls: { n, e, s, w } – true means a wall is there.

export const MAZE_SIZES = { easy: 7, medium: 11, hard: 15 };

export const DIRS = {
  up: { dr: -1, dc: 0, wall: 'n', opposite: 's' },
  down: { dr: 1, dc: 0, wall: 's', opposite: 'n' },
  left: { dr: 0, dc: -1, wall: 'w', opposite: 'e' },
  right: { dr: 0, dc: 1, wall: 'e', opposite: 'w' },
};

export function newMaze(size = 7) {
  const cells = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => ({ n: true, e: true, s: true, w: true })),
  );
  const seen = Array.from({ length: size }, () => Array(size).fill(false));
  const stack = [[0, 0]];
  seen[0][0] = true;
  while (stack.length) {
    const [r, c] = stack[stack.length - 1];
    const options = Object.values(DIRS).filter((d) => {
      const nr = r + d.dr;
      const nc = c + d.dc;
      return nr >= 0 && nr < size && nc >= 0 && nc < size && !seen[nr][nc];
    });
    if (!options.length) {
      stack.pop();
      continue;
    }
    const d = options[Math.floor(Math.random() * options.length)];
    const nr = r + d.dr;
    const nc = c + d.dc;
    cells[r][c][d.wall] = false;
    cells[nr][nc][d.opposite] = false;
    seen[nr][nc] = true;
    stack.push([nr, nc]);
  }
  // Openings: enter on the left of the start, exit on the right of the finish.
  cells[0][0].w = false;
  cells[size - 1][size - 1].e = false;
  return { size, cells, start: [0, 0], goal: [size - 1, size - 1] };
}

/** Shortest path from start to goal (used for testing). */
export function solve(maze) {
  const { size, cells, start, goal } = maze;
  const prev = new Map();
  const q = [start];
  const k = (p) => p.join(',');
  prev.set(k(start), null);
  while (q.length) {
    const [r, c] = q.shift();
    if (r === goal[0] && c === goal[1]) break;
    for (const d of Object.values(DIRS)) {
      const nr = r + d.dr;
      const nc = c + d.dc;
      if (cells[r][c][d.wall] || nr < 0 || nc < 0 || nr >= size || nc >= size) continue;
      if (prev.has(`${nr},${nc}`)) continue;
      prev.set(`${nr},${nc}`, [r, c]);
      q.push([nr, nc]);
    }
  }
  const path = [];
  for (let p = goal; p; p = prev.get(k(p))) path.unshift(p);
  return path;
}
