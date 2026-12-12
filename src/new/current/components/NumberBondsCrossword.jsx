import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPuzzle } from "./crosswordGenerator";
import "./NumberBondsCrossword.css";
import MentalMathWorksheet, { PrintQuestionsButton } from "./MentalMathWorksheet";

const LEVELS = [
  { value: 5, label: "Up to 5" },
  { value: 10, label: "Up to 10" },
  { value: 20, label: "Up to 20" },
];

// How long the "Excellent!" message stays before the next crossword appears.
const AUTO_NEXT_DELAY = 1800;

function NumberBondsCrossword({ onBack }) {
  const [level, setLevel] = useState("");
  const [puzzle, setPuzzle] = useState(null);
  const [answers, setAnswers] = useState({});
  const [selectedTile, setSelectedTile] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [checked, setChecked] = useState(false);
  const [solved, setSolved] = useState(false);
  const [puzzleCount, setPuzzleCount] = useState(1);
  const [showPrint, setShowPrint] = useState(false);

  // Shapes already shown in this session — never shown again.
  const usedShapesRef = useRef(new Set());
  const autoNextTimerRef = useRef(null);
  const correctSoundRef = useRef(null);
  const wrongSoundRef = useRef(null);

  const numberTiles = useMemo(() => {
    if (!level) return [];
    return Array.from({ length: Number(level) + 1 }, (_, i) => i);
  }, [level]);

  // Clear the auto-next timer when leaving the page.
  useEffect(() => () => clearTimeout(autoNextTimerRef.current), []);

  const playAudio = (path, ref) => {
    if (!ref.current) ref.current = new Audio(path);
    ref.current.currentTime = 0;
    ref.current.play().catch(() => {});
  };

  const makeNewPuzzle = (max) => {
    const next = createPuzzle(Number(max), usedShapesRef.current);
    usedShapesRef.current.add(next.signature);
    return next;
  };

  const resetBoard = () => {
    clearTimeout(autoNextTimerRef.current);
    setAnswers({});
    setSelectedTile(null);
    setFeedback("");
    setChecked(false);
    setSolved(false);
  };

  const startLevel = (value) => {
    if (!value) return;
    usedShapesRef.current = new Set();
    setLevel(value);
    setPuzzle(makeNewPuzzle(value));
    resetBoard();
    setPuzzleCount(1);
  };

  const nextPuzzle = () => {
    setPuzzle(makeNewPuzzle(level));
    resetBoard();
    setPuzzleCount((previous) => previous + 1);
  };

  const changeLevel = () => {
    resetBoard();
    setLevel("");
    setPuzzle(null);
    setPuzzleCount(1);
  };

  const updateAnswer = (id, value) => {
    if (!puzzle || checked || !puzzle.blankIds.has(id)) return;
    if (value !== "" && !/^\d{1,2}$/.test(value)) return;
    if (value !== "" && Number(value) > Number(level)) return;

    setAnswers((previous) => ({ ...previous, [id]: value }));
    setFeedback("");
  };

  const handleCellClick = (id) => {
    if (selectedTile === null || checked) return;
    updateAnswer(id, String(selectedTile));
    setSelectedTile(null);
  };

  const handleDrop = (event, id) => {
    event.preventDefault();
    const value = event.dataTransfer.getData("text/plain");
    if (value !== "") updateAnswer(id, value);
  };

  const checkAnswers = () => {
    if (!puzzle || checked) return;

    const blankIds = Array.from(puzzle.blankIds);

    const allFilled = blankIds.every(
      (id) => answers[id] !== undefined && answers[id] !== ""
    );

    if (!allFilled) {
      setFeedback("Please fill in all the empty squares.");
      return;
    }

    const allCorrect = blankIds.every(
      (id) => Number(answers[id]) === puzzle.cells[id].answer
    );

    setChecked(true);

    if (allCorrect) {
      setSolved(true);
      setFeedback("Excellent! All answers are correct! 🎉 Loading a new crossword…");
      playAudio("/sounds/very-good.mp3", correctSoundRef);

      // Automatically move on to a new, differently shaped crossword.
      clearTimeout(autoNextTimerRef.current);
      autoNextTimerRef.current = setTimeout(nextPuzzle, AUTO_NEXT_DELAY);
    } else {
      setFeedback("Some answers are incorrect. Try again!");
      playAudio("/sounds/try-again.mp3", wrongSoundRef);
    }
  };

  const tryAgain = () => {
    // Keep the correct answers, clear only the wrong ones.
    setAnswers((previous) => {
      const kept = {};
      Object.entries(previous).forEach(([id, value]) => {
        if (Number(value) === puzzle.cells[id].answer) kept[id] = value;
      });
      return kept;
    });
    setChecked(false);
    setFeedback("");
  };

  if (!level) {
    return (
      <main className="nbcw-page">
        <button className="nbcw-back" type="button" onClick={onBack}>
          ← BACK
        </button>

        <section className="nbcw-level-screen">
          <span className="nbcw-eyebrow">MENTAL MATH</span>
          <h1>Number Bonds Crossword</h1>
          <p>Choose a level to start your puzzle.</p>

          <div className="nbcw-level-card">
            <div className="nbcw-level-icon">＋</div>
            <label htmlFor="nbcw-level">Select Level</label>

            <select
              id="nbcw-level"
              value={level}
              onChange={(event) => startLevel(event.target.value)}
            >
              <option value="">Choose a level</option>
              {LEVELS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <PrintQuestionsButton onClick={() => setShowPrint(true)} />
        </section>

        {showPrint && (
          <MentalMathWorksheet
            title="Number Bonds Crossword"
            kind="crossword"
            levels={LEVELS}
            createPuzzle={createPuzzle}
            onClose={() => setShowPrint(false)}
          />
        )}
      </main>
    );
  }

  return (
    <main className="nbcw-page">
      <button className="nbcw-back" type="button" onClick={changeLevel}>
        ← BACK
      </button>

      <header className="nbcw-header">
        <div>
          <span className="nbcw-eyebrow">MENTAL MATH</span>
          <h1>Number Bonds Crossword</h1>
          <p>
            Puzzle {puzzleCount} · Up to {level}
          </p>
        </div>

        <button className="nbcw-change-level" type="button" onClick={changeLevel}>
          Change Level
        </button>
      </header>

      <section className="nbcw-board-panel">
        <div className="nbcw-panel-heading">
          <h2>Complete the number bonds</h2>
          <span>Fill in the empty squares. Follow the equations across and down.</span>
        </div>

        <div className="nbcw-crossword-scroll">
          <div
            key={puzzle.signature}
            className={`nbcw-crossword-grid ${solved ? "nbcw-grid-solved" : ""}`}
            style={{
              gridTemplateColumns: `repeat(${puzzle.cols}, var(--cell))`,
              gridTemplateRows: `repeat(${puzzle.rows}, var(--cell))`,
            }}
          >
            {puzzle.symbols.map((item) => (
              <div
                key={item.key}
                className="nbcw-cell nbcw-symbol"
                style={{ gridRow: item.row + 1, gridColumn: item.col + 1 }}
              >
                {item.symbol}
              </div>
            ))}

            {Object.values(puzzle.cells).map((cell) => {
              const blank = puzzle.blankIds.has(cell.id);
              const value = blank ? answers[cell.id] ?? "" : cell.answer;
              const isWrong = checked && blank && Number(value) !== cell.answer;

              return (
                <div
                  key={cell.id}
                  className={`nbcw-cell nbcw-number-cell ${
                    blank ? "nbcw-empty-cell" : "nbcw-given-cell"
                  } ${isWrong ? "nbcw-cell-wrong" : ""}`}
                  style={{ gridRow: cell.row + 1, gridColumn: cell.col + 1 }}
                  onDragOver={blank ? (event) => event.preventDefault() : undefined}
                  onDrop={blank ? (event) => handleDrop(event, cell.id) : undefined}
                  onClick={() => handleCellClick(cell.id)}
                >
                  {blank ? (
                    <input
                      type="text"
                      inputMode="numeric"
                      aria-label="Enter a number"
                      value={value}
                      disabled={checked}
                      maxLength={2}
                      onChange={(event) => updateAnswer(cell.id, event.target.value)}
                    />
                  ) : (
                    <span>{value}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="nbcw-tile-section">
          <h3>Number tiles</h3>
          <p>
            Drag a number into an empty square, select a tile and click a square, or type
            directly into a square.
          </p>

          <div className="nbcw-tiles">
            {numberTiles.map((number) => (
              <button
                key={number}
                type="button"
                className={`nbcw-tile ${selectedTile === number ? "nbcw-tile-selected" : ""}`}
                draggable={!checked}
                disabled={checked}
                onDragStart={(event) =>
                  event.dataTransfer.setData("text/plain", String(number))
                }
                onClick={() => setSelectedTile(selectedTile === number ? null : number)}
              >
                {number}
              </button>
            ))}
          </div>
        </div>

        <div className="nbcw-actions">
          {!checked ? (
            <button className="nbcw-primary" type="button" onClick={checkAnswers}>
              Check Answers
            </button>
          ) : (
            <button
              className="nbcw-primary"
              type="button"
              onClick={solved ? nextPuzzle : tryAgain}
            >
              {solved ? "Next Crossword →" : "Try Again"}
            </button>
          )}
        </div>

        {feedback && (
          <p
            className={`nbcw-feedback ${
              solved ? "nbcw-feedback-success" : "nbcw-feedback-error"
            }`}
            role="status"
            aria-live="polite"
          >
            {feedback}
          </p>
        )}
      </section>
    </main>
  );
}

export default NumberBondsCrossword;