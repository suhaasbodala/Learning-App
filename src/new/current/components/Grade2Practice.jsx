import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AGE_TENGLISH_LEVELS,
  DATE_TENGLISH_LEVELS,
  GRADE2_TOPICS,
  MONTH_TENGLISH_LEVELS,
  WEEK_TENGLISH_LEVELS,
  getGrade2LevelNames,
  makeGrade2QuestionMaker,
} from "./grade2Questions";
import Grade2Worksheet from "./Grade2Worksheet";
import Grade2Quiz from "./Grade2Quiz";
import Grade2Week from "./Grade2Week";
import Grade2Year from "./Grade2Year";
import "./DatePractice.css";
import { usePageLanguage } from "./appLanguage";

/* =========================================
   GRADE 2 – WEEK / MONTH / YEAR PRACTICE
   Same format as Date Practice:
   setup card → Start Practice / Print Questions → Take Quiz
   topic: "week" | "month" | "year" | "date"
========================================= */

function Grade2Practice({ topic, onBack }) {
  const config = GRADE2_TOPICS[topic];

  const makeAnyQuestion = useMemo(() => makeGrade2QuestionMaker(topic), [topic]);
  const levelNames = useMemo(() => getGrade2LevelNames(topic), [topic]);

  // Week 4A – 6B and Month 2 – 8 can be in English or Telugu (written as Tenglish)
  const [language, setLanguage] = usePageLanguage("en", "te");

  // Start on the first question level (not the arranging game)
  const [level, setLevel] = useState(
    () =>
      (config.levels.find((item) => item.type === "questions") ||
        config.levels[0]).value
  );
  const [screen, setScreen] = useState("setup"); // setup | practice | activity | quiz
  const [question, setQuestion] = useState(null);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [score, setScore] = useState(0);
  const [count, setCount] = useState(0);
  const [showWorksheet, setShowWorksheet] = useState(false);

  const timerRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  const levelInfo = config.levels.find((item) => item.value === level);
  // levels that can be in Telugu: Week 4A – 6B, Month 2 – 8, Date 1 – 2 and Age 1 – 4
  const hasTenglish =
    (topic === "week" && WEEK_TENGLISH_LEVELS.includes(level)) ||
    (topic === "month" && MONTH_TENGLISH_LEVELS.includes(level)) ||
    (topic === "date" && DATE_TENGLISH_LEVELS.includes(level)) ||
    (topic === "age" && AGE_TENGLISH_LEVELS.includes(level));
  const questionLanguage = hasTenglish ? language : "en";

  // practice, quiz and print all use the chosen language
  const makeQuestion = useMemo(
    () => (lv) => makeAnyQuestion(lv, questionLanguage),
    [makeAnyQuestion, questionLanguage]
  );
  const isActivity = levelInfo.type === "activity";
  const title = `${config.title} Practice`;

  const playSound = (name) => {
    const audio = new Audio(`/sounds/${name}.mp3`);
    audio.play().catch(() => {});
  };

  const begin = () => {
    clearTimeout(timerRef.current);

    if (isActivity) {
      setScreen("activity");
      return;
    }

    setScore(0);
    setCount(1);
    setSelected(null);
    setFeedback("");
    setQuestion(makeQuestion(level));
    setScreen("practice");
  };

  const nextQuestion = () => {
    // a new question, different from the one just answered
    setQuestion((previous) => {
      let next = makeQuestion(level);
      for (let tries = 0; previous && next.prompt === previous.prompt && tries < 30; tries++) {
        next = makeQuestion(level);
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

  /* ---------- HANDS-ON ACTIVITY (original screens) ---------- */

  if (screen === "activity") {
    if (topic === "week") {
      return <Grade2Week initialLevel={level} onBack={backToSetup} />;
    }

    return <Grade2Year initialLevel={level} onBack={backToSetup} />;
  }

  /* ---------- QUIZ (same format as the Date quiz) ---------- */

  if (screen === "quiz") {
    return (
      <Grade2Quiz
        level={level}
        makeQuestion={makeQuestion}
        title={`${config.title} Quiz`}
        eyebrow={`GRADE 2 ${config.title.toUpperCase()}`}
        levelNames={levelNames}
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
          <div className="date-icon">{config.icon}</div>

          <span className="date-eyebrow">GRADE 2 ACADEMICS</span>

          <h1>{title}</h1>

          <p>Choose a level, then practise, print questions or take a quiz.</p>

          <div className="date-select-grid" style={{ gridTemplateColumns: "1fr" }}>
            <label>
              Select Level

              <select
                value={level}
                onChange={(event) => setLevel(event.target.value)}
              >
                {config.levels.map((item) => (
                  <option key={item.value} value={item.value}>
                    Level {item.value} – {item.name}
                  </option>
                ))}
              </select>
            </label>

            {hasTenglish && (
              <label>
                Language

                <select value={language} onChange={(event) => setLanguage(event.target.value)}>
                  <option value="en">English</option>
                  <option value="te">Telugu</option>
                </select>
              </label>
            )}
          </div>

          <div className="date-level-hint">
            {levelInfo.hint}
            {isActivity && (
              <>
                <br />
                <small>
                  This is a hands-on activity, so print and quiz are not
                  available for this level.
                </small>
              </>
            )}
          </div>

          <div className="date-setup-actions">
            <button
              className="date-primary-button"
              onClick={begin}
              type="button"
            >
              Start Practice
            </button>

            {!isActivity && (
              <button
                className="date-print-button"
                onClick={() => setShowWorksheet(true)}
                type="button"
              >
                🖨️ Print Questions
              </button>
            )}
          </div>
        </section>

        {showWorksheet && (
          <Grade2Worksheet
            level={level}
            language={questionLanguage}
            makeQuestion={makeQuestion}
            title={`Grade 2 ${title}`}
            levelNames={levelNames}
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
        <button
          className="date-back-button"
          onClick={backToSetup}
          type="button"
        >
          ← CHANGE LEVEL
        </button>

        <h2>
          {title} – Level {level}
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
          📝 Take {config.title} Quiz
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
                selected === option && feedback === "correct"
                  ? "date-correct"
                  : ""
              } ${
                selected === option && feedback === "wrong" ? "date-wrong" : ""
              }`}
              onClick={() => answerQuestion(option)}
              disabled={feedback === "correct"}
            >
              <span className="date-option-letter">
                {String.fromCharCode(65 + index)}
              </span>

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
          <div className="date-feedback date-feedback-wrong">
            ✗ Wrong answer! Try again.
          </div>
        )}
      </section>
    </main>
  );
}

export default Grade2Practice;