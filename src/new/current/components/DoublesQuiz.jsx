
import React, { useEffect, useState } from "react";
import "./BondsUpToTwentyQuiz.css";
import { ExamEnded, QuizReward, examIsEnding } from "./QuizFinish";

const TIMER_OPTIONS = [2, 5, 10, 15, 20];

const LEVELS = {
  "5": { label: "Up to 5", maxNumber: 2 },
  "10": { label: "Up to 10", maxNumber: 5 },
  "15": { label: "Up to 15", maxNumber: 7 },
  "20": { label: "Up to 20", maxNumber: 10 },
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
  const maxNumber = LEVELS[level].maxNumber;
  const number = randomInt(1, maxNumber);
  const answer = number * 2;
  const options = new Set([answer]);

  while (options.size < 4) {
    options.add(randomInt(0, Number(level)));
  }

  return {
    number,
    answer,
    options: shuffle([...options]),
  };
}

function DoublesQuiz({ level = "5", onBack }) {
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

  const makeRecord = () => ({
    number: question.number,
    correctAnswer: question.answer,
    selectedAnswer,
    isCorrect: selectedAnswer === question.answer,
  });

  const submitAnswer = () => {
    if (
      selectedAnswer === null ||
      quizCompleted ||
      timeLeft === 0
    ) {
      return;
    }

    setHistory((previous) => [...previous, makeRecord()]);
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

  const resultHistory = quizCompleted && !examEnded ? [
        ...history,
        {
          number: question.number,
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
      <span>{item.number}</span>
      <span className="b20q-plus">+</span>
      <span>{item.number}</span>
      <span className="b20q-equals">=</span>
      <span>{item.correctAnswer}</span>
    </>
  );

  // QUIZ SETUP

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
          <div className="b20q-setup-icon">🔁</div>

          <span className="b20q-eyebrow">MENTAL MATH</span>

          <h1>Doubles Quiz</h1>

          <p className="b20q-description">
            Test how quickly you can find doubles!
          </p>

          <div className="b20q-level-display">
            <span>Selected Level</span>
            <strong>{LEVELS[level].label}</strong>
          </div>

          <p className="b20q-hint">
            All questions will have the same number added twice.
            The answer will stay within your selected level.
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
            {resultHistory.map((item, index) => (
              <div
                className={`b20q-analysis-item ${
                  item.selectedAnswer === null
                    ? "not-answered"
                    : item.isCorrect
                    ? "answer-correct"
                    : "answer-incorrect"
                }`}
                key={index}
              >
                <div className="b20q-analysis-question">
                  <strong>Q{index + 1}.</strong>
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
            onClick={startQuiz}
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

  // ACTIVE QUIZ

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
            DOUBLES QUIZ
          </span>

          <h1>Find the Double!</h1>

          <p>{LEVELS[level].label}</p>
        </div>
      </header>

      <section className="b20q-quiz-card">
        <div className="b20q-quiz-info">
          <span>Question {questionNumber}</span>
          <span>Answered: {history.length}</span>
          <span>{LEVELS[level].label}</span>
        </div>

        {examEnded && <ExamEnded timeLeft={timeLeft} />}
        <div className="b20q-timer-display">
          ⏰ Time Left: {formatTime(timeLeft)}
        </div>

        <div className="b20q-question">
          <span>{question.number}</span>
          <span className="b20q-plus">+</span>
          <span>{question.number}</span>
          <span className="b20q-equals">=</span>
          <span className="b20q-question-mark">?</span>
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

export default DoublesQuiz;
