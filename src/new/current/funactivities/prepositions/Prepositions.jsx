import { useEffect, useRef, useState } from 'react';
import { SLOTS, TRAY, isRight, newRound, sentence } from './data';
import { makeVoice } from '../shared/feedback';

const ROUND = 10;
const SNAP = 30; // how close (in picture units) a drop must be to a place

/* ---------- Toys, drawn around (0, 0), about 24 units across ---------- */
const OL = '#3b2f4a';
const TOY_ART = {
  ball: (
    <g>
      <circle r="11" fill="#e03131" stroke={OL} strokeWidth="1.6" />
      <path d="M-11 0 Q0 -8 11 0" fill="none" stroke="#fff" strokeWidth="2.6" />
      <path d="M-8 6 Q0 1 8 6" fill="none" stroke="#fff" strokeWidth="2" />
    </g>
  ),
  teddy: (
    <g transform="scale(0.62)">
      <circle cx="-8" cy="-16" r="5" fill="#c58a5a" stroke={OL} strokeWidth="2" />
      <circle cx="8" cy="-16" r="5" fill="#c58a5a" stroke={OL} strokeWidth="2" />
      <ellipse cx="0" cy="8" rx="11" ry="12" fill="#c58a5a" stroke={OL} strokeWidth="2.4" />
      <circle cx="0" cy="-9" r="10" fill="#c58a5a" stroke={OL} strokeWidth="2.4" />
      <ellipse cx="0" cy="-5" rx="4.5" ry="3.5" fill="#fff4e6" />
      <circle cx="0" cy="-6" r="1.4" fill={OL} />
      <circle cx="-4" cy="-11" r="1.4" fill={OL} />
      <circle cx="4" cy="-11" r="1.4" fill={OL} />
    </g>
  ),
  book: (
    <g>
      <rect x="-13" y="-9" width="26" height="18" rx="2" fill="#1c7ed6" stroke={OL} strokeWidth="1.6" />
      <rect x="-13" y="-9" width="5" height="18" rx="1" fill="#1864ab" />
      <line x1="-4" y1="-3" x2="9" y2="-3" stroke="#fff" strokeWidth="1.6" />
      <line x1="-4" y1="2" x2="6" y2="2" stroke="#fff" strokeWidth="1.6" />
    </g>
  ),
  apple: (
    <g>
      <path d="M0 -9 Q1 -14 4 -15" fill="none" stroke="#5c3d1e" strokeWidth="2" />
      <ellipse cx="5" cy="-12" rx="4" ry="2" fill="#40c057" transform="rotate(-25 5 -12)" />
      <path d="M0 -7 Q-11 -12 -11 0 Q-10 11 0 10 Q10 11 11 0 Q11 -12 0 -7 Z" fill="#e03131" stroke={OL} strokeWidth="1.6" />
    </g>
  ),
};

/* ---------- The room ---------- */
const Room = () => (
  <>
    <rect width="400" height="250" fill="#fff3e0" />
    <rect x="150" y="40" width="100" height="70" rx="4" fill="#d0ebff" stroke="#a0522d" strokeWidth="5" />
    <line x1="200" y1="40" x2="200" y2="110" stroke="#a0522d" strokeWidth="3" />
    <line x1="150" y1="75" x2="250" y2="75" stroke="#a0522d" strokeWidth="3" />
    <rect y="248" width="400" height="44" fill="#e2b07a" />
    <line x1="0" y1="249" x2="400" y2="249" stroke="#a0522d" strokeWidth="2.5" />
  </>
);
const Sofa = () => (
  <g stroke={OL} strokeWidth="1.6">
    <rect x="14" y="148" width="88" height="60" rx="10" fill="#0ca678" />
    <rect x="8" y="198" width="100" height="36" rx="8" fill="#20c997" />
    <rect x="2" y="178" width="20" height="60" rx="8" fill="#0ca678" />
    <rect x="94" y="178" width="20" height="60" rx="8" fill="#0ca678" />
    <rect x="12" y="236" width="8" height="13" fill="#5c3d1e" />
    <rect x="96" y="236" width="8" height="13" fill="#5c3d1e" />
  </g>
);
const Table = () => (
  <g stroke={OL} strokeWidth="1.6">
    <rect x="158" y="186" width="94" height="10" rx="2" fill="#a0522d" />
    <rect x="166" y="196" width="8" height="53" fill="#8b4513" />
    <rect x="236" y="196" width="8" height="53" fill="#8b4513" />
  </g>
);
const BoxBack = () => <rect x="296" y="199" width="76" height="50" fill="#9c6b3c" stroke={OL} strokeWidth="1.6" />;
const BoxFront = () => (
  <g stroke={OL} strokeWidth="1.6">
    <rect x="296" y="214" width="76" height="35" fill="#d4a373" />
    <line x1="334" y1="214" x2="334" y2="249" stroke="#b08050" strokeWidth="3" />
  </g>
);

