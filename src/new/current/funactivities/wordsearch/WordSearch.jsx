import { useCallback, useEffect, useRef, useState } from 'react';
import { lineBetween, newPuzzle } from './generate';
import { chime, makeVoice, mmss } from '../shared/feedback';
import { printPuzzle } from '../shared/print';
import PinDialog from '../shared/PinDialog';

// Bright, child-friendly highlight colours (one per found word).
const COLORS = ['#ff6b6b', '#4dabf7', '#51cf66', '#fcc419', '#cc5de8', '#ff922b', '#20c997', '#f06595', '#5c7cfa', '#94d82d'];

const key = ([r, c]) => `${r}-${c}`;

/**
 * Word Search game (ad-free).
 * Select a word by dragging from its first letter to its last,
 * or tap the first letter and then the last letter.
 */
export default function WordSearch({ level = 1, onBack, soundBaseUrl }) {
  const [puzzle, setPuzzle] = useState(() => newPuzzle(level));
  const [found, setFound] = useState([]); // [{ word, cells, color }]
  const [start, setStart] = useState(null); // first cell of the current selection
  const [hover, setHover] = useState(null); // current end cell while dragging
  const [dragging, setDragging] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [muted, setMuted] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [revealed, setRevealed] = useState({}); // Level 2 hints: word → letter positions opened by the bulb
  const [hintsOn, setHintsOn] = useState(false); // hints need the teacher's PIN
  const [askPin, setAskPin] = useState(false);
  const voice = useRef(makeVoice(soundBaseUrl)).current;
  const gridRef = useRef(null);
  const moved = useRef(false);

  const done = found.length === puzzle.words.length;

  useEffect(() => {
    if (done) return undefined;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [done, puzzle]);

  const newGame = useCallback(() => {
    setPuzzle((p) => newPuzzle(level, p.theme.name));
    setFound([]);
    setStart(null);
    setHover(null);
    setSeconds(0);
    setRevealed({});
  }, [level]);

  const sound = (notes) => !muted && chime(notes);

  const selection = start ? lineBetween(start, hover || start) || [start] : [];
  const selected = new Set(selection.map(key));

  const check = (cells) => {
    if (!cells || cells.length < 2) return false;
    const letters = cells.map(([r, c]) => puzzle.grid[r][c]).join('');
    const reversed = letters.split('').reverse().join('');
    const match = puzzle.words.find(
      (w) => (w.word === letters || w.word === reversed) && !found.some((f) => f.word === w.word),
    );
    if (match) {
      const next = [...found, { word: match.word, cells, color: COLORS[found.length % COLORS.length] }];
      setFound(next);
      if (!muted) voice.good(); // "Very good" voice
      return true;
    }
    setWrong(true);
    setTimeout(() => setWrong(false), 350);
    if (!muted) voice.wrong(); // "Try again" voice
    return false;
  };

  const cellAt = (x, y) => {
    const el = document.elementFromPoint(x, y);
    const cell = el && el.closest && el.closest('[data-cell]');
    if (!cell || !gridRef.current?.contains(cell)) return null;
    return cell.dataset.cell.split('-').map(Number);
  };

  const onPointerDown = (e) => {
    if (done) return;
    const cell = cellAt(e.clientX, e.clientY);
    if (!cell) return;
    e.preventDefault();
    moved.current = false;
    // Second tap of "tap first letter, then last letter"
    if (start && !dragging && key(start) !== key(cell)) {
      check(lineBetween(start, cell));
      setStart(null);
      setHover(null);
      return;
    }
    setStart(cell);
    setHover(cell);
    setDragging(true);
    gridRef.current?.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    if (!dragging || !start) return;
    const cell = cellAt(e.clientX, e.clientY);
    if (cell && key(cell) !== key(hover || start)) {
      moved.current = true;
      if (lineBetween(start, cell)) setHover(cell);
    }
  };

  const onPointerUp = () => {
    if (!dragging) return;
    setDragging(false);
    if (moved.current && hover && key(hover) !== key(start)) {
      check(lineBetween(start, hover));
      setStart(null);
      setHover(null);
    }
    // A plain tap keeps the first letter selected, waiting for the last letter.
  };

  const n = puzzle.size;
  const isFound = (w) => found.find((f) => f.word === w);
  const shownLetters = (w) => new Set([...(w.reveal || []), ...(revealed[w.word] || [])]);
  const pattern = (w) => {
    const shown = shownLetters(w);
    return w.word
      .split('')
      .map((ch, i) => (shown.has(i) ? ch : '_'))
      .join(' ');
  };
  // 💡 opens the first letter first, then one more letter at a random position each time.
  const hint = (w) => {
    const shown = shownLetters(w);
    const hidden = w.word.split('').map((_, i) => i).filter((i) => !shown.has(i));
    if (!hidden.length) return;
    const pick = !shown.has(0) ? 0 : hidden[Math.floor(Math.random() * hidden.length)];
    setRevealed((r) => ({ ...r, [w.word]: [...(r[w.word] || []), pick] }));
    sound([880]);
  };

  return (
    <div className="fun-page">
      <div className="fun-topbar">
        <button type="button" className="fun-btn" onClick={onBack}>
          ← BACK
        </button>
        <h1 className="fun-topbar__title">Word Search · Level {level}</h1>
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

      <div className="fun-ws fun-print">
        <h2 className="fun-print-only fun-print__title">
          Word Search · Level {level} · {puzzle.theme.emoji} {puzzle.theme.name}
        </h2>
        <div className="fun-ws__board">
          <div className="fun-ws__status">
            <span className="fun-ws__theme">
              {puzzle.theme.emoji} {puzzle.theme.name}
            </span>
            <span>
              ⭐ {found.length} / {puzzle.words.length}
            </span>
            <span>⏱ {mmss(seconds)}</span>
          </div>

          <div
            className={`fun-ws__grid${wrong ? ' fun-ws__grid--wrong' : ''}`}
            ref={gridRef}
            style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            role="grid"
            aria-label="Word search letters"
          >
            <svg className="fun-ws__bands" viewBox={`0 0 ${n} ${n}`} preserveAspectRatio="none" aria-hidden="true">
              {found.map((f) => {
                const [a, b] = [f.cells[0], f.cells[f.cells.length - 1]];
                return (
                  <line
                    key={f.word}
                    x1={a[1] + 0.5}
                    y1={a[0] + 0.5}
                    x2={b[1] + 0.5}
                    y2={b[0] + 0.5}
                    stroke={f.color}
                    strokeWidth="0.78"
                    strokeLinecap="round"
                    opacity="0.55"
                  />
                );
              })}
              {selection.length > 0 && (
                <line
                  x1={selection[0][1] + 0.5}
                  y1={selection[0][0] + 0.5}
                  x2={selection[selection.length - 1][1] + 0.5}
                  y2={selection[selection.length - 1][0] + 0.5}
                  stroke="#7c5cff"
                  strokeWidth="0.78"
                  strokeLinecap="round"
                  opacity="0.45"
                />
              )}
            </svg>
            {puzzle.grid.map((row, r) =>
              row.map((letter, c) => (
                <div
                  key={`${r}-${c}`}
                  data-cell={`${r}-${c}`}
                  className={`fun-ws__cell${selected.has(`${r}-${c}`) ? ' fun-ws__cell--sel' : ''}`}
                  role="gridcell"
                  aria-label={letter}
                >
                  {letter}
                </div>
              )),
            )}
          </div>
          <p className="fun-ws__hint">Drag from the first letter to the last letter — or tap the first letter, then the last.</p>
        </div>

        <aside className="fun-ws__words" aria-label="Words to find">
          <h2 className="fun-ws__words-title">
            {puzzle.words[0]?.pic ? 'What is in the picture?' : puzzle.words[0]?.clue ? 'Translate to English' : 'Find these words'}
          </h2>
          {puzzle.words[0]?.clue && (
            <button
              type="button"
              className="fun-ws__lock"
              onClick={() => (hintsOn ? setHintsOn(false) : setAskPin(true))}
              title={hintsOn ? 'Lock hints' : 'Teacher: unlock hints'}
            >
              {hintsOn ? '🔓 Hints on – tap to lock' : '🔒 Hints'}
            </button>
          )}
          <ul className={puzzle.words[0]?.clue ? 'fun-ws__clues' : undefined}>
            {puzzle.words.map((w) => {
              const f = isFound(w.word);
              if (w.clue) {
                const full = shownLetters(w).size >= w.word.length;
                return (
                  <li key={w.word} className={`fun-ws__clue${f ? ' fun-ws__word--found' : ''}`} style={f ? { '--fun-word-color': f.color } : undefined}>
                    {w.pic ? (
                      <span className="fun-ws__clue-pic" role="img" aria-label="picture">
                        {w.pic}
                      </span>
                    ) : (
                      <span className="fun-ws__clue-te">{w.clue} =</span>
                    )}
                    <span className="fun-ws__clue-en" aria-label={f ? w.word : `${w.word.length} letters: ${pattern(w)}`}>
                      {f
                        ? `✔ ${w.word}`
                        : pattern(w)
                            .split(' ')
                            .map((ch, i) => (
                              <span key={i} className={`fun-ws__slot${ch === '_' ? '' : ' fun-ws__slot--open'}`}>
                                {ch === '_' ? '' : ch}
                              </span>
                            ))}
                    </span>
                    {!f && hintsOn && (
                      <button
                        type="button"
                        className="fun-ws__bulb"
                        onClick={() => hint(w)}
                        disabled={full}
                        aria-label={`Hint for ${w.clue}`}
                        title="Show one letter"
                      >
                        💡
                      </button>
                    )}
                  </li>
                );
              }
              return (
                <li key={w.word} className={f ? 'fun-ws__word--found' : ''} style={f ? { '--fun-word-color': f.color } : undefined}>
                  {f ? '✔ ' : ''}
                  {w.word}
                </li>
              );
            })}
          </ul>
        </aside>
      </div>

      {askPin && (
        <PinDialog
          onUnlock={() => {
            setHintsOn(true);
            setAskPin(false);
          }}
          onClose={() => setAskPin(false)}
        />
      )}

      {done && (
        <div className="fun-win" role="dialog" aria-label="You won">
          <div className="fun-win__card">
            <div className="fun-win__emoji">🎉</div>
            <h2 className="fun-win__title">Well done!</h2>
            <p className="fun-win__text">
              You found all {puzzle.words.length} words in {mmss(seconds)}.
            </p>
            <div className="fun-win__buttons">
              <button type="button" className="fun-btn fun-btn--green" onClick={newGame}>
                🔄 Play again – new words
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
