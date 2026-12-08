import { useCallback, useEffect, useRef, useState } from 'react';
import { newSudoku } from './generate';
import { makeVoice, mmss } from '../shared/feedback';
import { printPuzzle } from '../shared/print';

const LABEL = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

/**
 * Sudoku (4×4, 6×6, 9×9). Tap a box, then tap a number.
 * Correct number → "Very good" voice, wrong number → "Try again" voice (box turns red).
 */
export default function Sudoku({ size = 4, difficulty = 'easy', onBack, soundBaseUrl }) {
  const [game, setGame] = useState(() => newSudoku(size, difficulty));
  const [entries, setEntries] = useState(() => game.puzzle.map((row) => row.slice()));
  const [sel, setSel] = useState(null); // [r, c]
  const [muted, setMuted] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const voice = useRef(makeVoice(soundBaseUrl)).current;

  const n = game.size;
  const [br, bc] = game.box;
  const done = entries.every((row, r) => row.every((v, c) => v === game.solution[r][c]));

  useEffect(() => {
    if (done) return undefined;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [done, game]);

  const newGame = useCallback(() => {
    const g = newSudoku(size, difficulty);
    setGame(g);
    setEntries(g.puzzle.map((row) => row.slice()));
    setSel(null);
    setSeconds(0);
  }, [size, difficulty]);

  const isGiven = (r, c) => game.puzzle[r][c] !== 0;

  const put = (value) => {
    if (!sel || done) return;
    const [r, c] = sel;
    if (isGiven(r, c)) return;
    if (entries[r][c] === value) return;
    setEntries((e) => e.map((row, i) => (i === r ? row.map((v, j) => (j === c ? value : v)) : row)));
    if (value && !muted) {
      if (value === game.solution[r][c]) voice.good();
      else voice.wrong();
    }
  };

  // Keyboard: numbers, Backspace/Delete, arrow keys.
  useEffect(() => {
    const onKey = (e) => {
      if (e.target && /input|textarea/i.test(e.target.tagName)) return;
      const v = Number(e.key);
      if (v >= 1 && v <= n) {
        put(v);
        e.preventDefault();
      } else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') {
        put(0);
        e.preventDefault();
      } else if (e.key.startsWith('Arrow')) {
        const [r, c] = sel || [0, 0];
        const d = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
        setSel([Math.min(n - 1, Math.max(0, r + d[0])), Math.min(n - 1, Math.max(0, c + d[1]))]);
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const selValue = sel ? entries[sel[0]][sel[1]] : 0;
  const related = (r, c) =>
    sel &&
    (sel[0] === r ||
      sel[1] === c ||
      (Math.floor(sel[0] / br) === Math.floor(r / br) && Math.floor(sel[1] / bc) === Math.floor(c / bc)));

  // How many of each number are placed correctly (a number disappears from the pad when all are placed).
  const placed = (v) => entries.reduce((sum, row, r) => sum + row.filter((x, c) => x === v && x === game.solution[r][c]).length, 0);

  return (
    <div className="fun-page">
      <div className="fun-topbar">
        <button type="button" className="fun-btn" onClick={onBack}>
          ← BACK
        </button>
        <h1 className="fun-topbar__title">
          Sudoku {n}×{n} · {LABEL[difficulty]}
        </h1>
        <button type="button" className="fun-btn fun-btn--green" onClick={newGame}>
          🔄 New Game
        </button>
        <button type="button" className="fun-btn fun-btn--light" onClick={printPuzzle}>
          🖨️ Print
        </button>
        <button type="button" className="fun-btn fun-btn--light" onClick={() => setMuted((m) => !m)} aria-pressed={muted}>
          {muted ? '🔇 Sound off' : '🔊 Sound on'}
        </button>
      </div>

      <div className="fun-sd fun-print">
        <h2 className="fun-print-only fun-print__title">
          Sudoku {n}×{n} · {LABEL[difficulty]}
        </h2>
        <div className="fun-sd__status fun-no-print">
          <span>⏱ {mmss(seconds)}</span>
        </div>
        <div
          className={`fun-sd__grid fun-sd__grid--${n}`}
          style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}
          role="grid"
          aria-label={`Sudoku ${n} by ${n}`}
        >
          {entries.map((row, r) =>
            row.map((v, c) => {
              const given = isGiven(r, c);
              const wrong = v && !given && v !== game.solution[r][c];
              const isSel = sel && sel[0] === r && sel[1] === c;
              const cls = [
                'fun-sd__cell',
                given ? 'fun-sd__cell--given' : 'fun-sd__cell--entry',
                wrong ? 'fun-sd__cell--wrong' : '',
                isSel ? 'fun-sd__cell--sel' : related(r, c) ? 'fun-sd__cell--rel' : '',
                !isSel && v && v === selValue ? 'fun-sd__cell--same' : '',
                (c + 1) % bc === 0 && c !== n - 1 ? 'fun-sd__cell--box-r' : '',
                (r + 1) % br === 0 && r !== n - 1 ? 'fun-sd__cell--box-b' : '',
                (Math.floor(r / br) + Math.floor(c / bc)) % 2 ? 'fun-sd__cell--tint' : '',
              ]
                .filter(Boolean)
                .join(' ');
              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  className={cls}
                  onClick={() => setSel([r, c])}
                  role="gridcell"
                  aria-label={`Row ${r + 1} column ${c + 1}${v ? `: ${v}` : ': empty'}${wrong ? ' (wrong)' : ''}`}
                >
                  {v || ''}
                </button>
              );
            }),
          )}
        </div>

        <div className="fun-sd__pad fun-no-print" aria-label="Numbers">
          {Array.from({ length: n }, (_, i) => i + 1).map((v) => (
            <button
              key={v}
              type="button"
              className="fun-sd__num"
              onClick={() => put(v)}
              disabled={!sel || isGiven(sel[0], sel[1]) || placed(v) === n}
            >
              {v}
            </button>
          ))}
          <button
            type="button"
            className="fun-sd__num fun-sd__num--erase"
            onClick={() => put(0)}
            disabled={!sel || isGiven(sel[0], sel[1]) || !selValue}
            aria-label="Erase"
          >
            ⌫
          </button>
        </div>
        <p className="fun-ws__hint fun-no-print">
          Tap a box, then tap a number. Each row, column and coloured block needs 1 to {n} once.
        </p>
      </div>

      {done && (
        <div className="fun-win" role="dialog" aria-label="You won">
          <div className="fun-win__card">
            <div className="fun-win__emoji">🎉</div>
            <h2 className="fun-win__title">Well done!</h2>
            <p className="fun-win__text">You solved the Sudoku in {mmss(seconds)}.</p>
            <div className="fun-win__buttons">
              <button type="button" className="fun-btn fun-btn--green" onClick={newGame}>
                🔄 Play again – new puzzle
              </button>
              <button type="button" className="fun-btn" onClick={onBack}>
                ← Back
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