/**
 * Prepositions with Telugu instructions. The child drags the toy the instruction
 * names to the right place. Right → "Very good" voice; wrong → "Try again" voice.
 */
export default function Prepositions({ level = 1, onBack, soundBaseUrl }) {
  const [round, setRound] = useState(() => newRound(level, ROUND));
  const [index, setIndex] = useState(0);
  const [placed, setPlaced] = useState({}); // toy → slot id
  const [drag, setDrag] = useState(null); // { toy, x, y, dx, dy }
  const [result, setResult] = useState(null); // 'right' | 'wrong'
  const [firstTry, setFirstTry] = useState(0);
  const [missed, setMissed] = useState(false); // a wrong try for this instruction
  const [showEnglish, setShowEnglish] = useState(false);
  const [muted, setMuted] = useState(false);
  const [teluguVoice, setTeluguVoice] = useState(null);
  const voice = useRef(makeVoice(soundBaseUrl)).current;
  const svgRef = useRef(null);
  const timer = useRef(null);

  const done = index >= round.length;
  const task = round[Math.min(index, round.length - 1)];
  const words = sentence(task);

  useEffect(() => () => clearTimeout(timer.current), []);

  // Read the instruction aloud only if the device has a Telugu voice.
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return undefined;
    const find = () => setTeluguVoice(synth.getVoices().find((v) => v.lang && v.lang.toLowerCase().startsWith('te')) || null);
    find();
    synth.addEventListener?.('voiceschanged', find);
    return () => synth.removeEventListener?.('voiceschanged', find);
  }, []);
  const speak = () => {
    if (!teluguVoice) return;
    const u = new SpeechSynthesisUtterance(words.te);
    u.voice = teluguVoice;
    u.lang = teluguVoice.lang;
    u.rate = 0.85;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  };

  const toPicture = (e) => {
    const svg = svgRef.current;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  };
  const posOf = (toy) => {
    const slot = SLOTS.find((s) => s.id === placed[toy]);
    return slot ? [slot.x, slot.y] : TRAY[toy];
  };

  const startDrag = (e, toy) => {
    if (result || done) return;
    e.preventDefault();
    svgRef.current.setPointerCapture?.(e.pointerId);
    const p = toPicture(e);
    const [x, y] = posOf(toy);
    setDrag({ toy, x, y, dx: x - p.x, dy: y - p.y });
  };
  const moveDrag = (e) => {
    if (!drag) return;
    const p = toPicture(e);
    setDrag((d) => d && { ...d, x: p.x + d.dx, y: p.y + d.dy });
  };
  const nearest = (x, y) =>
    SLOTS.map((s) => ({ s, d: Math.hypot(s.x - x, s.y - y) }))
      .filter(({ d }) => d <= SNAP)
      .sort((a, b) => a.d - b.d)[0]?.s;

  const endDrag = () => {
    if (!drag) return;
    const { toy, x, y } = drag;
    setDrag(null);
    const slot = nearest(x, y);
    if (!slot) {
      setPlaced((p) => {
        const next = { ...p };
        delete next[toy];
        return next;
      });
      return;
    }
    setPlaced((p) => ({ ...p, [toy]: slot.id }));
    if (isRight(task, toy, slot)) {
      setResult('right');
      if (!missed) setFirstTry((n) => n + 1);
      if (!muted) voice.good();
      timer.current = setTimeout(() => {
        setResult(null);
        setPlaced({});
        setMissed(false);
        setIndex((i) => i + 1);
      }, 1700);
    } else {
      setResult('wrong');
      setMissed(true);
      if (!muted) voice.wrong();
      timer.current = setTimeout(() => {
        setResult(null);
        setPlaced((p) => {
          const next = { ...p };
          delete next[toy];
          return next;
        });
      }, 1300);
    }
  };

  const playAgain = () => {
    clearTimeout(timer.current);
    setRound(newRound(level, ROUND));
    setIndex(0);
    setPlaced({});
    setResult(null);
    setFirstTry(0);
    setMissed(false);
  };

  const toyEl = (toy, layer) => {
    if (drag?.toy === toy) return null;
    const slot = SLOTS.find((s) => s.id === placed[toy]);
    if ((slot ? slot.layer : 'front') !== layer) return null;
    const [x, y] = slot ? [slot.x, slot.y] : TRAY[toy];
    const state = slot && result ? ` fun-pp__toy--${result}` : '';
    return (
      <g
        key={toy}
        className={`fun-pp__toy${state}`}
        transform={`translate(${x} ${y}) scale(1.15)`}
        onPointerDown={(e) => startDrag(e, toy)}
        role="button"
        aria-label={`Drag the ${toy}`}
      >
        <circle r="17" fill="transparent" />
        {TOY_ART[toy]}
      </g>
    );
  };
  const toys = Object.keys(TRAY);
  const hover = drag && nearest(drag.x, drag.y);

  return (
    <div className="fun-page">
      <div className="fun-topbar">
        <button type="button" className="fun-btn" onClick={onBack}>
          ← BACK
        </button>
        <h1 className="fun-topbar__title">Where does it go? · Level {level}</h1>
        <button type="button" className="fun-btn fun-btn--light" onClick={() => setMuted((m) => !m)} aria-pressed={muted}>
          {muted ? '🔇 Sound off' : '🔊 Sound on'}
        </button>
      </div>

      <div className="fun-pp">
        <div className="fun-pp__progress" aria-label={`Instruction ${Math.min(index + 1, ROUND)} of ${ROUND}`}>
          {round.map((_, i) => (
            <span key={i} className={`fun-pp__step${i < index ? ' fun-pp__step--done' : i === index ? ' fun-pp__step--now' : ''}`} />
          ))}
        </div>

        <div className={`fun-pp__command${result ? ` fun-pp__command--${result}` : ''}`} role="status">
          <div className="fun-pp__te" lang="te">
            {words.te}
          </div>
          <div className="fun-pp__rom">{words.rom}</div>
          {showEnglish && <div className="fun-pp__en">{words.en}</div>}
          <div className="fun-pp__tools">
            {teluguVoice && (
              <button type="button" className="fun-ws__lock" onClick={speak}>
                🔊 Listen
              </button>
            )}
            <button type="button" className="fun-ws__lock" onClick={() => setShowEnglish((v) => !v)} aria-pressed={showEnglish}>
              {showEnglish ? 'Hide English' : 'English'}
            </button>
          </div>
          {result === 'right' && <div className="fun-pp__badge">✔ Very good!</div>}
          {result === 'wrong' && <div className="fun-pp__badge fun-pp__badge--wrong">✖ Try again</div>}
        </div>

        <svg
          ref={svgRef}
          className="fun-pp__room"
          viewBox="0 0 400 340"
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          role="application"
          aria-label="Room with a sofa, a table and a box. Drag the toys from the shelf."
        >
          <Room />
          {toys.map((t) => toyEl(t, 'back'))}
          <Sofa />
          <Table />
          <BoxBack />
          {toys.map((t) => toyEl(t, 'inside'))}
          <BoxFront />
          <rect x="10" y="296" width="380" height="40" rx="10" className="fun-pp__shelf" />
          {drag &&
            SLOTS.map((s) => (
              <circle key={s.id} cx={s.x} cy={s.y} r="15" className={`fun-pp__slot${hover?.id === s.id ? ' fun-pp__slot--hover' : ''}`} />
            ))}
          {toys.map((t) => toyEl(t, 'front'))}
          {drag && (
            <g className="fun-pp__toy fun-pp__toy--drag" transform={`translate(${drag.x} ${drag.y}) scale(1.3)`}>
              {TOY_ART[drag.toy]}
            </g>
          )}
        </svg>
        <p className="fun-ws__hint">Read the sentence, then drag the toy from the shelf to the right place.</p>
      </div>

      {done && (
        <div className="fun-win" role="dialog" aria-label="Finished">
          <div className="fun-win__card">
            <div className="fun-win__emoji">🧸🎉</div>
            <h2 className="fun-win__title">Well done!</h2>
            <p className="fun-win__text">
              {firstTry} of {ROUND} right the first time.
            </p>
            <div className="fun-win__buttons">
              <button type="button" className="fun-btn fun-btn--green" onClick={playAgain}>
                🔄 Play again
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
