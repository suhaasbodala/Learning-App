import { useCallback, useEffect, useRef, useState } from 'react';
import { Picture, newGame } from './scenes';
import { chime, makeVoice, mmss } from '../shared/feedback';
import { printPuzzle } from '../shared/print';
import PinDialog from '../shared/PinDialog';

const LABEL = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

/**
 * Spot the Differences. Two pictures; the right one has some changes
 * (something missing, another colour, or bigger). Tap a difference in either picture.
 * Each find → "Very good" voice. A wrong tap only shows a small ✖ (no voice).
 * The 💡 hint needs the teacher PIN.
 */
export default function SpotDiff({ level = 'easy', onBack, soundBaseUrl }) {
  const [game, setGame] = useState(() => newGame(level));
  const [found, setFound] = useState([]); // difference ids
  const [misses, setMisses] = useState([]); // {key, x, y, pic}
  const [hint, setHint] = useState(null); // difference id being shown
  const [hintsOn, setHintsOn] = useState(false);
  const [askPin, setAskPin] = useState(false);
  const [muted, setMuted] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const voice = useRef(makeVoice(soundBaseUrl)).current;

  const { scene, diffs } = game;
  const done = found.length === diffs.length;

  useEffect(() => {
    if (done) return undefined;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [done, game]);

  const newRound = useCallback(() => {
    setGame((g) => newGame(level, g.scene.id));
    setFound([]);
    setMisses([]);
    setHint(null);
    setSeconds(0);
  }, [level]);

  const tap = (e, pic) => {
    if (done) return;
    const svg = e.currentTarget;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const { x, y } = pt.matrixTransform(svg.getScreenCTM().inverse());
    const hit = diffs
      .filter((d) => !found.includes(d.id))
      .map((d) => ({ d, dist: Math.hypot(d.x - x, d.y - y) }))
      .filter(({ d, dist }) => dist <= d.r + 8)
      .sort((a, b) => a.dist - b.dist)[0];
    if (hit) {
      setFound((f) => [...f, hit.d.id]);
      if (hint === hit.d.id) setHint(null);
      if (!muted) voice.good();
      return;
    }
    if (diffs.some((d) => found.includes(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 8)) return;
    const key = `${Date.now()}-${Math.random()}`;
    setMisses((m) => [...m, { key, x, y, pic }]);
    setTimeout(() => setMisses((m) => m.filter((k) => k.key !== key)), 700);
    if (!muted) chime([200]);
  };

  const showHint = () => {
    const left = diffs.filter((d) => !found.includes(d.id));
    if (!left.length) return;
    const d = left[Math.floor(Math.random() * left.length)];
    setHint(d.id);
    setTimeout(() => setHint((h) => (h === d.id ? null : h)), 2500);
  };

  const marks = (pic) => (
    <>
      {diffs
        .filter((d) => found.includes(d.id))
        .map((d) => (
          <circle key={d.id} cx={d.x} cy={d.y} r={d.r + 4} className="fun-sd2__found" />
        ))}
      {hint &&
        diffs
          .filter((d) => d.id === hint)
          .map((d) => <circle key="hint" cx={d.x} cy={d.y} r={d.r + 10} className="fun-sd2__hint" />)}
      {misses
        .filter((m) => m.pic === pic)
        .map((m) => (
          <text key={m.key} x={m.x} y={m.y} className="fun-sd2__miss" textAnchor="middle" dominantBaseline="central">
            ✖
          </text>
        ))}
    </>
  );

  return (
    <div className="fun-page">
      <div className="fun-topbar">
        <button type="button" className="fun-btn" onClick={onBack}>
          ← BACK
        </button>
        <h1 className="fun-topbar__title">Spot the Differences · {LABEL[level]}</h1>
        <button type="button" className="fun-btn fun-btn--green" onClick={newRound}>
          🔄 New Picture
        </button>
        <button type="button" className="fun-btn fun-btn--light" onClick={printPuzzle}>
          🖨️ Print
        </button>
        <button type="button" className="fun-btn fun-btn--light" onClick={() => setMuted((m) => !m)} aria-pressed={muted}>
          {muted ? '🔇 Sound off' : '🔊 Sound on'}
        </button>
      </div>

      <div className="fun-sd2 fun-print">
        <h2 className="fun-print-only fun-print__title">
          Spot {diffs.length} differences! {scene.emoji} {scene.name}
        </h2>
        <div className="fun-sd2__status fun-no-print">
          <span>
            {scene.emoji} Found{' '}
            <strong>
              {found.length} / {diffs.length}
            </strong>
          </span>
          <span className="fun-sd2__dots" aria-hidden="true">
            {diffs.map((d) => (
              <span key={d.id} className={`fun-sd2__dot${found.includes(d.id) ? ' fun-sd2__dot--on' : ''}`} />
            ))}
          </span>
          <span>⏱ {mmss(seconds)}</span>
          <button
            type="button"
            className="fun-ws__lock"
            onClick={() => (hintsOn ? showHint() : setAskPin(true))}
            disabled={done}
          >
            {hintsOn ? '💡 Show a hint' : '🔒 Hints'}
          </button>
        </div>

        <div className="fun-sd2__pics">
          {[0, 1].map((pic) => (
            <svg
              key={pic}
              className="fun-sd2__pic"
              viewBox="0 0 400 300"
              onPointerDown={(e) => tap(e, pic)}
              role="img"
              aria-label={pic === 0 ? 'Picture 1' : 'Picture 2 – find what is different'}
            >
              <Picture scene={scene} diffs={diffs} changed={pic === 1} />
              <g className="fun-no-print">{marks(pic)}</g>
            </svg>
          ))}
        </div>
        <p className="fun-ws__hint fun-no-print">Tap the things that are different in the two pictures.</p>
      </div>

      {askPin && (
        <PinDialog
          onUnlock={() => {
            setHintsOn(true);
            setAskPin(false);
            showHint();
          }}
          onClose={() => setAskPin(false)}
        />
      )}

      {done && (
        <div className="fun-win" role="dialog" aria-label="You won">
          <div className="fun-win__card">
            <div className="fun-win__emoji">🔍🎉</div>
            <h2 className="fun-win__title">Well done!</h2>
            <p className="fun-win__text">
              You found all {diffs.length} differences in {mmss(seconds)}.
            </p>
            <div className="fun-win__buttons">
              <button type="button" className="fun-btn fun-btn--green" onClick={newRound}>
                🔄 Play again – new picture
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
