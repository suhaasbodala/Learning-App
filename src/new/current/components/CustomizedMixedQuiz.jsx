import React, { useEffect, useState } from "react";
import { CALENDAR_BANK } from "./mixedBanks";
import { PictureChoice, QuestionVisual } from "./MixedVisuals";
import "./CustomizedMixedLevel.css";
import "./CustomizedMixedQuiz.css";
import { ExamEnded, QuizReward, examIsEnding } from "./QuizFinish";

const TIMER_OPTIONS = [2, 5, 10, 15, 20];

const formatTime = (seconds) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(
    seconds % 60
  ).padStart(2, "0")}`;

const shuffle = (items) => {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

// Levels are used in shuffled rounds so every chosen level comes up
// equally often, and the same level never comes twice in a row.
const pickNext = (round, levelKeys, previousKey) => {
  const pool = round.length > 0 ? [...round] : shuffle(levelKeys);

  if (pool.length > 1 && pool[0] === previousKey) {
    [pool[0], pool[1]] = [pool[1], pool[0]];
  }

  return { key: pool[0], rest: pool.slice(1) };
};

// Empty answer for each kind of question
const emptyAnswer = (question) => (question.kind === "mcq" ? null : []);

const isComplete = (question, answer) => {
  if (question.kind === "mcq") return answer !== null;
  if (question.kind === "blanks") return answer.length === question.answers.length;
  return answer.length === question.answer.length;
};

const isCorrect = (question, answer) => {
  if (!isComplete(question, answer)) return false;
  if (question.kind === "mcq") return answer === question.answer;

  const expected = question.kind === "blanks" ? question.answers : question.answer;
  return answer.every((value, index) => value === expected[index]);
};

// picture options are shown as "Picture B" in the analysis
const optionText = (question, option) =>
  question.optionImages ? `Picture ${option}` : option;

const answerText = (question, answer) => {
  if (question.kind === "mcq") return answer === null ? null : optionText(question, answer);
  return answer.length > 0 ? answer.join(", ") : null;
};

const correctText = (question) => {
  if (question.kind === "mcq") return optionText(question, question.answer);
  if (question.kind === "blanks") return question.answers.join(", ");
  return question.answer.join(", ");
};

/* =========================================
   ONE QUIZ QUESTION (no right / wrong shown)
========================================= */

function QuizQuestion({ question, answer, setAnswer }) {
  // MULTIPLE CHOICE
  if (question.kind === "mcq") {
    return (
      <div className="cml-options">
        {question.options.map((option, index) => (
          <button
            key={option}
            type="button"
            className={`cml-option ${
              question.optionImages ? "mv-picture-option" : ""
            } ${answer === option ? "cmq-selected" : ""}`}
            onClick={() => setAnswer(option)}
            aria-pressed={answer === option}
          >
            <span className="cml-option-letter">
              {String.fromCharCode(65 + index)}
            </span>
            {question.optionImages ? (
              <PictureChoice image={question.optionImages[option]} />
            ) : (
              <span>{option}</span>
            )}
          </button>
        ))}
      </div>
    );
  }

  // FILL IN THE BLANKS
  if (question.kind === "blanks") {
    const addBlank = (option) => {
      if (answer.includes(option) || answer.length >= question.answers.length) {
        return;
      }
      setAnswer([...answer, option]);
    };

    return (
      <>
        <div className="cml-sequence">
          {question.sequence.map((item, index) => {
            const value =
              item.blank !== undefined ? answer[item.blank] : item.text;

            return (
              <React.Fragment key={index}>
                <span
                  className={
                    item.blank === undefined
                      ? "cml-chip"
                      : value
                      ? "cml-chip cml-chip-filled"
                      : "cml-blank"
                  }
                >
                  {value || "?"}
                </span>
                {index < question.sequence.length - 1 && (
                  <span className="cml-comma">,</span>
                )}
              </React.Fragment>
            );
          })}
        </div>

        <p className="cml-progress-text">
          Filled {answer.length} of {question.answers.length} blanks
          {answer.length > 0 && (
            <button
              type="button"
              className="cml-link-button"
              onClick={() => setAnswer(answer.slice(0, -1))}
            >
              ↶ Undo
            </button>
          )}
        </p>

        <div className="cml-options">
          {question.options.map((option, index) => (
            <button
              key={option}
              type="button"
              className={`cml-option ${
                answer.includes(option) ? "cml-option-used" : ""
              }`}
              onClick={() => addBlank(option)}
              disabled={answer.includes(option)}
            >
              <span className="cml-option-letter">
                {String.fromCharCode(65 + index)}
              </span>
              <span>{option}</span>
            </button>
          ))}
        </div>
      </>
    );
  }

  // ARRANGE IN ORDER
  const available = question.items.filter((item) => !answer.includes(item));

  const addItem = (item) => {
    if (!item || answer.includes(item)) return;
    setAnswer([...answer, item]);
  };

  return (
    <>
      <p className="cml-progress-text">
        Click or drag them into the correct order.
      </p>

      <div className="cml-arrange-layout">
        <div className="cml-arrange-column">
          <h3>Available</h3>
          <div className="cml-arrange-list">
            {available.map((item) => (
              <button
                key={item}
                type="button"
                draggable
                onClick={() => addItem(item)}
                onDragStart={(event) => {
                  event.dataTransfer.effectAllowed = "move";
                  event.dataTransfer.setData("text/plain", item);
                }}
              >
                {question.itemImages ? (
                  <PictureChoice image={question.itemImages[item]} />
                ) : (
                  item
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="cml-arrange-column">
          <h3>Your Order</h3>
          <div
            className="cml-arrange-list cml-arrange-drop"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              addItem(event.dataTransfer.getData("text/plain"));
            }}
          >
            {answer.length === 0 ? (
              <span className="cml-placeholder">Click items on the left.</span>
            ) : (
              answer.map((item, index) => (
                <button
                  key={item}
                  type="button"
                  onClick={() =>
                    setAnswer(answer.filter((value) => value !== item))
                  }
                  title="Click to remove"
                >
                  {index + 1}.{" "}
                  {question.itemImages ? (
                    <PictureChoice image={question.itemImages[item]} />
                  ) : (
                    item
                  )}{" "}
                  ×
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="cml-arrange-actions">
        <button
          type="button"
          onClick={() => setAnswer([])}
          disabled={answer.length === 0}
        >
          Reset
        </button>
      </div>
    </>
  );
}

/* =========================================
   CUSTOMIZED MIXED QUIZ
   levelKeys: the levels chosen on the setup screen
   language:  "en" | "te"
========================================= */

function CustomizedMixedQuiz({ levelKeys, language, onBack, bank = CALENDAR_BANK }) {
  const getLevelInfo = bank.getLevelInfo;
  const makeMixedQuestion = bank.makeQuestion;

  const [stage, setStage] = useState("setup"); // setup | quiz | result
  const [duration, setDuration] = useState(5);
  const [timeLeft, setTimeLeft] = useState(5 * 60);

  const [round, setRound] = useState([]);
  const [currentKey, setCurrentKey] = useState(null);
  const [question, setQuestion] = useState(null);
  const [answer, setAnswer] = useState(null);
  const [number, setNumber] = useState(1);
  const [history, setHistory] = useState([]);
  const [examEnded, setExamEnded] = useState(false); // no new question in the last 10 seconds

  // TIMER
  useEffect(() => {
    if (stage !== "quiz") return undefined;

    const timer = setInterval(() => {
      setTimeLeft((previous) => Math.max(previous - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [stage]);

  const makeRecord = () => ({
    number,
    key: currentKey,
    question: question.prompt,
    kind: question.kind,
    selectedAnswer: answerText(question, answer),
    correctAnswer: correctText(question),
    answered: isComplete(question, answer),
    isCorrect: isCorrect(question, answer),
  });

  // Saves the current question (answered or not) and shows the results
  const finish = () => {
    if (stage !== "quiz") return;

    // after "Exam ended" the last answer is already saved
    if (!examEnded) setHistory((previous) => [...previous, makeRecord()]);
    setStage("result");
  };

  // AUTO FINISH WHEN TIME RUNS OUT
  useEffect(() => {
    if (stage === "quiz" && timeLeft === 0) {
      finish();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, timeLeft]);

  const showQuestion = (key, rest) => {
    const next = makeMixedQuestion(key, language);

    setCurrentKey(key);
    setRound(rest);
    setQuestion(next);
    setAnswer(emptyAnswer(next));
  };

  const start = () => {
    setExamEnded(false);
    const { key, rest } = pickNext([], levelKeys, null);

    setHistory([]);
    setNumber(1);
    setTimeLeft(duration * 60);
    showQuestion(key, rest);
    setStage("quiz");
  };

  const next = () => {
    if (!isComplete(question, answer) || timeLeft === 0) return;

    setHistory((previous) => [...previous, makeRecord()]);

    if (examIsEnding(timeLeft)) {
      setExamEnded(true);
      return;
    }

    setNumber((previous) => previous + 1);

    const { key, rest } = pickNext(round, levelKeys, currentKey);
    showQuestion(key, rest);
  };

  /* ---------- SETUP ---------- */

  if (stage === "setup") {
    return (
      <main className="cml-page">
        <button className="cml-back-button" type="button" onClick={onBack}>
          ← BACK
        </button>

        <section className="cml-setup-card cmq-setup-card">
          <div className="cml-setup-icon">📝</div>
          <span className="cml-eyebrow">{bank.title.toUpperCase()}</span>
          <h1>Mixed Quiz</h1>
          <p className="cml-subtitle">
            Answer as many questions as you can before time runs out.
          </p>

          <div className="cmq-level-chips">
            {levelKeys.map((key) => {
              const info = getLevelInfo(key);
              return (
                <span className="cml-level-badge" key={key}>
                  {info.icon} {info.label} – {info.title}
                </span>
              );
            })}
          </div>

          <span className="cml-setting-label">Select Time Limit</span>

          <div className="cmq-times">
            {TIMER_OPTIONS.map((value) => (
              <button
                type="button"
                key={value}
                className={duration === value ? "active" : ""}
                onClick={() => setDuration(value)}
              >
                {value}
                <small>min</small>
              </button>
            ))}
          </div>

          <button type="button" className="cml-start-button" onClick={start}>
            ▶ Start Quiz
          </button>
        </section>
      </main>
    );
  }

  /* ---------- RESULTS ---------- */

  if (stage === "result") {
    const total = history.length;
    const correct = history.filter((item) => item.isCorrect).length;
    const unanswered = history.filter((item) => !item.answered).length;
    const incorrect = total - correct - unanswered;
    const accuracy = total ? Math.round((correct / total) * 100) : 0;

    const levelsUsed = [...new Set(history.map((item) => item.key))];
    const byLevel = levelKeys
      .filter((key) => levelsUsed.includes(key))
      .map((key) => {
        const rows = history.filter((item) => item.key === key);
        return {
          key,
          info: getLevelInfo(key),
          total: rows.length,
          correct: rows.filter((item) => item.isCorrect).length,
        };
      });

    return (
      <main className="cml-page">
        <button className="cml-back-button" type="button" onClick={onBack}>
          ← BACK
        </button>

        <section className="cml-setup-card cml-result-card cmq-result-card">
          <QuizReward correct={correct} wrong={incorrect} />
          <span className="cml-eyebrow">MIXED QUIZ</span>
          <h1>Quiz Completed!</h1>

          <div className="cmq-score">
            <span>Your Score</span>
            <strong>
              {correct} / {total}
            </strong>
            <span>{accuracy}% Accuracy</span>
          </div>

          <div className="cmq-stats">
            <div>
              <strong>{correct}</strong>
              <span>Correct</span>
            </div>
            <div>
              <strong>{incorrect}</strong>
              <span>Incorrect</span>
            </div>
            <div>
              <strong>{unanswered}</strong>
              <span>Unanswered</span>
            </div>
          </div>

          <h2 className="cmq-section-title">Score by Level</h2>

          <div className="cml-result-table">
            {byLevel.map((row) => (
              <div className="cml-result-row" key={row.key}>
                <span className="cml-result-level">
                  {row.info.icon} {row.info.label}
                  <small>{row.info.title}</small>
                </span>
                <span
                  className={`cml-result-score ${
                    row.correct === row.total
                      ? "good"
                      : row.correct === 0
                      ? "low"
                      : ""
                  }`}
                >
                  {row.correct} / {row.total}
                </span>
              </div>
            ))}
          </div>

          <h2 className="cmq-section-title">Question Analysis</h2>

          <div className="cmq-analysis">
            {history.map((item) => (
              <article key={item.number}>
                <small>
                  {getLevelInfo(item.key).icon} {getLevelInfo(item.key).label}
                </small>
                <strong>
                  Q{item.number}. {item.question}
                </strong>
                <p>
                  Your answer: <b>{item.selectedAnswer ?? "Not answered"}</b>
                </p>
                <p>
                  Correct answer: <b>{item.correctAnswer}</b>
                </p>
                <span
                  className={
                    !item.answered
                      ? "cmq-tag cmq-tag-unanswered"
                      : item.isCorrect
                      ? "cmq-tag cmq-tag-correct"
                      : "cmq-tag cmq-tag-wrong"
                  }
                >
                  {!item.answered
                    ? "Not Answered"
                    : item.isCorrect
                    ? "✓ Correct"
                    : "✗ Incorrect"}
                </span>
              </article>
            ))}
          </div>

          <div className="cml-result-actions">
            <button type="button" className="cml-start-button" onClick={start}>
              🔁 Play Again
            </button>
            <button
              type="button"
              className="cml-secondary-button"
              onClick={() => setStage("setup")}
            >
              ⏱ Change Time
            </button>
          </div>
        </section>
      </main>
    );
  }

  /* ---------- ACTIVE QUIZ ---------- */

  const info = getLevelInfo(currentKey);

  return (
    <main className="cml-page">
      <header className="cml-practice-header">
        <button className="cml-back-button" type="button" onClick={onBack}>
          ← BACK
        </button>
        <h2>Mixed Quiz</h2>
        <button type="button" className="cmq-end-button" onClick={finish}>
          ⛔ End Test
        </button>
      </header>

      <section className="cml-question-card">
        {examEnded && <ExamEnded timeLeft={timeLeft} />}
        <div className="cmq-info">
          <span>Question {number}</span>
          <span>Answered: {history.length}</span>
          <span className={timeLeft <= 30 ? "cmq-timer cmq-timer-low" : "cmq-timer"}>
            ⏰ {formatTime(timeLeft)}
          </span>
        </div>

        <div className="cml-question-top">
          <span className="cml-level-badge">
            {info.icon} {info.label} – {info.title}
          </span>
        </div>

        <h2 className="cml-prompt">{question.prompt}</h2>

        <QuestionVisual visual={question.visual} />

        <QuizQuestion
          key={number}
          question={question}
          answer={answer}
          setAnswer={setAnswer}
        />

        <div className="cmq-next-row">
          <button
            type="button"
            className="cml-start-button"
            onClick={next}
            disabled={!isComplete(question, answer) || timeLeft === 0}
          >
            ➡ Next
          </button>
        </div>
      </section>
    </main>
  );
}

export default CustomizedMixedQuiz;