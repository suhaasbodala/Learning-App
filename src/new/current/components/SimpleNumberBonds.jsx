import React, { useEffect, useRef, useState } from "react";
import Grade2Worksheet from "./Grade2Worksheet";
import Grade2Quiz from "./Grade2Quiz";
import "./DatePractice.css";

/* =========================================
   SIMPLE NUMBER BONDS  (Mental Math)
   Every question is  x + y = ____
   Levels: answers up to 10, 15 or 20.
   Setup → Start Practice / Print Questions → Take Quiz
   (same screens and look as the Grade 2 practice)
========================================= */

const LEVELS = [
  { value: "1", max: 10, name: "Up to 10", hint: "Add two numbers. The answer is 10 or less." },
  { value: "2", max: 15, name: "Up to 15", hint: "Add two numbers. The answer is 15 or less." },
  { value: "3", max: 20, name: "Up to 20", hint: "Add two numbers. The answer is 20 or less." },
];

const LEVEL_NAMES = Object.fromEntries(LEVELS.map((item) => [item.value, item.name]));

const randomInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

const shuffle = (items) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

// One question: { prompt: "4 + 3 = ____", answer: "7", options: [4 numbers] }
export function makeSimpleBondQuestion(level) {
  const { max } = LEVELS.find((item) => item.value === level) || LEVELS[0];

  // pick the answer first so every total is equally likely
  const sum = randomInt(2, max);
  const x = randomInt(1, sum - 1);
  const y = sum - x;

  // wrong choices close to the right answer
  const wrong = new Set();
  const near = shuffle([-3, -2, -1, 1, 2, 3]);
  for (const step of near) {
    const value = sum + step;
    if (value >= 1 && value <= max + 2) wrong.add(value);
    if (wrong.size === 3) break;
  }

  return {
    prompt: `${x} + ${y} = ____`,
    answer: String(sum),
    options: shuffle([sum, ...wrong]).map(String),
  };
}

// Printed sheet: children write the answer on the line, so no choices.
const makePrintQuestion = (level) => ({ ...makeSimpleBondQuestion(level), options: [] });

function SimpleNumberBonds({ onBack }) {
  const [level, setLevel] = useState("1");
  const [screen, setScreen] = useState("setup"); // setup | practice | quiz
  const [question, setQuestion] = useState(null);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [score, setScore] = useState(0);
  const [count, setCount] = useState(0);
  const [showWorksheet, setShowWorksheet] = useState(false);

  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const levelInfo = LEVELS.find((item) => item.value === level);
  const title = "Simple Number Bonds";

  const playSound = (name) => {
    const audio = new Audio(`/sounds/${name}.mp3`);
    audio.play().catch(() => {});
  };

  const begin = () => {
    clearTimeout(timerRef.current);
    setScore(0);
    setCount(1);
    setSelected(null);
    setFeedback("");
    setQuestion(makeSimpleBondQuestion(level));
    setScreen("practice");
  };

  const nextQuestion = () => {
    // a new question, different from the one just answered
    setQuestion((previous) => {
      let next = makeSimpleBondQuestion(level);
      for (let tries = 0; previous && next.prompt === previous.prompt && tries < 30; tries += 1) {
        next = makeSimpleBondQuestion(level);
      }
      return next;
    });
    setSelected(null);
    setFeedback("");
    setCount((value) => value + 1);
  };

  const answerQuestion = (value) => {
    if (feedback === "correct") return;

    clearTimeout(timerRef.current);
    setSelected(value);

    if (value === question.answer) {
      setScore((value) => value + 1);
      setFeedback("correct");
      playSound("very-good");
      timerRef.current = setTimeout(nextQuestion, 1100);
    } else {
      setFeedback("wrong");
      playSound("try-again");
      timerRef.current = setTimeout(() => {
        setSelected(null);
        setFeedback("");
      }, 900);
    }
  };

  const backToSetup = () => {
    clearTimeout(timerRef.current);
    setScreen("setup");
    setQuestion(null);
    setSelected(null);
    setFeedback("");
  };

  /* ---------- QUIZ ---------- */

  if (screen === "quiz") {
    return (
      <Grade2Quiz
        level={level}
        makeQuestion={makeSimpleBondQuestion}
        title={`${title} Quiz`}
        eyebrow="MENTAL MATH"
        levelNames={LEVEL_NAMES}
        icon="➕"
        onBack={() => setScreen("practice")}
      />
    );
  }

  /* ---------- SETUP ---------- */

  if (screen === "setup") {
    return (
      <main className="date-practice-page">
        <button className="date-back-button" onClick={onBack} type="button">
          ← BACK
        </button>

        <section className="date-setup-card">
          <div className="date-icon">➕</div>

          <span className="date-eyebrow">MENTAL MATH</span>

          <h1>{title}</h1>

          <p>Choose a level, then practise, print questions or take a quiz.</p>

          <div className="date-select-grid" style={{ gridTemplateColumns: "1fr" }}>
            <label>
              Select Level
              <select value={level} onChange={(event) => setLevel(event.target.value)}>
                {LEVELS.map((item) => (
                  <option key={item.value} value={item.value}>
                    Level {item.value} – {item.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="date-level-hint">
            {levelInfo.hint}
            <br />
            <small>Example: 4 + 3 = ____</small>
          </div>

          <div className="date-setup-actions">
            <button className="date-primary-button" onClick={begin} type="button">
              Start Practice
            </button>

            <button
              className="date-print-button"
              onClick={() => setShowWorksheet(true)}
              type="button"
            >
              🖨️ Print Questions
            </button>
          </div>
        </section>

        {showWorksheet && (
          <Grade2Worksheet
            level={level}
            makeQuestion={makePrintQuestion}
            title={title}
            levelNames={LEVEL_NAMES}
            columns={2}
            onClose={() => setShowWorksheet(false)}
          />
        )}
      </main>
    );
  }

  /* ---------- PRACTICE ---------- */

  return (
    <main className="date-practice-page">
      <header className="date-practice-header">
        <button className="date-back-button" onClick={backToSetup} type="button">
          ← CHANGE LEVEL
        </button>

        <h2>
          {title} – {levelInfo.name}
        </h2>

        <div className="date-score">Score: {score}</div>
      </header>

      <div className="date-quiz-area">
        <button
          className="date-quiz-button"
          onClick={() => {
            clearTimeout(timerRef.current);
            setScreen("quiz");
          }}
          type="button"
        >
          📝 Take Quiz
        </button>
      </div>

      <section className="date-question-card">
        <div className="date-question-number">Question {count}</div>

        <h2>{question.prompt}</h2>

        <div className="date-options">
          {question.options.map((option, index) => (
            <button
              key={`${count}-${option}`}
              type="button"
              className={`date-option ${
                selected === option && feedback === "correct" ? "date-correct" : ""
              } ${selected === option && feedback === "wrong" ? "date-wrong" : ""}`}
              onClick={() => answerQuestion(option)}
              disabled={feedback === "correct"}
            >
              <span className="date-option-letter">{String.fromCharCode(65 + index)}</span>
              <span>{option}</span>
            </button>
          ))}
        </div>

        {feedback === "correct" && (
          <div className="date-feedback date-feedback-correct">
            ✓ Correct answer! Very good!
          </div>
        )}

        {feedback === "wrong" && (
          <div className="date-feedback date-feedback-wrong">✗ Wrong answer! Try again.</div>
        )}
      </section>
    </main>
  );
}

export default SimpleNumberBonds;