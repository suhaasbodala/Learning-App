
import React, { useEffect, useState } from "react";
import "./BondsUpToTwentyQuiz.css";
import { ExamEnded, QuizReward, examIsEnding } from "./QuizFinish";

const TIMER_OPTIONS = [2, 5, 10, 15, 20];

const LEVELS = {
  "1": {
    label: "Level 1 - Find the total",
    blankPosition: "total",
  },
  "2": {
    label: "Level 2 - Find the missing second number",
    blankPosition: "second",
  },
  "3": {
    label: "Level 3 - Find the missing first number",
    blankPosition: "first",
  },
};

const randomInt = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const shuffle = (items) => {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(0, i);
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

const formatTime = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remaining
  ).padStart(2, "0")}`;
};

function generateQuestion(level) {
  let first;
  let second;
  let total;
  let answer;

  if (level === "1") {
    // Level 1: x + y = ____

    first = randomInt(0, 20);
    second = randomInt(0, 20 - first);
    total = first + second;
    answer = total;
  } else if (level === "2") {
    // Level 2: x + ____ = y

    total = randomInt(0, 20);
    first = randomInt(0, total);
    second = total - first;
    answer = second;
  } else {
    // Level 3: ____ + x = y

    total = randomInt(0, 20);
    second = randomInt(0, total);
    first = total - second;
    answer = first;
  }

  const options = new Set([answer]);

  while (options.size < 4) {
    options.add(randomInt(0, 20));
  }

  return {
    first,
    second,
    total,
    blankPosition: LEVELS[level].blankPosition,
    answer,
    options: shuffle([...options]),
  };
}

function BondsUpToTwentyQuiz({ level = "1", onBack }) {
  const [selectedDuration, setSelectedDuration] = useState(5);
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);

  const [timeLeft, setTimeLeft] = useState(5 * 60);
  const [question, setQuestion] = useState(() =>
    generateQuestion(level)
  );

  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [history, setHistory] = useState([]);
  const [examEnded, setExamEnded] = useState(false); // no new question in the last 10 seconds

  useEffect(() => {
    if (!quizStarted || quizCompleted) return undefined;

    const timer = setInterval(() => {
      setTimeLeft((previous) => Math.max(previous - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [quizStarted, quizCompleted]);

  useEffect(() => {
    if (quizStarted && timeLeft === 0) {
      setQuizCompleted(true);
    }
  }, [quizStarted, timeLeft]);

  const startQuiz = () => {
    setExamEnded(false);
    setQuestion(generateQuestion(level));
    setSelectedAnswer(null);
    setQuestionNumber(1);
    setHistory([]);
    setTimeLeft(selectedDuration * 60);
    setQuizCompleted(false);
    setQuizStarted(true);
  };

  const submitAnswer = () => {
    if (
      selectedAnswer === null ||
      quizCompleted ||
      timeLeft === 0
    ) {
      return;
    }

    const record = {
      number: questionNumber,
      first: question.first,
      second: question.second,
      total: question.total,
      blankPosition: question.blankPosition,
      correctAnswer: question.answer,
      selectedAnswer,
      isCorrect: selectedAnswer === question.answer,
    };

    setHistory((previous) => [...previous, record]);

    if (examIsEnding(timeLeft)) {
      setExamEnded(true);
      return;
    }

    setQuestion(generateQuestion(level));
    setSelectedAnswer(null);
    setQuestionNumber((previous) => previous + 1);
  };

  const endTest = () => {
    setQuizCompleted(true);
  };

  const restartQuiz = () => {
    startQuiz();
  };

  const resultHistory = quizCompleted && !examEnded ? [
        ...history,
        {
          number: questionNumber,
          first: question.first,
          second: question.second,
          total: question.total,
          blankPosition: question.blankPosition,
          correctAnswer: question.answer,
          selectedAnswer,
          isCorrect: selectedAnswer === question.answer,
        },
      ]
    : history;

  const correctCount = resultHistory.filter(
    (item) => item.selectedAnswer !== null && item.isCorrect
  ).length;

  const incorrectCount = resultHistory.filter(
    (item) => item.selectedAnswer !== null && !item.isCorrect
  ).length;

  const unansweredCount = resultHistory.filter(
    (item) => item.selectedAnswer === null
  ).length;

  const totalQuestions = resultHistory.length;

  const accuracy =
    totalQuestions > 0
      ? Math.round((correctCount / totalQuestions) * 100)
      : 0;

  const renderEquation = (item) => (
    <>
      <span>
        {item.blankPosition === "first"
          ? "____"
          : item.first}
      </span>

      {" + "}

      <span>
        {item.blankPosition === "second"
          ? "____"
          : item.second}
      </span>

      {" = "}

      <span>
        {item.blankPosition === "total"
          ? "____"
          : item.total}
      </span>
    </>
  );

  // QUIZ SETUP SCREEN

  if (!quizStarted && !quizCompleted) {
    return (
      <main className="b20q-page">
        <button
          className="b20q-back-button"
          type="button"
          onClick={onBack}
        >
          ← BACK TO PRACTICE
        </button>

        <section className="b20q-setup-card">
          <div className="b20q-setup-icon">🔢</div>

          <span className="b20q-eyebrow">MENTAL MATH</span>

          <h1>Bonds up to 20 Quiz</h1>

          <p className="b20q-description">
            Test your number bonds skills before the time runs out!
          </p>

          <div className="b20q-level-display">
            <span>Selected Level</span>
            <strong>{LEVELS[level].label}</strong>
          </div>

          <p className="b20q-hint">
            This quiz will contain only questions from your selected level.
          </p>

          <div className="b20q-setting">
            <label>Select Time</label>

            <div className="b20q-timer-options">
              {TIMER_OPTIONS.map((duration) => (
                <button
                  key={duration}
                  type="button"
                  className={
                    selectedDuration === duration ? "active" : ""
                  }
                  onClick={() => setSelectedDuration(duration)}
                >
                  {duration}
                  <small>min</small>
                </button>
              ))}
            </div>
          </div>

          <button
            className="b20q-primary-button"
            type="button"
            onClick={startQuiz}
          >
            ▶ Start Quiz
          </button>
        </section>
      </main>
    );
  }

  // RESULT SCREEN

  if (quizCompleted) {
    return (
      <main className="b20q-page">
        <button
          className="b20q-back-button"
          type="button"
          onClick={onBack}
        >
          ← BACK TO PRACTICE
        </button>

        <section className="b20q-result-card">
          <QuizReward correct={correctCount} wrong={incorrectCount} />

          <h1>Quiz Completed!</h1>

          <p className="b20q-description">
            Great effort! Here is your performance analysis.
          </p>

          <div className="b20q-score">
            <span>Your Score</span>

            <strong>
              {correctCount} / {totalQuestions}
            </strong>

            <span>{accuracy}% Accuracy</span>
          </div>

          <div className="b20q-result-stats">
            <div className="b20q-stat correct">
              <strong>{correctCount}</strong>
              <span>Correct</span>
            </div>

            <div className="b20q-stat incorrect">
              <strong>{incorrectCount}</strong>
              <span>Incorrect</span>
            </div>

            <div className="b20q-stat unanswered">
              <strong>{unansweredCount}</strong>
              <span>Unanswered</span>
            </div>
          </div>

          <h2 className="b20q-analysis-title">
            Question Analysis
          </h2>

          <div className="b20q-analysis-list">
            {resultHistory.map((item) => (
              <div
                className={`b20q-analysis-item ${
                  item.selectedAnswer === null
                    ? "not-answered"
                    : item.isCorrect
                    ? "answer-correct"
                    : "answer-incorrect"
                }`}
                key={item.number}
              >
                <div className="b20q-analysis-question">
                  <strong>Q{item.number}.</strong>
                  <span>{renderEquation(item)}</span>
                </div>

                <div className="b20q-analysis-answer">
                  Your answer:{" "}
                  <strong>
                    {item.selectedAnswer === null
                      ? "Not answered"
                      : item.selectedAnswer}
                  </strong>
                </div>

                <div className="b20q-analysis-answer">
                  Correct answer:{" "}
                  <strong>{item.correctAnswer}</strong>
                </div>

                <span className="b20q-analysis-status">
                  {item.selectedAnswer === null
                    ? "Not Answered"
                    : item.isCorrect
                    ? "✓ Correct"
                    : "✗ Incorrect"}
                </span>
              </div>
            ))}
          </div>

          <button
            className="b20q-primary-button"
            type="button"
            onClick={restartQuiz}
          >
            Play Again
          </button>

          <button
            className="b20q-secondary-button"
            type="button"
            onClick={onBack}
          >
            Back to Practice
          </button>
        </section>
      </main>
    );
  }

  // ACTIVE QUIZ SCREEN

  return (
    <main className="b20q-page">
      <header className="b20q-quiz-header">
        <button
          className="b20q-back-button"
          type="button"
          onClick={endTest}
        >
          End Test
        </button>

        <div>
          <span className="b20q-eyebrow">
            BONDS UP TO 20 QUIZ
          </span>

          <h1>Find the Missing Number!</h1>

          <p>{LEVELS[level].label}</p>
        </div>
      </header>

      <section className="b20q-quiz-card">
        <div className="b20q-quiz-info">
          <span>Question {questionNumber}</span>
          <span>Answered: {history.length}</span>
          <span>Up to 20</span>
        </div>

        {examEnded && <ExamEnded timeLeft={timeLeft} />}
        <div className="b20q-timer-display">
          ⏰ Time Left: {formatTime(timeLeft)}
        </div>

        <div className="b20q-question">
          <span
            className={
              question.blankPosition === "first"
                ? "b20q-question-mark"
                : ""
            }
          >
            {question.blankPosition === "first"
              ? "____"
              : question.first}
          </span>

          <span className="b20q-plus">+</span>

          <span
            className={
              question.blankPosition === "second"
                ? "b20q-question-mark"
                : ""
            }
          >
            {question.blankPosition === "second"
              ? "____"
              : question.second}
          </span>

          <span className="b20q-equals">=</span>

          <span
            className={
              question.blankPosition === "total"
                ? "b20q-question-mark"
                : ""
            }
          >
            {question.blankPosition === "total"
              ? "____"
              : question.total}
          </span>
        </div>

        <p className="b20q-instruction">
          Select the correct answer.
        </p>

        <div className="b20q-answer-options">
          {question.options.map((option, index) => (
            <button
              type="button"
              key={option}
              className={
                selectedAnswer === option ? "selected" : ""
              }
              onClick={() => setSelectedAnswer(option)}
              aria-pressed={selectedAnswer === option}
            >
              <span>{String.fromCharCode(65 + index)}</span>
              {option}
            </button>
          ))}
        </div>

        <button
          className="b20q-primary-button"
          type="button"
          onClick={submitAnswer}
          disabled={selectedAnswer === null || timeLeft === 0}
        >
          ➡ Next
        </button>

        <button
          className="b20q-end-button"
          type="button"
          onClick={endTest}
        >
          ⛔ End Test
        </button>
      </section>
    </main>
  );
}

export default BondsUpToTwentyQuiz;
