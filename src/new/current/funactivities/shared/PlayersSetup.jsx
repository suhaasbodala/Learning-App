import { useState } from 'react';

const STORAGE_KEY = 'fun-players';
const readSaved = () => {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
};
const save = (v) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(v));
  } catch {
    // storage not available
  }
};

export const COMPUTER_NAME = 'Computer';

/**
 * Start screen for 2-player games: asks the players' names and the mode
 * (play with the computer, or two players). Names are remembered on this device.
 * onStart({ mode: 'computer' | 'two', names: [p1, p2], level })
 */
export default function PlayersSetup({ title, icon, levels, levelLabel = 'Level', levelsOnlyVsComputer = false, onStart, onBack }) {
  const saved = readSaved();
  const [mode, setMode] = useState(saved.mode || 'computer');
  const [p1, setP1] = useState(saved.p1 ?? 'Suhaas');
  const [p2, setP2] = useState(saved.p2 ?? '');
  const [level, setLevel] = useState(saved[`level-${title}`] || levels?.[0]?.id);

  const start = (e) => {
    e.preventDefault();
    const name1 = p1.trim() || 'Player 1';
    const name2 = mode === 'computer' ? COMPUTER_NAME : p2.trim() || 'Player 2';
    save({ ...saved, mode, p1: p1.trim(), p2: p2.trim(), [`level-${title}`]: level });
    onStart({ mode, names: [name1, name2], level });
  };

  return (
    <div className="fun-page">
      <div className="fun-topbar">
        <button type="button" className="fun-btn" onClick={onBack}>
          ← BACK
        </button>
      </div>
      <h1 className="fun-title">
        {icon} {title}
      </h1>
      <form className="fun-setup" onSubmit={start}>
        <div className="fun-setup__modes" role="radiogroup" aria-label="Who is playing?">
          <button
            type="button"
            role="radio"
            aria-checked={mode === 'computer'}
            className={`fun-setup__mode${mode === 'computer' ? ' fun-setup__mode--on' : ''}`}
            onClick={() => setMode('computer')}
          >
            <span className="fun-setup__mode-icon">🧒 🆚 🤖</span>
            Play with Computer
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={mode === 'two'}
            className={`fun-setup__mode${mode === 'two' ? ' fun-setup__mode--on' : ''}`}
            onClick={() => setMode('two')}
          >
            <span className="fun-setup__mode-icon">🧒 🆚 🧒</span>
            2 Players
          </button>
        </div>

        <label className="fun-setup__field fun-setup__field--p1">
          <span>{mode === 'two' ? 'Player 1 name' : 'Your name'}</span>
          <input value={p1} maxLength={12} onChange={(e) => setP1(e.target.value)} placeholder="Player 1" autoComplete="off" />
        </label>
        {mode === 'two' && (
          <label className="fun-setup__field fun-setup__field--p2">
            <span>Player 2 name</span>
            <input value={p2} maxLength={12} onChange={(e) => setP2(e.target.value)} placeholder="Player 2" autoComplete="off" />
          </label>
        )}

        {levels && !(levelsOnlyVsComputer && mode === 'two') && (
          <div className="fun-setup__levels" role="radiogroup" aria-label={levelLabel}>
            <span className="fun-setup__levels-label">{levelLabel}</span>
            {levels.map((l) => (
              <button
                key={l.id}
                type="button"
                role="radio"
                aria-checked={level === l.id}
                className={`fun-setup__level${level === l.id ? ' fun-setup__level--on' : ''}`}
                onClick={() => setLevel(l.id)}
              >
                {l.icon} {l.label}
              </button>
            ))}
          </div>
        )}

        <button type="submit" className="fun-btn fun-btn--green fun-setup__start">
          ▶ Start
        </button>
      </form>
    </div>
  );
}
