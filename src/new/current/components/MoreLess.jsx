
import React, { useEffect, useRef, useState } from "react";
import "./MoreLess.css";

// Your corrected image folder path
const moreLessImages = require.context(
  "../../../assets/moreless",
  false,
  /\.(png|jpe?g|webp|gif|svg|avif)$/i
);

const getImage = (imageName) => {
  const imagePath = moreLessImages.keys().find((file) =>
    new RegExp(
      `^\\./${imageName}\\.(png|jpe?g|webp|gif|svg|avif)$`,
      "i"
    ).test(file)
  );

  if (!imagePath) {
    throw new Error(`Image "${imageName}" not found in moreless folder.`);
  }

  return moreLessImages(imagePath);
};

const objects = [
  { name: "apples", image: getImage("apple") },
  { name: "bananas", image: getImage("banana") },
];

const TOTAL_QUESTIONS = 10;

const fruitPositions = [
  { left: "50%", top: "58%", rotate: "-5deg" },
  { left: "35%", top: "60%", rotate: "7deg" },
  { left: "65%", top: "59%", rotate: "-8deg" },
  { left: "23%", top: "65%", rotate: "5deg" },
  { left: "48%", top: "39%", rotate: "3deg" },
  { left: "76%", top: "65%", rotate: "-4deg" },
  { left: "36%", top: "39%", rotate: "-7deg" },
  { left: "62%", top: "38%", rotate: "8deg" },
];

const generateQuestion = () => {
  const selectedObject =
    objects[Math.floor(Math.random() * objects.length)];

  const countA = Math.floor(Math.random() * 8) + 1;
  let countB = Math.floor(Math.random() * 8) + 1;

  while (countA === countB) {
    countB = Math.floor(Math.random() * 8) + 1;
  }

  const askMore = Math.random() < 0.5;

  const correctAnswer = askMore
    ? countA > countB
      ? "A"
      : "B"
    : countA < countB
    ? "A"
    : "B";

  return {
    object: selectedObject,
    countA,
    countB,
    askMore,
    correctAnswer,
  };
};

