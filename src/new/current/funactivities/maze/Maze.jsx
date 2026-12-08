import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DIRS, MAZE_SIZES, newMaze } from './generate';
import { makeVoice, mmss } from '../shared/feedback';
import { printPuzzle } from '../shared/print';

const LABEL = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
const KEYS = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  w: 'up',
  s: 'down',
  a: 'left',
  d: 'right',
};
const same = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];

/**
 * Maze – help the mouse find the path to the cheese.
 * Drag along the path, use the arrow buttons, or the keyboard arrows.
 * Bumping a wall → "Try again" voice; reaching the cheese → "Very good" voice.
 */
export default function Maze({ difficulty = 'easy', onBack, soundBaseUrl }) {
  const size = MAZE_SIZES[difficulty];
  const [maze, setMaze] = useState(() => newMaze(size));
  const [trail, setTrail] = useState(() => [maze.start]);
  const [bump, setBump] = useState(false);
  const [muted, setMuted] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const voice = useRef(makeVoice(soundBaseUrl)).current;
  const lastWrongVoice = useRef(0);
  const svgRef = useRef(null);
  const dragging = useRef(false);

  const pos = trail[trail.length - 1];
  const done = same(pos, maze.goal);

  useEffect(() => {
    if (done) return undefined;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [done, maze]);

  const newGame = useCallback(() => {
    const m = newMaze(size);
    setMaze(m);
    setTrail([m.start]);
    setSeconds(0);
  }, [size]);

  const hitWall = () => {
    setBump(true);
    setTimeout(() => setBump(false), 300);
    const now = Date.now();
    if (!muted && now - lastWrongVoice.current > 2500) {
      lastWrongVoice.current = now;
      voice.wrong();
    }
  };

  // Moves one step from `t` (a trail) in direction `dir`. Returns the new trail, or null if a wall is in the way.
  const step = (t, dir) => {
    const [r, c] = t[t.length - 1];
    const d = DIRS[dir];
    if (maze.cells[r][c][d.wall]) return null;
    const next = [r + d.dr, c + d.dc];
    if (next[0] < 0 || next[1] < 0 || next[0] >= size || next[1] >= size) return null;
    if (t.length > 1 && same(t[t.length - 2], next)) return t.slice(0, -1); // going back rubs out the line
    return [...t, next];
  };

  const finishIfGoal = (t) => {
    if (same(t[t.length - 1], maze.goal) && !muted) voice.good();
  };

  const move = (dir) => {
    if (done) return;
    const t = step(trail, dir);
    if (!t) return hitWall();
    setTrail(t);
    finishIfGoal(t);
    return undefined;
  };

  // Walk toward the cell under the finger, one step at a time, without going through walls.
  const moveToward = (target) => {
    if (done) return;
    let t = trail;
    let blocked = false;
    for (let i = 0; i < size * 2; i++) {
      const [r, c] = t[t.length - 1];
      if (same([r, c], target)) break;
      const wants = [];
      if (target[0] < r) wants.push('up');
      if (target[0] > r) wants.push('down');
      if (target[1] < c) wants.push('left');
      if (target[1] > c) wants.push('right');
      let next = null;
      for (const dir of wants) {
        next = step(t, dir);
        if (next) break;
      }
      if (!next) {
        blocked = true;
        break;
      }
      t = next;
      if (same(t[t.length - 1], maze.goal)) break;
    }
    if (t !== trail) {
      setTrail(t);
      finishIfGoal(t);
    }
    if (blocked) hitWall();
  };

  useEffect(() => {
    const onKey = (e) => {
      const dir = KEYS[e.key];
      if (!dir) return;
      e.preventDefault();
      move(dir);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const cellFromPointer = (e) => {
    const rect = svgRef.current.getBoundingClientRect();
    const span = size + 0.4;
    const x = ((e.clientX - rect.left) / rect.width) * span - 0.2;
    const y = ((e.clientY - rect.top) / rect.height) * span - 0.2;
    const r = Math.floor(y);
    const c = Math.floor(x);
    if (r < 0 || c < 0 || r >= size || c >= size) return null;
    return [r, c];
  };
  const lastCell = useRef(null);
  const onPointerDown = (e) => {
    e.preventDefault();
    dragging.current = true;
    svgRef.current.setPointerCapture?.(e.pointerId);
    const cell = cellFromPointer(e);
    lastCell.current = cell;
    if (cell) moveToward(cell);
  };
  const onPointerMove = (e) => {
    if (!dragging.current) return;
    const cell = cellFromPointer(e);
    if (!cell || same(cell, lastCell.current)) return;
    lastCell.current = cell;
    moveToward(cell);
  };
  const onPointerUp = () => {
    dragging.current = false;
  };

  // All walls as one SVG path.
  const walls = useMemo(() => {
    let d = '';
    maze.cells.forEach((row, r) =>
      row.forEach((cell, c) => {
        if (cell.n) d += `M${c} ${r}H${c + 1}`;
        if (cell.w) d += `M${c} ${r}V${r + 1}`;
        if (r === size - 1 && cell.s) d += `M${c} ${r + 1}H${c + 1}`;
        if (c === size - 1 && cell.e) d += `M${c + 1} ${r}V${r + 1}`;
      }),
    );
    return d;
  }, [maze, size]);

  const line = trail.map(([r, c]) => `${c + 0.5},${r + 0.5}`).join(' ');
  const emoji = { fontSize: 0.72, textAnchor: 'middle', dominantBaseline: 'central' };

  return (
    <div className="fun-page">
      <div className="fun-topbar">
        <button type="button" className="fun-btn" onClick={onBack}>
          ← BACK
        </button>
        <h1 className="fun-topbar__title">Maze · {LABEL[difficulty]}</h1>
        <button type="button" className="fun-btn fun-btn--green" onClick={newGame}>
          🔄 New Maze
        </button>
        <button type="button" className="fun-btn fun-btn--light" onClick={printPuzzle}>
          🖨️ Print
        </button>
        <button type="button" className="fun-btn fun-btn--light" onClick={() => setMuted((m) => !m)} aria-pressed={muted}>
          {muted ? '🔇 Sound off' : '🔊 Sound on'}
        </button>
      </div>

      <div className="fun-mz fun-print">
        <h2 className="fun-print-only fun-print__title">Maze · Help the mouse find the cheese!</h2>
        <div className="fun-mz__status fun-no-print">
          <span>🐭 Find the path to the 🧀</span>
          <span>⏱ {mmss(seconds)}</span>
        </div>
        <svg
          ref={svgRef}
          className={`fun-mz__board${bump ? ' fun-mz__board--bump' : ''}`}
          viewBox={`-0.2 -0.2 ${size + 0.4} ${size + 0.4}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          role="img"
          aria-label="Maze. Use the arrow buttons or arrow keys to move the mouse to the cheese."
        >
          <rect x="0" y="0" width={size} height={size} className="fun-mz__floor" />
          <polyline className="fun-mz__trail fun-no-print" points={line} />
          <path d={walls} className="fun-mz__walls" />
          <text x={maze.goal[1] + 0.5} y={maze.goal[0] + 0.52} style={emoji}>
            🧀
          </text>
          <text className="fun-no-print" x={pos[1] + 0.5} y={pos[0] + 0.52} style={emoji}>
            🐭
          </text>
          <text className="fun-print-only" x={maze.start[1] + 0.5} y={maze.start[0] + 0.52} style={emoji}>
            🐭
          </text>
        </svg>

        <div className="fun-mz__pad fun-no-print" aria-label="Move">
          <button type="button" className="fun-mz__arrow fun-mz__arrow--up" onClick={() => move('up')} aria-label="Up">
            ⬆️
          </button>
          <button type="button" className="fun-mz__arrow fun-mz__arrow--left" onClick={() => move('left')} aria-label="Left">
            ⬅️
          </button>
          <button type="button" className="fun-mz__arrow fun-mz__arrow--right" onClick={() => move('right')} aria-label="Right">
            ➡️
          </button>
          <button type="button" className="fun-mz__arrow fun-mz__arrow--down" onClick={() => move('down')} aria-label="Down">
            ⬇️
          </button>
        </div>
        <p className="fun-ws__hint fun-no-print">Drag the mouse along the path, or use the arrows. Go back to rub out the line.</p>
      </div>

      {done && (
        <div className="fun-win" role="dialog" aria-label="You won">
          <div className="fun-win__card">
            <div className="fun-win__emoji">🧀🎉</div>
            <h2 className="fun-win__title">Well done!</h2>
            <p className="fun-win__text">The mouse found the cheese in {mmss(seconds)}.</p>
            <div className="fun-win__buttons">
              <button type="button" className="fun-btn fun-btn--green" onClick={newGame}>
                🔄 Play again – new maze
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
