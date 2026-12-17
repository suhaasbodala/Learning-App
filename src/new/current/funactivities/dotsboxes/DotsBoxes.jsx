import { useEffect, useMemo, useRef, useState } from 'react';
import PlayersSetup from '../shared/PlayersSetup';
import { chime, makeVoice } from '../shared/feedback';
import { SIZES, allLines, boxesCompletedBy, computerLine, parseLine } from './ai';

const LEVELS = [
  { id: 'easy', label: 'Easy · 3×3', icon: '😀' },
  { id: 'medium', label: 'Medium · 4×4', icon: '🙂' },
  { id: 'hard', label: 'Hard · 5×5', icon: '🤓' },
];

// Size of a name inside a box (in board units; a box is 1 × 1).
const nameSize = (name) => Math.min(0.34, 0.86 / (0.62 * Math.max(name.length, 1)));

/**
 * Dots and Boxes. Players take turns joining two dots. Whoever draws the 4th side
 * of a box wins it (their name goes in it) and plays again.
 * Play with the computer or 2 players on one device.
 */
export default function DotsBoxes({ onBack, soundBaseUrl }) {
  const [game, setGame] = useState(null); // { mode, names, level }
  const [lines, setLines] = useState({}); // lineId → player
  const [boxes, setBoxes] = useState({}); // "r-c" → player
  const [turn, setTurn] = useState(0);
  const [starter, setStarter] = useState(0);
  const [last, setLast] = useState(null);
  const [muted, setMuted] = useState(false);
  const voice = useRef(makeVoice(soundBaseUrl)).current;

  const [R, C] = SIZES[game?.level || 'easy'];
  const every = useMemo(() => allLines(R, C), [R, C]);
  const vsComputer = game?.mode === 'computer';
  const owned = [0, 1].map((p) => Object.values(boxes).filter((v) => v === p).length);
  const over = game && Object.keys(boxes).length === R * C;
  const computerTurn = vsComputer && turn === 1 && !over;

  const draw = (id, player) => {
    const done = boxesCompletedBy(lines, id, R, C);
    setLines((l) => ({ ...l, [id]: player }));
    setLast(id);
    if (done.length) {
      setBoxes((b) => {
        const next = { ...b };
        done.forEach(([r, c]) => {
          next[`${r}-${c}`] = player;
        });
        return next;
      });
      if (!muted) chime([660, 880]);
    } else {
      setTurn(1 - player);
      if (!muted) chime([player ? 440 : 600]);
    }
  };

  // End-of-game voice (once).
  const ended = useRef(false);
  useEffect(() => {
    if (!over || ended.current) return;
    ended.current = true;
    if (muted) return;
    if (owned[0] === owned[1]) chime([523, 523]);
    else if (vsComputer && owned[1] > owned[0]) voice.wrong();
    else voice.good();
  }, [over, owned, muted, vsComputer, voice]);

  // Computer's move.
  useEffect(() => {
    if (!computerTurn) return undefined;
    const t = setTimeout(() => draw(computerLine(lines, R, C, game.level), 1), 600);
    return () => clearTimeout(t);
  });

  const reset = (first) => {
    ended.current = false;
    setLines({});
    setBoxes({});
    setLast(null);
    setStarter(first);
    setTurn(first);
  };

  if (!game) {
    return (
      <PlayersSetup
        title="Dots and Boxes"
        icon="🔲"
        levels={LEVELS}
        levelLabel="Board"
        onBack={onBack}
        onStart={(g) => {
          setGame(g);
          reset(0);
        }}
      />
    );
  }

  const { names } = game;
  let message;
  if (over) {
    if (owned[0] === owned[1]) message = "🤝 It's a draw!";
    else {
      const w = owned[0] > owned[1] ? 0 : 1;
      message = vsComputer && w === 1 ? '🤖 Computer wins! Try again' : `🎉 ${names[w]} wins!`;
    }
  } else message = computerTurn ? '🤖 Computer is thinking…' : `${names[turn]}'s turn – join two dots`;

  const ends = (id) => {
    const { dir, r, c } = parseLine(id);
    return dir === 'h' ? [c, r, c + 1, r] : [c, r, c, r + 1];
  };

  return (
    <div className="fun-page">
      <div className="fun-topbar">
        <button type="button" className="fun-btn" onClick={onBack}>
          ← BACK
        </button>
        <h1 className="fun-topbar__title">Dots and Boxes</h1>
        <button type="button" className="fun-btn fun-btn--light" onClick={() => setGame(null)}>
          👥 Change players
        </button>
        <button type="button" className="fun-btn fun-btn--light" onClick={() => setMuted((m) => !m)} aria-pressed={muted}>
          {muted ? '🔇 Sound off' : '🔊 Sound on'}
        </button>
      </div>

      <div className="fun-db">
        <div className="fun-score" aria-label="Boxes won">
          {[0, 1].map((p) => (
            <div key={p} className={`fun-score__player fun-p${p}${!over && turn === p ? ' fun-score__player--turn' : ''}`}>
              <span className="fun-score__name">
                {p === 1 && vsComputer ? '🤖 ' : ''}
                {names[p]}
              </span>
              <span className="fun-score__num">{owned[p]}</span>
            </div>
          ))}
        </div>

        <p className={`fun-ttt__msg${over ? ' fun-ttt__msg--over' : ''}`} role="status">
          {message}
        </p>

        <svg
          className={`fun-db__board fun-db__board--${game.level}`}
          viewBox={`-0.35 -0.35 ${C + 0.7} ${R + 0.7}`}
          role="group"
          aria-label="Dots and Boxes board"
        >
          {Object.entries(boxes).map(([k, p]) => {
            const [r, c] = k.split('-').map(Number);
            return (
              <g key={k}>
                <rect x={c + 0.06} y={r + 0.06} width={0.88} height={0.88} rx={0.08} className={`fun-db__box fun-p${p}`} />
                <text
                  x={c + 0.5}
                  y={r + 0.53}
                  className={`fun-db__name fun-p${p}`}
                  style={{ fontSize: nameSize(names[p]) }}
                  textAnchor="middle"
                  dominantBaseline="middle"
                >
                  {names[p]}
                </text>
              </g>
            );
          })}

          {every.map((id) => {
            const [x1, y1, x2, y2] = ends(id);
            const p = lines[id];
            if (p !== undefined) {
              return (
                <line
                  key={id}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  className={`fun-db__line fun-p${p}${id === last ? ' fun-db__line--last' : ''}`}
                />
              );
            }
            const disabled = over || computerTurn;
            return (
              <g
                key={id}
                className={`fun-db__slot${disabled ? '' : ' fun-db__slot--open'}`}
                role="button"
                tabIndex={disabled ? -1 : 0}
                aria-label={`Line ${id}`}
                onClick={() => !disabled && draw(id, turn)}
                onKeyDown={(e) => {
                  if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    draw(id, turn);
                  }
                }}
              >
                <line x1={x1} y1={y1} x2={x2} y2={y2} className="fun-db__ghost" />
                <line x1={x1} y1={y1} x2={x2} y2={y2} className="fun-db__hit" />
              </g>
            );
          })}

          {Array.from({ length: (R + 1) * (C + 1) }, (_, i) => (
            <circle key={i} cx={i % (C + 1)} cy={Math.floor(i / (C + 1))} r={0.085} className="fun-db__dot" />
          ))}
        </svg>

        {over && (
          <button type="button" className="fun-btn fun-btn--green fun-ttt__again" onClick={() => reset(1 - starter)}>
            🔄 Play again
          </button>
        )}
        {!over && <p className="fun-ws__hint">Tap between two dots to draw a line. Close a box to win it and play again!</p>}
      </div>
    </div>
  );
}
