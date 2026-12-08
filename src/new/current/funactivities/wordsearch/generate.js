// Makes a new word search puzzle.
import { themes } from './wordBank';

// Level settings. Level 2 and 3 can add backwards and up directions later.
export const LEVELS = {
  1: {
    size: 10,
    wordCount: 8,
    // right, down, diagonal down-right (no backwards words for Level 1)
    directions: [
      [0, 1],
      [1, 0],
      [1, 1],
    ],
  },
};

const LETTERS = 'ABCDEFGHIJKLMNOPRSTUVWY'; // filler letters (no Q, X, Z to keep it friendly)

function shuffle(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function tryPlace(grid, word, directions, size) {
  for (let attempt = 0; attempt < 200; attempt += 1) {
    const [dr, dc] = directions[Math.floor(Math.random() * directions.length)];
    const maxR = dr === 0 ? size - 1 : size - word.length;
    const maxC = dc === 0 ? size - 1 : size - word.length;
    if (maxR < 0 || maxC < 0) continue;
    const r0 = Math.floor(Math.random() * (maxR + 1));
    const c0 = Math.floor(Math.random() * (maxC + 1));
    let fits = true;
    for (let i = 0; i < word.length; i += 1) {
      const cell = grid[r0 + dr * i][c0 + dc * i];
      if (cell && cell !== word[i]) {
        fits = false;
        break;
      }
    }
    if (!fits) continue;
    const cells = [];
    for (let i = 0; i < word.length; i += 1) {
      grid[r0 + dr * i][c0 + dc * i] = word[i];
      cells.push([r0 + dr * i, c0 + dc * i]);
    }
    return cells;
  }
  return null;
}

/**
 * Returns { theme, size, grid: string[][], words: [{ word, cells }] }.
 * `avoidTheme` keeps the next game on a different theme.
 */
export function newPuzzle(level = 1, avoidTheme = '') {
  const cfg = LEVELS[level] || LEVELS[1];
  const choices = themes.filter((t) => t.name !== avoidTheme && t.words.some((w) => w.length <= cfg.size));
  const theme = choices[Math.floor(Math.random() * choices.length)];

  // Try a few times so every puzzle gets its full word count.
  for (let round = 0; round < 30; round += 1) {
    const grid = Array.from({ length: cfg.size }, () => Array(cfg.size).fill(''));
    const picked = shuffle(theme.words.filter((w) => w.length <= cfg.size))
      .slice(0, cfg.wordCount)
      .sort((a, b) => b.length - a.length); // long words first fit best
    const words = [];
    for (const word of picked) {
      const cells = tryPlace(grid, word, cfg.directions, cfg.size);
      if (cells) words.push({ word, cells });
    }
    if (words.length === Math.min(cfg.wordCount, picked.length)) {
      for (let r = 0; r < cfg.size; r += 1) {
        for (let c = 0; c < cfg.size; c += 1) {
          if (!grid[r][c]) grid[r][c] = LETTERS[Math.floor(Math.random() * LETTERS.length)];
        }
      }
      words.sort((a, b) => a.word.localeCompare(b.word));
      return { theme, size: cfg.size, grid, words };
    }
  }
  return newPuzzle(level, avoidTheme);
}

/** Cells on a straight line (row, column or diagonal) from a to b, or null. */
export function lineBetween([r1, c1], [r2, c2]) {
  const dr = Math.sign(r2 - r1);
  const dc = Math.sign(c2 - c1);
  const lenR = Math.abs(r2 - r1);
  const lenC = Math.abs(c2 - c1);
  if (!(lenR === 0 || lenC === 0 || lenR === lenC)) return null;
  const n = Math.max(lenR, lenC);
  return Array.from({ length: n + 1 }, (_, i) => [r1 + dr * i, c1 + dc * i]);
}
