// Makes a new word search puzzle.
import { themes, translateWords } from './wordBank';

// right, down, diagonal down-right (no backwards words)
const EASY_DIRECTIONS = [
  [0, 1],
  [1, 0],
  [1, 1],
];

// Level settings.
export const LEVELS = {
  1: { size: 10, wordCount: 8, directions: EASY_DIRECTIONS },
  2: { size: 12, wordCount: 8, directions: EASY_DIRECTIONS, translate: true },
};

export const TRANSLATE_THEME = { name: 'Translate to English', emoji: '🗣️' };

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
  if (cfg.translate) return newTranslatePuzzle(cfg);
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

function fillBlanks(grid, size) {
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (!grid[r][c]) grid[r][c] = LETTERS[Math.floor(Math.random() * LETTERS.length)];
    }
  }
}

/** Letters shown at the start for a clue (indices of the answer word). */
function startReveal(word, mode) {
  if (mode === 'first') return [0];
  if (mode === 'firstLast') return [0, word.length - 1];
  return [];
}

/** Level 2: Telugu clue → find the English word. 8 random clues each game. */
function newTranslatePuzzle(cfg) {
  for (let round = 0; round < 40; round += 1) {
    const grid = Array.from({ length: cfg.size }, () => Array(cfg.size).fill(''));
    const entries = shuffle(translateWords)
      .slice(0, cfg.wordCount)
      .map((e) => ({ ...e, word: e.answers[Math.floor(Math.random() * e.answers.length)] }))
      .sort((a, b) => b.word.length - a.word.length);
    const words = [];
    for (const e of entries) {
      const cells = tryPlace(grid, e.word, cfg.directions, cfg.size);
      if (cells) words.push({ word: e.word, cells, clue: e.clue, reveal: startReveal(e.word, e.reveal) });
    }
    if (words.length === entries.length) {
      fillBlanks(grid, cfg.size);
      words.sort((a, b) => a.clue.localeCompare(b.clue));
      return { theme: TRANSLATE_THEME, size: cfg.size, grid, words };
    }
  }
  return newTranslatePuzzle(cfg);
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