function MoreLess({ onBack }) {
  const [question, setQuestion] = useState(generateQuestion);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [isCorrect, setIsCorrect] = useState(false);
  const [activityCompleted, setActivityCompleted] = useState(false);

  const nextQuestionTimer = useRef(null);
  const feedbackTimer = useRef(null);

  useEffect(() => {
    return () => {
      clearTimeout(nextQuestionTimer.current);
      clearTimeout(feedbackTimer.current);
    };
  }, []);

  // Play sounds from the public/sounds folder
  const playSound = (soundFile) => {
    const audio = new Audio(`/sounds/${soundFile}`);
    audio.play().catch((error) => {
      console.log("Audio playback could not start:", error);
    });
  };

  const moveToNextQuestion = () => {
    if (questionNumber >= TOTAL_QUESTIONS) {
      setActivityCompleted(true);
      return;
    }

    setQuestion(generateQuestion());
    setQuestionNumber((previous) => previous + 1);
    setSelectedAnswer(null);
    setFeedback("");
    setIsCorrect(false);
  };

  const handleAnswer = (answer) => {
    // Prevent another click while the correct answer is moving forward
    if (isCorrect || activityCompleted) return;

    setSelectedAnswer(answer);

    if (answer === question.correctAnswer) {
      setIsCorrect(true);
      setFeedback("Correct! Very good!");
      setScore((previous) => previous + 1);

      playSound("very-good.mp3");

      // Automatically move to the next question
      clearTimeout(nextQuestionTimer.current);
      nextQuestionTimer.current = setTimeout(() => {
        moveToNextQuestion();
      }, 1200);
    } else {
      setFeedback("Try again!");
      playSound("try-again.mp3");

      // Reset the selection so the child can choose again
      clearTimeout(feedbackTimer.current);
      feedbackTimer.current = setTimeout(() => {
        setSelectedAnswer(null);
        setFeedback("");
      }, 900);
    }
  };

  const restartActivity = () => {
    clearTimeout(nextQuestionTimer.current);
    clearTimeout(feedbackTimer.current);

    setQuestion(generateQuestion());
    setQuestionNumber(1);
    setScore(0);
    setSelectedAnswer(null);
    setFeedback("");
    setIsCorrect(false);
    setActivityCompleted(false);
  };

  const renderFruits = (count) => {
    return Array.from({ length: count }, (_, index) => {
      const position = fruitPositions[index];

      return (
        <img
          key={index}
          className="ml-fruit-image"
          src={question.object.image}
          alt={question.object.name}
          draggable="false"
          style={{
            left: position.left,
            top: position.top,
            zIndex: index + 2,
            transform: `translate(-50%, -50%) rotate(${position.rotate})`,
          }}
        />
      );
    });
  };

  const renderBasket = (label, count, answer) => {
    const basketClass =
      isCorrect && answer === question.correctAnswer
        ? "ml-basket-correct"
        : "";

    return (
      <div className="ml-basket-group">
        <h3 className="ml-basket-label">{label}</h3>

        <div className={`ml-real-basket ${basketClass}`}>
          <div className="ml-basket-fruits">
            {renderFruits(count)}
          </div>
          <div className="ml-basket-front" />
        </div>

        <div className="ml-basket-count">
          {isCorrect ? count : "?"}
        </div>
      </div>
    );
  };

  if (activityCompleted) {
    return (
      <div className="ml-container">
        <div className="ml-result-card">
          <div className="ml-result-icon">🏆</div>

          <h1>Activity Completed!</h1>

          <p>Great job! You completed all 10 questions.</p>

          <div className="ml-final-score">
            <span>Your Score</span>
            <strong>{score} / {TOTAL_QUESTIONS}</strong>
          </div>

          <p className="ml-result-message">
            {score === 10
              ? "Excellent! Perfect score!"
              : score >= 7
              ? "Very good! Keep practising!"
              : "Good effort! Keep learning!"}
          </p>

          <button
            className="ml-restart-button"
            type="button"
            onClick={restartActivity}
          >
            Play Again
          </button>

          <button
            className="ml-back-result"
            type="button"
            onClick={onBack}
          >
            Back to Activities
          </button>
        </div>
      </div>
    );
  }

  const progress = (questionNumber / TOTAL_QUESTIONS) * 100;

  return (
    <div className="ml-container">
      {/* Progress */}
      <div className="ml-progress-section">
        <div className="ml-progress-details">
          <span>
            Question {questionNumber} of {TOTAL_QUESTIONS}
          </span>
          <span>{Math.round(progress)}%</span>
        </div>

        <div className="ml-progress-track">
          <div
            className="ml-progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <main className="ml-main">
        {/* Question */}
        <section className="ml-question-card">
          <p className="ml-question-subtitle">
            LOOK AT THE TWO BASKETS
          </p>

          <h2>
            Which basket has{" "}
            <span className={question.askMore ? "ml-more" : "ml-less"}>
              {question.askMore ? "MORE" : "LESS"}
            </span>{" "}
            {question.object.name}?
          </h2>

          <p className="ml-question-instruction">
            Look carefully and choose your answer.
          </p>
        </section>

        {/* Basket comparison */}
        <section className="ml-groups">
          {renderBasket("BASKET A", question.countA, "A")}

          <div className="ml-divider">OR</div>

          {renderBasket("BASKET B", question.countB, "B")}
        </section>

        {/* Answer choices */}
        <section className="ml-answer-section">
          <h3>Choose Your Answer</h3>

          <div className="ml-answer-buttons">
            <button
              type="button"
              className={`ml-answer-button ${
                selectedAnswer === "A" ? "ml-answer-selected" : ""
              }`}
              onClick={() => handleAnswer("A")}
              disabled={isCorrect}
            >
              <span className="ml-answer-letter">A</span>
              BASKET A
            </button>

            <button
              type="button"
              className={`ml-answer-button ${
                selectedAnswer === "B" ? "ml-answer-selected" : ""
              }`}
              onClick={() => handleAnswer("B")}
              disabled={isCorrect}
            >
              <span className="ml-answer-letter">B</span>
              BASKET B
            </button>
          </div>

          {feedback && (
            <div
              className={`ml-feedback ${
                isCorrect
                  ? "ml-feedback-success"
                  : "ml-feedback-error"
              }`}
              aria-live="polite"
            >
              {feedback}
            </div>
          )}

          {isCorrect && (
            <p className="ml-next-hint">
              Moving to the next question...
            </p>
          )}
        </section>
      </main>
    </div>
  );
}

export default MoreLess;
