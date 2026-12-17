import { useState } from 'react';
import './fun.css';
import WordSearch from './wordsearch/WordSearch';
import Sudoku from './sudoku/Sudoku';
import Maze from './maze/Maze';
import LevelPicker from './shared/LevelPicker';
import TicTacToe from './tictactoe/TicTacToe';
import DotsBoxes from './dotsboxes/DotsBoxes';
import SpotDiff from './spotdiff/SpotDiff';
import Prepositions from './prepositions/Prepositions';
// Same crossword as in Number Bonds (one file, so both places always match).
import NumberBondsCrossword from '../components/NumberBondsCrossword';

// Activities shown on the Fun Activities page. Add new games here later.
const ACTIVITIES = [
  { id: 'wordsearch', icon: '🔤', name: 'Word Search' },
  { id: 'sudoku', icon: '🔢', name: 'Sudoku' },
  { id: 'maze', icon: '🐭', name: 'Maze' },
  { id: 'crossword', icon: '🧩', name: 'Crossword' },
  { id: 'tictactoe', icon: '⭕', name: 'Tic Tac Toe' },
  { id: 'dotsboxes', icon: '🔲', name: 'Dots and Boxes' },
  { id: 'spotdiff', icon: '🔍', name: 'Spot the Differences' },
  { id: 'prepositions', icon: '🧸', name: 'Where does it go?' },
];

const WORD_SEARCH_LEVELS = [
  { id: 1, label: 'Level 1', sub: 'Easy', icon: '🔤' },
  { id: 2, label: 'Level 2', sub: 'Translate to English', icon: '🗣️' },
  { id: 3, label: 'Level 3', sub: 'Picture words', icon: '🍎' },
];

const SUDOKU_SIZES = [
  { id: 4, label: '4 × 4', sub: 'Numbers 1 to 4', icon: '🟩' },
  { id: 6, label: '6 × 6', sub: 'Numbers 1 to 6', icon: '🟨' },
  { id: 9, label: '9 × 9', sub: 'Numbers 1 to 9', icon: '🟥' },
];

const DIFFICULTIES = [
  { id: 'easy', label: 'Easy', icon: '😀' },
  { id: 'medium', label: 'Medium', icon: '🙂' },
  { id: 'hard', label: 'Hard', icon: '🤓' },
];

/**
 * Fun Activities category (self-contained, ad-free).
 * Props:
 *   onExit       – called by BACK on the first page
 *   soundBaseUrl – folder with very-good.mp3 and try-again.mp3 (the app's public/sounds)
 */
export default function FunActivitiesApp({ onExit, soundBaseUrl = '/sounds' }) {
  const [screen, setScreen] = useState({ page: 'home' });
  const go = (page, extra) => setScreen({ page, ...extra });

  // The crossword has its own page style, so it is shown outside fun-root.
  if (screen.page === 'crossword') {
    return <NumberBondsCrossword onBack={() => go('home')} />;
  }

  let content;
  switch (screen.page) {
    case 'wordsearch':
      content = (
        <LevelPicker
          title="Word Search"
          levels={WORD_SEARCH_LEVELS}
          onPick={(l) => go('wordsearch-game', { level: l.id })}
          onBack={() => go('home')}
        />
      );
      break;
    case 'wordsearch-game':
      content = (
        <WordSearch key={screen.level} level={screen.level} soundBaseUrl={soundBaseUrl} onBack={() => go('wordsearch')} />
      );
      break;
    case 'sudoku':
      content = (
        <LevelPicker
          title="Sudoku"
          levels={SUDOKU_SIZES}
          onPick={(l) => go('sudoku-level', { size: l.id })}
          onBack={() => go('home')}
        />
      );
      break;
    case 'sudoku-level':
      content = (
        <LevelPicker
          title={`Sudoku ${screen.size} × ${screen.size}`}
          levels={DIFFICULTIES}
          onPick={(l) => go('sudoku-game', { size: screen.size, difficulty: l.id })}
          onBack={() => go('sudoku')}
        />
      );
      break;
    case 'sudoku-game':
      content = (
        <Sudoku
          key={`${screen.size}-${screen.difficulty}`}
          size={screen.size}
          difficulty={screen.difficulty}
          soundBaseUrl={soundBaseUrl}
          onBack={() => go('sudoku-level', { size: screen.size })}
        />
      );
      break;
    case 'tictactoe':
      content = <TicTacToe soundBaseUrl={soundBaseUrl} onBack={() => go('home')} />;
      break;
    case 'dotsboxes':
      content = <DotsBoxes soundBaseUrl={soundBaseUrl} onBack={() => go('home')} />;
      break;
    case 'spotdiff':
      content = (
        <LevelPicker
          title="Spot the Differences"
          levels={[
            { id: 'easy', label: 'Easy', sub: '5 differences', icon: '😀' },
            { id: 'medium', label: 'Medium', sub: '7 differences', icon: '🙂' },
            { id: 'hard', label: 'Hard', sub: '9 differences', icon: '🤓' },
          ]}
          onPick={(l) => go('spotdiff-game', { level: l.id })}
          onBack={() => go('home')}
        />
      );
      break;
    case 'spotdiff-game':
      content = <SpotDiff key={screen.level} level={screen.level} soundBaseUrl={soundBaseUrl} onBack={() => go('spotdiff')} />;
      break;
    case 'prepositions':
      content = (
        <LevelPicker
          title="Where does it go?"
          levels={[
            { id: 1, label: 'Level 1', sub: 'పైన · కింద · లోపల · పక్కన', icon: '🧸' },
            { id: 2, label: 'Level 2', sub: '+ వెనక · ముందు · మధ్యలో', icon: '📦' },
          ]}
          onPick={(l) => go('prepositions-game', { level: l.id })}
          onBack={() => go('home')}
        />
      );
      break;
    case 'prepositions-game':
      content = (
        <Prepositions key={screen.level} level={screen.level} soundBaseUrl={soundBaseUrl} onBack={() => go('prepositions')} />
      );
      break;
    case 'maze':
      content = (
        <LevelPicker
          title="Maze"
          levels={DIFFICULTIES}
          onPick={(l) => go('maze-game', { difficulty: l.id })}
          onBack={() => go('home')}
        />
      );
      break;
    case 'maze-game':
      content = (
        <Maze key={screen.difficulty} difficulty={screen.difficulty} soundBaseUrl={soundBaseUrl} onBack={() => go('maze')} />
      );
      break;
    default:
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
              <button key={a.id} type="button" className="fun-card" onClick={() => go(a.id)}>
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