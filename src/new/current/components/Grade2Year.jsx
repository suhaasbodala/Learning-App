import React, { useEffect, useRef, useState } from "react";
import "./Grade2Year.css";

const MONTHS = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December",
];

const TIMER_OPTIONS = [2, 5, 10, 15, 20];
const QUIZ_LIMIT = 50;

const shuffle = (array) => {
  const result = [...array];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

const generateQuestion = () => {
  const prompts = [
    "How many months are there in a year?",
    "A year has how many months?",
    "Count the months in one year. How many are there?",
    "How many months make one complete year?",
  ];

  return {
    question: prompts[Math.floor(Math.random() * prompts.length)],
    answer: "12",
    options: shuffle(["10", "11", "12", "13"]),
  };
};

const formatTime = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remaining
  ).padStart(2, "0")}`;
};

// initialLevel (optional): "2" opens Play with Year directly.
// Then its back button goes straight back via onBack.
function Grade2Year({ onBack, initialLevel }) {
  const [selectedLevel, setSelectedLevel] = useState(initialLevel || "");
  const [selectedMode, setSelectedMode] = useState(
    initialLevel === "2" ? "arrange" : ""
  );

  // LEVEL 1 PRACTICE
  const [practiceQuestion, setPracticeQuestion] = useState(null);
  const [practiceSelected, setPracticeSelected] = useState(null);
  const [practiceFeedback, setPracticeFeedback] = useState("");
  const [practiceCount, setPracticeCount] = useState(1);
  const [practiceScore, setPracticeScore] = useState(0);
  const [practiceProcessing, setPracticeProcessing] = useState(false);

  // LEVEL 2 ARRANGEMENT
  const [availableMonths, setAvailableMonths] = useState(() =>
    initialLevel === "2" ? shuffle(MONTHS) : []
  );
  const [arrangedMonths, setArrangedMonths] = useState([]);
  const [draggedMonth, setDraggedMonth] = useState(null);
  const [arrangeFeedback, setArrangeFeedback] = useState("");
  const [arrangeCount, setArrangeCount] = useState(1);
  const [arrangeScore, setArrangeScore] = useState(0);

  // QUIZ
  const [selectedDuration, setSelectedDuration] = useState(5);
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(300);
  const [quizQuestion, setQuizQuestion] = useState(null);
  const [quizQuestionNumber, setQuizQuestionNumber] = useState(1);
  const [quizSelected, setQuizSelected] = useState(null);
  const [quizHistory, setQuizHistory] = useState([]);

  const quizTimerRef = useRef(null);
  const practiceTimerRef = useRef(null);

  const clearTimers = () => {
    if (quizTimerRef.current) {
      clearInterval(quizTimerRef.current);
      quizTimerRef.current = null;
    }

    if (practiceTimerRef.current) {
      clearTimeout(practiceTimerRef.current);
      practiceTimerRef.current = null;
    }
  };

  const playSound = (name) => {
    try {
      const audio = new Audio(`/sounds/${name}.mp3`);
      audio.play().catch(() => {});
    } catch (error) {
      // Continue if audio is unavailable.
    }
  };

  // QUIZ TIMER
  useEffect(() => {
    if (!quizStarted || quizCompleted) return undefined;

    quizTimerRef.current = setInterval(() => {
      setTimeLeft((previous) => Math.max(previous - 1, 0));
    }, 1000);

    return () => {
      if (quizTimerRef.current) {
        clearInterval(quizTimerRef.current);
        quizTimerRef.current = null;
      }
    };
  }, [quizStarted, quizCompleted]);

  // QUIZ TIME UP
  useEffect(() => {
    if (
      !quizStarted ||
      quizCompleted ||
      timeLeft !== 0 ||
      !quizQuestion
    ) {
      return;
    }

    setQuizHistory((previous) => [
      ...previous,
      {
        question: quizQuestion.question,
        selectedAnswer: quizSelected,
        correctAnswer: quizQuestion.answer,
        isCorrect: quizSelected === quizQuestion.answer,
      },
    ]);

    setQuizStarted(false);
    setQuizCompleted(true);
    clearTimers();
  }, [timeLeft, quizStarted, quizCompleted, quizQuestion, quizSelected]);

  useEffect(() => {
    return () => clearTimers();
  }, []);

  // START LEVEL 1 PRACTICE
  const startPractice = () => {
    clearTimers();

    setPracticeQuestion(generateQuestion());
    setPracticeSelected(null);
    setPracticeFeedback("");
    setPracticeCount(1);
    setPracticeScore(0);
    setPracticeProcessing(false);
    setSelectedMode("practice");
  };

  // LEVEL 1 PRACTICE ANSWER
  const handlePracticeAnswer = (answer) => {
    if (
      practiceProcessing ||
      practiceSelected !== null ||
      !practiceQuestion
    ) {
      return;
    }

    setPracticeSelected(answer);
    setPracticeProcessing(true);

    if (answer === practiceQuestion.answer) {
      setPracticeFeedback("correct");
      setPracticeScore((previous) => previous + 1);
      playSound("very-good");

      practiceTimerRef.current = setTimeout(() => {
        setPracticeQuestion(generateQuestion());
        setPracticeSelected(null);
        setPracticeFeedback("");
        setPracticeCount((previous) => previous + 1);
        setPracticeProcessing(false);
      }, 1000);
    } else {
      setPracticeFeedback("wrong");
      playSound("try-again");

      practiceTimerRef.current = setTimeout(() => {
        setPracticeSelected(null);
        setPracticeFeedback("");
        setPracticeProcessing(false);
      }, 900);
    }
  };

  // START LEVEL 2 ARRANGEMENT
  const startArrangement = () => {
    clearTimers();

    setAvailableMonths(shuffle(MONTHS));
    setArrangedMonths([]);
    setDraggedMonth(null);
    setArrangeFeedback("");
    setArrangeCount(1);
    setArrangeScore(0);
    setSelectedMode("arrange");
  };

  // ADD MONTH TO SELECTED COLUMN
  const addMonth = (month) => {
    if (
      !month ||
      arrangeFeedback === "correct" ||
      arrangeFeedback === "wrong" ||
      !availableMonths.includes(month) ||
      arrangedMonths.includes(month)
    ) {
      return;
    }

    setAvailableMonths((previous) =>
      previous.filter((item) => item !== month)
    );

    setArrangedMonths((previous) => [...previous, month]);
    setDraggedMonth(null);
    setArrangeFeedback("");
  };

  // REMOVE MONTH FROM SELECTED COLUMN
  const removeMonth = (month) => {
    if (
      arrangeFeedback === "correct" ||
      arrangeFeedback === "wrong"
    ) {
      return;
    }

    setArrangedMonths((previous) =>
      previous.filter((item) => item !== month)
    );

    setAvailableMonths((previous) =>
      shuffle([...previous, month])
    );

    setArrangeFeedback("");
  };

  // DRAG AND DROP
  const handleMonthDrop = (event) => {
    event.preventDefault();

    if (
      arrangeFeedback === "correct" ||
      arrangeFeedback === "wrong"
    ) {
      return;
    }

    const month =
      event.dataTransfer.getData("text/plain") || draggedMonth;

    if (month) addMonth(month);

    setDraggedMonth(null);
  };

  // RESET ARRANGEMENT
  const resetArrangement = () => {
    if (
      arrangeFeedback === "correct" ||
      arrangeFeedback === "wrong"
    ) {
      return;
    }

    setAvailableMonths(shuffle(MONTHS));
    setArrangedMonths([]);
    setDraggedMonth(null);
    setArrangeFeedback("");
  };

  // CHECK MONTH ORDER
  const submitArrangement = () => {
    if (arrangedMonths.length !== 12) {
      setArrangeFeedback("incomplete");
      return;
    }

    const isCorrect = arrangedMonths.every(
      (month, index) => month === MONTHS[index]
    );

    if (isCorrect) {
      setArrangeFeedback("correct");
      setArrangeScore((previous) => previous + 1);
      playSound("very-good");

      practiceTimerRef.current = setTimeout(() => {
        setAvailableMonths(shuffle(MONTHS));
        setArrangedMonths([]);
        setDraggedMonth(null);
        setArrangeFeedback("");
        setArrangeCount((previous) => previous + 1);
      }, 1300);
    } else {
      setArrangeFeedback("wrong");
      playSound("try-again");

      practiceTimerRef.current = setTimeout(() => {
        setAvailableMonths(shuffle(MONTHS));
        setArrangedMonths([]);
        setDraggedMonth(null);
        setArrangeFeedback("");
      }, 1200);
    }
  };

  // START QUIZ
  const startQuiz = () => {
    clearTimers();

    setQuizQuestion(generateQuestion());
    setQuizQuestionNumber(1);
    setQuizSelected(null);
    setQuizHistory([]);
    setTimeLeft(selectedDuration * 60);
    setQuizCompleted(false);
    setQuizStarted(true);
    setSelectedMode("quiz");
  };

  const submitQuizAnswer = () => {
    if (
      quizSelected === null ||
      !quizStarted ||
      quizCompleted ||
      timeLeft === 0 ||
      !quizQuestion
    ) {
      return;
    }

    const record = {
      question: quizQuestion.question,
      selectedAnswer: quizSelected,
      correctAnswer: quizQuestion.answer,
      isCorrect: quizSelected === quizQuestion.answer,
    };

    setQuizHistory((previous) => [...previous, record]);

    if (quizQuestionNumber >= QUIZ_LIMIT) {
      setQuizStarted(false);
      setQuizCompleted(true);
      clearTimers();
      return;
    }

    setQuizQuestion(generateQuestion());
    setQuizSelected(null);
    setQuizQuestionNumber((previous) => previous + 1);
  };

  const endQuiz = () => {
    if (!quizStarted || !quizQuestion) {
      setQuizStarted(false);
      setQuizCompleted(true);
      clearTimers();
      return;
    }

    setQuizHistory((previous) => [
      ...previous,
      {
        question: quizQuestion.question,
        selectedAnswer: quizSelected,
        correctAnswer: quizQuestion.answer,
        isCorrect: quizSelected === quizQuestion.answer,
      },
    ]);

    setQuizStarted(false);
    setQuizCompleted(true);
    clearTimers();
  };

  // NAVIGATION
  const backToModes = () => {
    clearTimers();

    if (initialLevel) {
      onBack();
      return;
    }

    setSelectedMode("");
    setPracticeQuestion(null);
    setPracticeSelected(null);
    setPracticeFeedback("");
    setPracticeProcessing(false);

    setAvailableMonths([]);
    setArrangedMonths([]);
    setArrangeFeedback("");

    setQuizStarted(false);
    setQuizCompleted(false);
    setQuizQuestion(null);
    setQuizSelected(null);
    setQuizHistory([]);
    setTimeLeft(selectedDuration * 60);
  };

  const backToLevels = () => {
    backToModes();
    setSelectedLevel("");
  };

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
      <main className="grade2-year-page">
        <button
          className="grade2-year-back-button"
          type="button"
          onClick={onBack}
        >
          ← BACK
        </button>

        <h1>Grade 2 - Year</h1>
        <p className="grade2-year-subtitle">Choose a level</p>

        <div className="grade2-year-level-container">
          <button
            type="button"
            className="grade2-year-level-card"
            onClick={() => setSelectedLevel("1")}
          >
            <span className="grade2-year-level-icon">📅</span>
            <strong>Level 1</strong>
            <span>Number of Months in a Year</span>
          </button>

          <button
            type="button"
            className="grade2-year-level-card"
            onClick={() => setSelectedLevel("2")}
          >
            <span className="grade2-year-level-icon">🗓️</span>
            <strong>Level 2</strong>
            <span>Play with Year</span>
          </button>
        </div>
      </main>
    );
  }

  // MODE SELECTION
  if (!selectedMode) {
    return (
      <main className="grade2-year-page">
        <button
          className="grade2-year-back-button"
          type="button"
          onClick={backToLevels}
        >
          ← LEVELS
        </button>

        <h1>Grade 2 - Year</h1>

        <p className="grade2-year-subtitle">
          {selectedLevel === "1"
            ? "Number of Months in a Year"
            : "Play with Year"}
        </p>

        <h2 className="grade2-year-mode-heading">
          Choose an activity
        </h2>

        <div className="grade2-year-mode-container">
          <button
            className="grade2-year-mode-card"
            type="button"
            onClick={
              selectedLevel === "1"
                ? startPractice
                : startArrangement
            }
          >
            <span className="grade2-year-mode-icon">📖</span>
            <strong>Practice</strong>
            <small>
              {selectedLevel === "1"
                ? "Learn and practise questions"
                : "Arrange all 12 months in order"}
            </small>
          </button>

          {selectedLevel === "1" && (
            <button
              className="grade2-year-mode-card"
              type="button"
              onClick={() => setSelectedMode("quiz-setup")}
            >
              <span className="grade2-year-mode-icon">📝</span>
              <strong>Quiz</strong>
              <small>Test your knowledge</small>
            </button>
          )}
        </div>
      </main>
    );
  }

  // QUIZ SETUP
  if (selectedMode === "quiz-setup") {
    return (
      <main className="grade2-year-page">
        <button
          className="grade2-year-back-button"
          type="button"
          onClick={backToModes}
        >
          ← BACK
        </button>

        <section className="grade2-year-setup-card">
          <div className="grade2-year-setup-icon">📅</div>

          <span className="grade2-year-eyebrow">
            CALENDAR LEARNING
          </span>

          <h1>Year Quiz</h1>

          <p className="grade2-year-description">
            Test your knowledge about the months in a year!
          </p>

          <div className="grade2-year-setting">
            <label>Select Time</label>

            <div className="grade2-year-timer-options">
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
            className="grade2-year-primary-button"
            type="button"
            onClick={startQuiz}
          >
            ▶ Start Quiz
          </button>
        </section>
      </main>
    );
  }

  // LEVEL 1 PRACTICE
  if (selectedMode === "practice") {
    return (
      <main className="grade2-year-page">
        <div className="grade2-year-topbar">
          <button
            className="grade2-year-back-button"
            type="button"
            onClick={backToModes}
          >
            ← BACK
          </button>

          <span>Level 1 - Practice</span>
        </div>

        <h1>Number of Months in a Year</h1>

        <section className="grade2-year-question-card">
          <div className="grade2-year-question-number">
            Practice Question {practiceCount}
          </div>

          <div className="grade2-year-question">
            {practiceQuestion?.question}
          </div>

          <div className="grade2-year-options">
            {practiceQuestion?.options.map((option, index) => {
              let className = "grade2-year-option";

              if (
                practiceSelected === option &&
                practiceFeedback === "correct"
              ) {
                className += " is-correct";
              }

              if (
                practiceSelected === option &&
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
                  disabled={practiceSelected !== null}
                >
                  <span className="grade2-year-option-letter">
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span>{option}</span>
                </button>
              );
            })}
          </div>

          {practiceFeedback === "correct" && (
            <div className="grade2-year-feedback correct-feedback">
              ✓ Correct! Very good! 🎉
            </div>
          )}

          {practiceFeedback === "wrong" && (
            <div className="grade2-year-feedback wrong-feedback">
              ✗ Try Again! 😊
            </div>
          )}

          <div className="grade2-year-practice-score">
            Score: {practiceScore}
          </div>
        </section>
      </main>
    );
  }

  // LEVEL 2 - PLAY WITH YEAR
  if (selectedMode === "arrange") {
    return (
      <main className="grade2-year-page">
        <div className="grade2-year-topbar">
          <button
            className="grade2-year-back-button"
            type="button"
            onClick={backToModes}
          >
            ← BACK
          </button>

          <span>Level 2 - Play with Year</span>
        </div>

        <h1>Arrange the Months</h1>

        <section className="grade2-year-question-card">
          <div className="grade2-year-question-number">
            Practice {arrangeCount} | Score: {arrangeScore}
          </div>

          <div className="grade2-year-question">
            Arrange all 12 months in the correct order.
          </div>

          <p className="grade2-year-arrange-instruction">
            Click or drag the months into the correct order.
          </p>

          <div className="grade2-year-arrange-layout">
            <div className="grade2-year-arrange-column">
              <h3>Available Months</h3>

              <div className="grade2-year-available-months">
                {availableMonths.map((month) => (
                  <button
                    key={month}
                    type="button"
                    draggable
                    disabled={
                      arrangeFeedback === "correct" ||
                      arrangeFeedback === "wrong"
                    }
                    onClick={() => addMonth(month)}
                    onDragStart={(event) => {
                      setDraggedMonth(month);
                      event.dataTransfer.effectAllowed = "move";
                      event.dataTransfer.setData("text/plain", month);
                    }}
                    onDragEnd={() => setDraggedMonth(null)}
                  >
                    {month}
                  </button>
                ))}
              </div>
            </div>

            <div className="grade2-year-arrange-column">
              <h3>Selected Months</h3>

              <div
                className="grade2-year-selected-months"
                onDragOver={(event) => event.preventDefault()}
                onDrop={handleMonthDrop}
              >
                {arrangedMonths.length === 0 ? (
                  <span className="grade2-year-placeholder">
                    Click months on the left.
                  </span>
                ) : (
                  arrangedMonths.map((month, index) => (
                    <button
                      key={month}
                      type="button"
                      onClick={() => removeMonth(month)}
                      disabled={
                        arrangeFeedback === "correct" ||
                        arrangeFeedback === "wrong"
                      }
                      title="Click to remove this month"
                    >
                      {index + 1}. {month} ×
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="grade2-year-arrange-actions">
            <button
              type="button"
              onClick={resetArrangement}
              disabled={
                arrangeFeedback === "correct" ||
                arrangeFeedback === "wrong"
              }
            >
              Reset
            </button>

            <button
              type="button"
              onClick={submitArrangement}
              disabled={
                arrangedMonths.length !== 12 ||
                arrangeFeedback === "correct" ||
                arrangeFeedback === "wrong"
              }
            >
              ✓ Check Order
            </button>
          </div>

          {arrangeFeedback === "correct" && (
            <div className="grade2-year-feedback correct-feedback">
              ✓ Excellent! All 12 months are in the correct order! 🎉
            </div>
          )}

          {arrangeFeedback === "wrong" && (
            <div className="grade2-year-feedback wrong-feedback">
              ✗ Not quite right! Try arranging them again.
            </div>
          )}

          {arrangeFeedback === "incomplete" && (
            <div className="grade2-year-feedback wrong-feedback">
              Please select all 12 months first.
            </div>
          )}
        </section>
      </main>
    );
  }

  // ACTIVE QUIZ
  if (selectedMode === "quiz" && quizStarted && quizQuestion) {
    return (
      <main className="grade2-year-page">
        <header className="grade2-year-quiz-header">
          <button
            className="grade2-year-back-button"
            type="button"
            onClick={endQuiz}
          >
            End Test
          </button>

          <div>
            <span className="grade2-year-eyebrow">YEAR QUIZ</span>
            <h1>Number of Months in a Year</h1>
          </div>
        </header>

        <section className="grade2-year-question-card">
          <div className="grade2-year-quiz-info">
            <span>Question {quizQuestionNumber}</span>
            <span>Answered: {quizHistory.length}</span>
          </div>

          <div className="grade2-year-timer-display">
            ⏰ Time Left: {formatTime(timeLeft)}
          </div>

          <div className="grade2-year-question">
            {quizQuestion.question}
          </div>

          <p className="grade2-year-instruction">
            Select the correct answer.
          </p>

          <div className="grade2-year-options">
            {quizQuestion.options.map((option, index) => (
              <button
                key={option}
                type="button"
                className={`grade2-year-option ${
                  quizSelected === option ? "selected" : ""
                }`}
                onClick={() => setQuizSelected(option)}
                aria-pressed={quizSelected === option}
              >
                <span className="grade2-year-option-letter">
                  {String.fromCharCode(65 + index)}
                </span>
                <span>{option}</span>
              </button>
            ))}
          </div>

          <button
            className="grade2-year-primary-button"
            type="button"
            onClick={submitQuizAnswer}
            disabled={quizSelected === null || timeLeft === 0}
          >
            ➡ Next
          </button>

          <button
            className="grade2-year-end-button"
            type="button"
            onClick={endQuiz}
          >
            ⛔ End Test
          </button>
        </section>
      </main>
    );
  }

  // QUIZ RESULTS
  if (selectedMode === "quiz" && quizCompleted) {
    return (
      <main className="grade2-year-page">
        <button
          className="grade2-year-back-button"
          type="button"
          onClick={backToModes}
        >
          ← BACK
        </button>

        <section className="grade2-year-result-card">
          <div className="grade2-year-result-icon">🏆</div>

          <h1>Quiz Completed!</h1>

          <p className="grade2-year-description">
            Great effort! Here is your performance analysis.
          </p>

          <div className="grade2-year-score">
            <span>Your Score</span>
            <strong>{correctCount} / {totalQuestions}</strong>
            <span>{accuracy}% Accuracy</span>
          </div>

          <div className="grade2-year-result-stats">
            <div className="grade2-year-stat correct">
              <strong>{correctCount}</strong>
              <span>Correct</span>
            </div>

            <div className="grade2-year-stat incorrect">
              <strong>{incorrectCount}</strong>
              <span>Incorrect</span>
            </div>

            <div className="grade2-year-stat unanswered">
              <strong>{unansweredCount}</strong>
              <span>Unanswered</span>
            </div>
          </div>

          <h2 className="grade2-year-analysis-title">
            Question Analysis
          </h2>

          <div className="grade2-year-analysis-list">
            {quizHistory.map((item, index) => (
              <div
                key={index}
                className={`grade2-year-analysis-item ${
                  item.selectedAnswer === null
                    ? "not-answered"
                    : item.isCorrect
                    ? "answer-correct"
                    : "answer-incorrect"
                }`}
              >
                <div className="grade2-year-analysis-heading">
                  <strong>Q{index + 1}.</strong>
                  <span>
                    {item.selectedAnswer === null
                      ? "Not Answered"
                      : item.isCorrect
                      ? "✓ Correct"
                      : "✗ Incorrect"}
                  </span>
                </div>

                <p>{item.question}</p>
                <p>
                  Your answer:{" "}
                  <strong>
                    {item.selectedAnswer === null
                      ? "Not answered"
                      : item.selectedAnswer}
                  </strong>
                </p>
                <p>
                  Correct answer: <strong>{item.correctAnswer}</strong>
                </p>
              </div>
            ))}
          </div>

          <button
            className="grade2-year-primary-button"
            type="button"
            onClick={startQuiz}
          >
            Play Again
          </button>

          <button
            className="grade2-year-secondary-button"
            type="button"
            onClick={backToModes}
          >
            Back to Practice
          </button>
        </section>
      </main>
    );
  }

  return null;
}

export default Grade2Year;