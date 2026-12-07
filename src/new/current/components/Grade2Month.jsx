
import React, { useEffect, useRef, useState } from "react";
import "./Grade2Month.css";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const ORDINALS = [
  "First",
  "Second",
  "Third",
  "Fourth",
  "Fifth",
  "Sixth",
  "Seventh",
  "Eighth",
  "Ninth",
  "Tenth",
  "Eleventh",
  "Twelfth",
];

const LEVELS = [
  { value: "1", label: "Level 1 - Months in Order" },
  { value: "2", label: "Level 2 - Before Months" },
  { value: "3", label: "Level 3 - After Months" },
  { value: "4", label: "Level 4 - Days in a Month" },
];

const TIMER_OPTIONS = [2, 5, 10, 15, 20];
const QUIZ_QUESTION_LIMIT = 50;

const randomInt = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const shuffleArray = (array) => {
  const result = [...array];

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

// Generate four month options
const generateMonthOptions = (answer) => {
  const wrongOptions = shuffleArray(
    MONTHS.filter((month) => month !== answer)
  ).slice(0, 3);

  return shuffleArray([answer, ...wrongOptions]);
};

// LEVEL 1 - MONTHS IN ORDER
const generateLevel1Question = () => {
  const index = randomInt(0, 11);

  return {
    question: `What is the ${ORDINALS[index]} month of the year?`,
    answer: MONTHS[index],
    instruction: "Choose the correct month.",
  };
};

// LEVEL 2 - BEFORE MONTH
const generateLevel2Question = () => {
  const index = randomInt(0, 11);

  return {
    question: `Which month comes before ${MONTHS[index]}?`,
    answer: MONTHS[(index + 11) % 12],
    instruction: "Find the month that comes before.",
  };
};

// LEVEL 3 - AFTER MONTH
const generateLevel3Question = () => {
  const index = randomInt(0, 11);

  return {
    question: `Which month comes after ${MONTHS[index]}?`,
    answer: MONTHS[(index + 1) % 12],
    instruction: "Find the month that comes after.",
  };
};

// DAYS IN EACH MONTH
const MONTH_DAYS = {
  January: 31,
  February: 28,
  March: 31,
  April: 30,
  May: 31,
  June: 30,
  July: 31,
  August: 31,
  September: 30,
  October: 31,
  November: 30,
  December: 31,
};

// LEVEL 4 - NUMBER OF DAYS IN A MONTH
const generateLevel4Question = () => {
  const month = MONTHS[randomInt(0, 11)];

  return {
    question: `How many days are there in ${month}?`,
    answer: MONTH_DAYS[month],
    instruction: "Choose the correct number of days.",
  };
};

const generateQuestion = (level) => {
  switch (level) {
    case "1":
      return generateLevel1Question();
    case "2":
      return generateLevel2Question();
    case "3":
      return generateLevel3Question();
    case "4":
      return generateLevel4Question();
    default:
      return generateLevel1Question();
  }
};

const generateOptions = (question) => {
  if (question.options) {
    return question.options;
  }

  if (typeof question.answer === "number") {
    return shuffleArray([28, 29, 30, 31]);
  }

  return generateMonthOptions(question.answer);
};

const generateQuizQuestion = (level) => {
  const question = generateQuestion(level);

  return {
    ...question,
    options: generateOptions(question),
  };
};

function Grade2Month({ onBack }) {
  const [selectedLevel, setSelectedLevel] = useState("");
  const [selectedMode, setSelectedMode] = useState("");

  // PRACTICE STATES
  const [practiceQuestion, setPracticeQuestion] = useState(null);
  const [practiceOptions, setPracticeOptions] = useState([]);
  const [practiceSelectedAnswer, setPracticeSelectedAnswer] =
    useState(null);
  const [practiceFeedback, setPracticeFeedback] = useState("");
  const [practiceQuestionNumber, setPracticeQuestionNumber] =
    useState(1);
  const [practiceProcessing, setPracticeProcessing] = useState(false);

  // QUIZ STATES
  const [selectedDuration, setSelectedDuration] = useState(5);
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(5 * 60);

  const [quizQuestion, setQuizQuestion] = useState(null);
  const [quizQuestionNumber, setQuizQuestionNumber] = useState(1);
  const [quizSelectedAnswer, setQuizSelectedAnswer] = useState(null);
  const [quizHistory, setQuizHistory] = useState([]);

  const timerRef = useRef(null);
  const practiceTimerRef = useRef(null);

  const currentLevel = LEVELS.find(
    (level) => level.value === selectedLevel
  );

  const playSound = (fileName) => {
    try {
      const audio = new Audio(`/sounds/${fileName}`);
      audio.currentTime = 0;

      const promise = audio.play();

      if (promise && promise.catch) {
        promise.catch(() => {});
      }
    } catch (error) {
      // Continue if audio is unavailable.
    }
  };

  const clearTimers = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (practiceTimerRef.current) {
      clearTimeout(practiceTimerRef.current);
      practiceTimerRef.current = null;
    }
  };

  // QUIZ TIMER
  useEffect(() => {
    if (!quizStarted || quizCompleted) {
      return undefined;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((previous) => Math.max(previous - 1, 0));
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [quizStarted, quizCompleted]);

  // AUTOMATICALLY END QUIZ WHEN TIME RUNS OUT
  useEffect(() => {
    if (
      quizStarted &&
      !quizCompleted &&
      timeLeft === 0 &&
      quizQuestion
    ) {
      setQuizHistory((previous) => [
        ...previous,
        {
          question: quizQuestion.question,
          selectedAnswer: quizSelectedAnswer,
          correctAnswer: quizQuestion.answer,
          isCorrect:
            quizSelectedAnswer !== null &&
            quizSelectedAnswer === quizQuestion.answer,
        },
      ]);

      setQuizStarted(false);
      setQuizCompleted(true);
      clearTimers();
    }
  }, [
    timeLeft,
    quizStarted,
    quizCompleted,
    quizQuestion,
    quizSelectedAnswer,
  ]);

  useEffect(() => {
    return () => clearTimers();
  }, []);

  // START PRACTICE
  const startPractice = () => {
    clearTimers();

    const question = generateQuestion(selectedLevel);

    setPracticeQuestion(question);
    setPracticeOptions(generateOptions(question));
    setPracticeSelectedAnswer(null);
    setPracticeFeedback("");
    setPracticeQuestionNumber(1);
    setPracticeProcessing(false);
    setSelectedMode("practice");
  };

  // PRACTICE ANSWER
  const handlePracticeAnswer = (answer) => {
    if (
      practiceProcessing ||
      practiceSelectedAnswer !== null ||
      !practiceQuestion
    ) {
      return;
    }

    setPracticeSelectedAnswer(answer);

    if (answer === practiceQuestion.answer) {
      playSound("very-good.mp3");
      setPracticeFeedback("correct");
      setPracticeProcessing(true);

      practiceTimerRef.current = setTimeout(() => {
        const nextQuestion = generateQuestion(selectedLevel);

        setPracticeQuestion(nextQuestion);
        setPracticeOptions(generateOptions(nextQuestion));
        setPracticeSelectedAnswer(null);
        setPracticeFeedback("");
        setPracticeQuestionNumber((previous) => previous + 1);
        setPracticeProcessing(false);
      }, 800);
    } else {
      playSound("try-again.mp3");
      setPracticeFeedback("wrong");
      setPracticeProcessing(true);

      practiceTimerRef.current = setTimeout(() => {
        setPracticeSelectedAnswer(null);
        setPracticeFeedback("");
        setPracticeProcessing(false);
      }, 800);
    }
  };

  // START QUIZ
  const startQuiz = () => {
    clearTimers();

    setQuizQuestion(generateQuizQuestion(selectedLevel));
    setQuizQuestionNumber(1);
    setQuizSelectedAnswer(null);
    setQuizHistory([]);
    setTimeLeft(selectedDuration * 60);
    setQuizCompleted(false);
    setQuizStarted(true);
    setSelectedMode("quiz");
  };

  // CURRENT QUESTION RECORD
  const createQuizRecord = () => ({
    question: quizQuestion.question,
    selectedAnswer: quizSelectedAnswer,
    correctAnswer: quizQuestion.answer,
    isCorrect:
      quizSelectedAnswer !== null &&
      quizSelectedAnswer === quizQuestion.answer,
  });

  // NEXT BUTTON
  const submitQuizAnswer = () => {
    if (
      quizSelectedAnswer === null ||
      quizCompleted ||
      !quizStarted ||
      timeLeft === 0 ||
      !quizQuestion
    ) {
      return;
    }

    const updatedHistory = [
      ...quizHistory,
      createQuizRecord(),
    ];

    setQuizHistory(updatedHistory);

    if (quizQuestionNumber >= QUIZ_QUESTION_LIMIT) {
      setQuizStarted(false);
      setQuizCompleted(true);
      clearTimers();
      return;
    }

    setQuizQuestion(generateQuizQuestion(selectedLevel));
    setQuizSelectedAnswer(null);
    setQuizQuestionNumber((previous) => previous + 1);
  };

  // END TEST
  const endQuiz = () => {
    if (!quizStarted || !quizQuestion) {
      setQuizCompleted(true);
      setQuizStarted(false);
      clearTimers();
      return;
    }

    setQuizHistory((previous) => [
      ...previous,
      createQuizRecord(),
    ]);

    setQuizStarted(false);
    setQuizCompleted(true);
    clearTimers();
  };

  // BACK TO PRACTICE / QUIZ
  const backToModes = () => {
    clearTimers();

    setSelectedMode("");
    setPracticeQuestion(null);
    setPracticeOptions([]);
    setPracticeSelectedAnswer(null);
    setPracticeFeedback("");
    setPracticeQuestionNumber(1);
    setPracticeProcessing(false);

    setQuizStarted(false);
    setQuizCompleted(false);
    setQuizQuestion(null);
    setQuizQuestionNumber(1);
    setQuizSelectedAnswer(null);
    setQuizHistory([]);
    setTimeLeft(selectedDuration * 60);
  };

  const backToLevels = () => {
    backToModes();
    setSelectedLevel("");
  };

  // RESULTS
  const correctCount = quizHistory.filter(
    (item) => item.selectedAnswer !== null && item.isCorrect
  ).length;

  const incorrectCount = quizHistory.filter(
    (item) => item.selectedAnswer !== null && !item.isCorrect
  ).length;

  const unansweredCount = quizHistory.filter(
    (item) => item.selectedAnswer === null
  ).length;

  const totalQuestions = quizHistory.length;

  const accuracy =
    totalQuestions > 0
      ? Math.round((correctCount / totalQuestions) * 100)
      : 0;

  // LEVEL SELECTION
  if (!selectedLevel) {
    return (
      <main className="grade2-month-page">
        <button
          className="grade2-month-back-button"
          type="button"
          onClick={onBack}
        >
          ← BACK
        </button>

        <h1>Grade 2 - Month</h1>

        <p className="grade2-month-subtitle">
          Choose a level
        </p>

        <div className="grade2-month-level-container">
          <label htmlFor="grade2-month-level">
            Select Level
          </label>

          <select
            id="grade2-month-level"
            className="grade2-month-level-select"
            value={selectedLevel}
            onChange={(event) =>
              setSelectedLevel(event.target.value)
            }
          >
            <option value="">Choose a level</option>

            {LEVELS.map((level) => (
              <option key={level.value} value={level.value}>
                {level.label}
              </option>
            ))}
          </select>
        </div>

      </main>
    );
  }

  // PRACTICE / QUIZ SELECTION
  if (!selectedMode) {
    return (
      <main className="grade2-month-page">
        <button
          className="grade2-month-back-button"
          type="button"
          onClick={backToLevels}
        >
          ← LEVELS
        </button>

        <h1>Grade 2 - Month</h1>

        <p className="grade2-month-subtitle">
          {currentLevel?.label}
        </p>

        <h2 className="grade2-month-mode-heading">
          Choose an activity
        </h2>

        <div className="grade2-month-mode-container">
          <button
            className="grade2-month-mode-card"
            type="button"
            onClick={startPractice}
          >
            <span className="grade2-month-mode-icon">📖</span>
            <span>Practice</span>
            <small>Learn and practise questions</small>
          </button>

          <button
            className="grade2-month-mode-card"
            type="button"
            onClick={() => setSelectedMode("quiz-setup")}
          >
            <span className="grade2-month-mode-icon">📝</span>
            <span>Quiz</span>
            <small>Test your knowledge</small>
          </button>
        </div>
      </main>
    );
  }

  // QUIZ SETUP
  if (selectedMode === "quiz-setup") {
    return (
      <main className="grade2-month-page">
        <button
          className="grade2-month-back-button"
          type="button"
          onClick={backToModes}
        >
          ← BACK TO PRACTICE
        </button>

        <section className="grade2-month-setup-card">
          <div className="grade2-month-setup-icon">📅</div>

          <span className="grade2-month-eyebrow">
            MONTHS OF THE YEAR
          </span>

          <h1>Month Quiz</h1>

          <p className="grade2-month-description">
            Test your knowledge of the months!
          </p>

          <div className="grade2-month-selected-level">
            <span>Selected Level</span>
            <strong>{currentLevel?.label}</strong>
          </div>

          <p className="grade2-month-hint">
            Answer as many questions as you can before the
            timer runs out.
          </p>

          <div className="grade2-month-setting">
            <label>Select Time</label>

            <div className="grade2-month-timer-options">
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
            className="grade2-month-primary-button"
            type="button"
            onClick={startQuiz}
          >
            ▶ Start Quiz
          </button>
        </section>
      </main>
    );
  }

  // PRACTICE SCREEN
  if (selectedMode === "practice") {
    return (
      <main className="grade2-month-page">
        <div className="grade2-month-topbar">
          <button
            className="grade2-month-back-button"
            type="button"
            onClick={backToModes}
          >
            ← BACK
          </button>

          <span className="grade2-month-level-name">
            {currentLevel?.label} - Practice
          </span>
        </div>

        <h1>Months of the Year</h1>

        <p className="grade2-month-subtitle">
          {practiceQuestion?.instruction}
        </p>

        <section className="grade2-month-question-card">
          <div className="grade2-month-question-number">
            Practice Question {practiceQuestionNumber}
          </div>

          <div className="grade2-month-question">
            {practiceQuestion?.question}
          </div>

          <div className="grade2-month-options">
            {practiceOptions.map((option, index) => {
              let className = "grade2-month-option";

              if (
                practiceSelectedAnswer === option &&
                practiceFeedback === "correct"
              ) {
                className += " is-correct";
              }

              if (
                practiceSelectedAnswer === option &&
                practiceFeedback === "wrong"
              ) {
                className += " is-wrong";
              }

              return (
                <button
                  key={option}
                  type="button"
                  className={className}
                  onClick={() => handlePracticeAnswer(option)}
                  disabled={practiceSelectedAnswer !== null}
                >
                  <span className="grade2-month-option-letter">
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span>{option}</span>
                </button>
              );
            })}
          </div>

          {practiceFeedback === "correct" && (
            <div className="grade2-month-feedback correct-feedback">
              Correct! Very good! 🎉
            </div>
          )}

          {practiceFeedback === "wrong" && (
            <div className="grade2-month-feedback wrong-feedback">
              Try Again! 😊
            </div>
          )}
        </section>
      </main>
    );
  }

  // QUIZ RESULT SCREEN
  if (selectedMode === "quiz" && quizCompleted) {
    return (
      <main className="grade2-month-page">
        <button
          className="grade2-month-back-button"
          type="button"
          onClick={backToModes}
        >
          ← BACK TO PRACTICE
        </button>

        <section className="grade2-month-result-card">
          <div className="grade2-month-result-icon">🏆</div>

          <h1>Quiz Completed!</h1>

          <p className="grade2-month-description">
            Great effort! Here is your performance analysis.
          </p>

          <div className="grade2-month-score">
            <span>Your Score</span>
            <strong>
              {correctCount} / {totalQuestions}
            </strong>
            <span>{accuracy}% Accuracy</span>
          </div>

          <div className="grade2-month-result-stats">
            <div className="grade2-month-stat correct">
              <strong>{correctCount}</strong>
              <span>Correct</span>
            </div>

            <div className="grade2-month-stat incorrect">
              <strong>{incorrectCount}</strong>
              <span>Incorrect</span>
            </div>

            <div className="grade2-month-stat unanswered">
              <strong>{unansweredCount}</strong>
              <span>Unanswered</span>
            </div>
          </div>

          <h2 className="grade2-month-analysis-title">
            Question Analysis
          </h2>

          <div className="grade2-month-analysis-list">
            {quizHistory.map((item, index) => (
              <div
                className={`grade2-month-analysis-item ${
                  item.selectedAnswer === null
                    ? "not-answered"
                    : item.isCorrect
                    ? "answer-correct"
                    : "answer-incorrect"
                }`}
                key={index}
              >
                <div className="grade2-month-analysis-heading">
                  <strong>Q{index + 1}.</strong>

                  <span>
                    {item.selectedAnswer === null
                      ? "Not Answered"
                      : item.isCorrect
                      ? "✓ Correct"
                      : "✗ Incorrect"}
                  </span>
                </div>

                <p className="grade2-month-analysis-question">
                  {item.question}
                </p>

                <p>
                  Your answer:{" "}
                  <strong>
                    {item.selectedAnswer === null
                      ? "Not answered"
                      : item.selectedAnswer}
                  </strong>
                </p>

                <p>
                  Correct answer:{" "}
                  <strong>{item.correctAnswer}</strong>
                </p>
              </div>
            ))}
          </div>

          <button
            className="grade2-month-primary-button"
            type="button"
            onClick={startQuiz}
          >
            Play Again
          </button>

          <button
            className="grade2-month-secondary-button"
            type="button"
            onClick={backToModes}
          >
            Back to Practice
          </button>
        </section>
      </main>
    );
  }

  // ACTIVE QUIZ
  if (selectedMode === "quiz" && quizStarted && quizQuestion) {
    return (
      <main className="grade2-month-page">
        <header className="grade2-month-quiz-header">
          <button
            className="grade2-month-back-button"
            type="button"
            onClick={endQuiz}
          >
            End Test
          </button>

          <div>
            <span className="grade2-month-eyebrow">
              MONTH QUIZ
            </span>

            <h1>Months of the Year</h1>

            <p>{currentLevel?.label}</p>
          </div>
        </header>

        <section className="grade2-month-question-card">
          <div className="grade2-month-quiz-info">
            <span>Question {quizQuestionNumber}</span>
            <span>Answered: {quizHistory.length}</span>
            <span>{currentLevel?.label}</span>
          </div>

          <div className="grade2-month-timer-display">
            ⏰ Time Left: {formatTime(timeLeft)}
          </div>

          <div className="grade2-month-question">
            {quizQuestion.question}
          </div>

          <p className="grade2-month-instruction">
            Select the correct answer.
          </p>

         
<div className="grade2-month-options">
  {quizQuestion.options.map((option, index) => (
    <button
      type="button"
      key={option}
      className={`grade2-month-option ${
        quizSelectedAnswer === option ? "selected" : ""
      }`}
      onClick={() => setQuizSelectedAnswer(option)}
      aria-pressed={quizSelectedAnswer === option}
    >
      <span className="grade2-month-option-letter">
        {String.fromCharCode(65 + index)}
      </span>
      <span>{option}</span>
    </button>
  ))}
</div>


          <button
            className="grade2-month-primary-button"
            type="button"
            onClick={submitQuizAnswer}
            disabled={quizSelectedAnswer === null || timeLeft === 0}
          >
            ➡ Next
          </button>

          <button
            className="grade2-month-end-button"
            type="button"
            onClick={endQuiz}
          >
            ⛔ End Test
          </button>
        </section>
      </main>
    );
  }

  return null;
}

export default Grade2Month;
