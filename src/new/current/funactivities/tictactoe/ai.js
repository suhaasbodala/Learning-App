// Tic Tac Toe rules and computer player.
// A board is an array of 9 cells: null (empty), 0 (player 1) or 1 (player 2).

export const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

/** { player, line } for a win, 'draw' when the board is full, otherwise null. */
export function result(board) {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] !== null && board[a] === board[b] && board[a] === board[c]) return { player: board[a], line };
  }
  return board.every((v) => v !== null) ? 'draw' : null;
}

const empties = (board) => board.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

function winningMove(board, player) {
  return empties(board).find((i) => {
    const b = board.slice();
    b[i] = player;
    const r = result(b);
    return r && r !== 'draw';
  });
}

// Best score for `me` from this position (positions are remembered, so it is fast).
const memo = new Map();
function minimax(board, me, turn, depth) {
  const key = `${board.map((v) => (v === null ? '-' : v)).join('')}${me}${turn}${depth}`;
  if (memo.has(key)) return memo.get(key);
  const r = result(board);
  let score;
  if (r === 'draw') score = 0;
  else if (r) score = r.player === me ? 10 - depth : depth - 10;
  else {
    const scores = empties(board).map((i) => {
      const b = board.slice();
      b[i] = turn;
      return minimax(b, me, 1 - turn, depth + 1);
    });
    score = turn === me ? Math.max(...scores) : Math.min(...scores);
  }
  memo.set(key, score);
  return score;
}

/**
 * The computer's move for `me`.
 *  easy   – random square
 *  medium – wins or blocks when it can, otherwise random
 *  hard   – never loses
 */
export function computerMove(board, me, level = 'medium') {
  const free = empties(board);
  if (level === 'easy') return pick(free);
  const win = winningMove(board, me);
  if (win !== undefined) return win;
  const block = winningMove(board, 1 - me);
  if (block !== undefined) return block;
  if (level === 'medium') return pick(free);
  let best = -Infinity;
  let moves = [];
  for (const i of free) {
    const b = board.slice();
    b[i] = me;
    const s = minimax(b, me, 1 - me, 1);
    if (s > best) {
      best = s;
      moves = [i];
    } else if (s === best) moves.push(i);
  }
  return pick(moves);
}
