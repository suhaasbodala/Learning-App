import { useEffect, useRef, useState } from 'react';
import PlayersSetup from '../shared/PlayersSetup';
import { chime, makeVoice } from '../shared/feedback';
import { computerMove, result } from './ai';

const LEVELS = [
  { id: 'easy', label: 'Easy', icon: '😀' },
  { id: 'medium', label: 'Medium', icon: '🙂' },
  { id: 'hard', label: 'Hard', icon: '🤓' },
];
const EMPTY = Array(9).fill(null);

// Font size for a name inside a square: shorter names are bigger.
const nameSize = (name) => {
  const n = name.length;
  const rem = n <= 3 ? 2.6 : n <= 5 ? 2.1 : n <= 7 ? 1.7 : n <= 9 ? 1.35 : 1.1;
  return `min(${rem}rem, ${(rem * 3.6).toFixed(1)}vw)`;
};

/**
 * Tic Tac Toe with the players' names in the squares (instead of X and O).
 * Play with the computer (easy / medium / hard) or 2 players on one device.
 */
export default function TicTacToe({ onBack, soundBaseUrl }) {
  const [game, setGame] = useState(null); // { mode, names, level }
  const [board, setBoard] = useState(EMPTY);
  const [starter, setStarter] = useState(0); // who goes first this round (takes turns each round)
  const [turn, setTurn] = useState(0);
  const [scores, setScores] = useState([0, 0, 0]); // wins of player 1, wins of player 2, draws
  const [muted, setMuted] = useState(false);
  const voice = useRef(makeVoice(soundBaseUrl)).current;

  const over = result(board);
  const vsComputer = game?.mode === 'computer';
  const computerTurn = vsComputer && turn === 1 && !over;

  // Score and sound once, when a round ends.
  const ended = useRef(false);
  useEffect(() => {
    if (!over || ended.current) return;
    ended.current = true;
    setScores((s) => {
      const next = s.slice();
      next[over === 'draw' ? 2 : over.player] += 1;
      return next;
    });
    if (muted) return;
    if (over === 'draw') chime([523, 523]);
    else if (vsComputer && over.player === 1) voice.wrong();
    else voice.good();
  }, [over, muted, vsComputer, voice]);

  // The computer thinks for a moment, then plays.
  useEffect(() => {
    if (!computerTurn) return undefined;
    const t = setTimeout(() => {
      const i = computerMove(board, 1, game.level);
      setBoard((b) => b.map((v, j) => (j === i ? 1 : v)));
      setTurn(0);
      if (!muted) chime([440]);
    }, 650);
    return () => clearTimeout(t);
  }, [computerTurn, board, game, muted]);

  const play = (i) => {
    if (over || board[i] !== null || computerTurn) return;
    setBoard((b) => b.map((v, j) => (j === i ? turn : v)));
    setTurn(1 - turn);
    if (!muted) chime([660]);
  };

  const newRound = () => {
    const first = 1 - starter;
    ended.current = false;
    setStarter(first);
    setTurn(first);
    setBoard(EMPTY);
  };

  if (!game) {
    return (
      <PlayersSetup
        title="Tic Tac Toe"
        icon="⭕"
        levels={LEVELS}
        levelLabel="Computer level"
        levelsOnlyVsComputer
        onBack={onBack}
        onStart={(g) => {
          ended.current = false;
          setGame(g);
          setBoard(EMPTY);
          setStarter(0);
          setTurn(0);
          setScores([0, 0, 0]);
        }}
      />
    );
  }

  const { names } = game;
  const winLine = over && over !== 'draw' ? over.line : [];
  let message;
  if (over === 'draw') message = "🤝 It's a draw!";
  else if (over) message = vsComputer && over.player === 1 ? '🤖 Computer wins! Try again' : `🎉 ${names[over.player]} wins!`;
  else message = computerTurn ? '🤖 Computer is thinking…' : `${names[turn]}'s turn`;

  return (
    <div className="fun-page">
      <div className="fun-topbar">
        <button type="button" className="fun-btn" onClick={onBack}>
          ← BACK
        </button>
        <h1 className="fun-topbar__title">Tic Tac Toe</h1>
        <button type="button" className="fun-btn fun-btn--light" onClick={() => setGame(null)}>
          👥 Change players
        </button>
        <button type="button" className="fun-btn fun-btn--light" onClick={() => setMuted((m) => !m)} aria-pressed={muted}>
          {muted ? '🔇 Sound off' : '🔊 Sound on'}
        </button>
      </div>

      <div className="fun-ttt">
        <div className="fun-score" aria-label="Score">
          {[0, 1].map((p) => (
            <div key={p} className={`fun-score__player fun-p${p}${!over && turn === p ? ' fun-score__player--turn' : ''}`}>
              <span className="fun-score__name">
                {p === 1 && vsComputer ? '🤖 ' : ''}
                {names[p]}
              </span>
              <span className="fun-score__num">{scores[p]}</span>
            </div>
          ))}
          <div className="fun-score__player fun-score__draws">
            <span className="fun-score__name">Draws</span>
            <span className="fun-score__num">{scores[2]}</span>
          </div>
        </div>

        <p className={`fun-ttt__msg${over ? ' fun-ttt__msg--over' : ''}`} role="status">
          {message}
        </p>

        <div className="fun-ttt__board" role="grid" aria-label="Tic Tac Toe board">
          {board.map((v, i) => (
            <button
              key={i}
              type="button"
              className={[
                'fun-ttt__cell',
                v !== null ? `fun-p${v}` : '',
                winLine.includes(i) ? 'fun-ttt__cell--win' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onClick={() => play(i)}
              disabled={v !== null || !!over || computerTurn}
              aria-label={v === null ? `Square ${i + 1}, empty` : `Square ${i + 1}, ${names[v]}`}
            >
              {v !== null && (
                <span className="fun-ttt__name" style={{ fontSize: nameSize(names[v]) }}>
                  {names[v]}
                </span>
              )}
            </button>
          ))}
        </div>

        {over && (
          <button type="button" className="fun-btn fun-btn--green fun-ttt__again" onClick={newRound}>
            🔄 Play again
          </button>
        )}
      </div>
    </div>
  );
}
