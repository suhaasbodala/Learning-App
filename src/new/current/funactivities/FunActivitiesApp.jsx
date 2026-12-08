import { useState } from 'react';
import './fun.css';
import WordSearch from './wordsearch/WordSearch';

// Activities shown on the Fun Activities page. Add new games here later.
const ACTIVITIES = [{ id: 'wordsearch', icon: '🔤', name: 'Word Search' }];

const WORD_SEARCH_LEVELS = [
  { level: 1, label: 'Level 1', sub: 'Easy', icon: '🔤', ready: true },
  { level: 2, label: 'Level 2', sub: 'Translate to English', icon: '🗣️', ready: true },
  { level: 3, label: 'Level 3', sub: 'Coming soon', ready: false },
];

/**
 * Fun Activities category (self-contained, ad-free).
 * Props: onExit – called by BACK on the first page.
 */
export default function FunActivitiesApp({ onExit }) {
  const [screen, setScreen] = useState({ page: 'home' });

  let content;
  if (screen.page === 'wordsearch-game') {
    content = <WordSearch key={screen.level} level={screen.level} onBack={() => setScreen({ page: 'wordsearch' })} />;
  } else if (screen.page === 'wordsearch') {
    content = (
      <div className="fun-page">
        <div className="fun-topbar">
          <button type="button" className="fun-btn" onClick={() => setScreen({ page: 'home' })}>
            ← BACK
          </button>
        </div>
        <h1 className="fun-title">Word Search</h1>
        <div className="fun-cards">
          {WORD_SEARCH_LEVELS.map((l) => (
            <button
              key={l.level}
              type="button"
              className={`fun-card${l.ready ? '' : ' fun-card--soon'}`}
              disabled={!l.ready}
              onClick={() => setScreen({ page: 'wordsearch-game', level: l.level })}
            >
              <span className="fun-card__icon">{l.ready ? l.icon : '🔒'}</span>
              <span className="fun-card__name">{l.label}</span>
              <span className="fun-card__sub">{l.sub}</span>
            </button>
          ))}
        </div>
      </div>
    );
  } else {
    content = (
      <div className="fun-page">
        {onExit && (
          <div className="fun-topbar">
            <button type="button" className="fun-btn" onClick={onExit}>
              ← BACK
            </button>
          </div>
        )}
        <h1 className="fun-title">Fun Activities</h1>
        <div className="fun-cards">
          {ACTIVITIES.map((a) => (
            <button key={a.id} type="button" className="fun-card" onClick={() => setScreen({ page: a.id })}>
              <span className="fun-card__icon">{a.icon}</span>
              <span className="fun-card__name">{a.name}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return <div className="fun-root">{content}</div>;
}
