import React, { useEffect, useRef, useState } from "react";
import "./MoreLess.css";
import { useLanguage } from "./appLanguage";

const TOTAL_QUESTIONS = 10;
const MAX_FRUITS = 10;

/* =====================================
   FRUITS (drawn in SVG, centred at 0,0)
===================================== */

function Apple() {
  return (
    <g>
      <path
        d="M0,-15 C9,-26 27,-21 27,-1 C27,18 13,27 0,22 C-13,27 -27,18 -27,-1 C-27,-21 -9,-26 0,-15 Z"
        fill="url(#ml-apple)"
        stroke="#7d0d12"
        strokeWidth="1"
      />
      <path
        d="M0,-14 C1,-21 3,-25 6,-29"
        stroke="#5b3a1a"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M4,-24 C10,-33 21,-31 24,-27 C16,-21 9,-21 4,-24 Z"
        fill="#4f9d3a"
        stroke="#33702a"
        strokeWidth="0.8"
      />
      <ellipse
        cx="-11"
        cy="-5"
        rx="5"
        ry="9"
        fill="#ffffff"
        opacity="0.35"
        transform="rotate(-20 -11 -5)"
      />
    </g>
  );
}

function Orange() {
  return (
    <g>
      <circle r="25" fill="url(#ml-orange)" stroke="#c75a00" strokeWidth="1" />
      {/* peel texture */}
      {[
        [-8, -10], [6, -14], [12, 2], [-14, 6], [2, 12], [-4, 0], [14, -8], [-10, 16], [9, 15],
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="1.1" fill="#b84d00" opacity="0.35" />
      ))}
      <circle cx="0" cy="-22" r="3" fill="#6d8b2f" />
      <ellipse
        cx="-9"
        cy="-9"
        rx="6"
        ry="8"
        fill="#ffffff"
        opacity="0.3"
        transform="rotate(-30 -9 -9)"
      />
    </g>
  );
}

function Banana() {
  return (
    <g>
      <path
        d="M-29,4 C-19,22 17,23 30,-9 C31,-12 28,-15 26,-12 C13,6 -10,8 -26,-2 Z"
        fill="url(#ml-banana)"
        stroke="#c99400"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path
        d="M-24,4 C-12,15 12,14 26,-8"
        stroke="#d9a300"
        strokeWidth="1.5"
        fill="none"
        opacity="0.7"
      />
      {/* stem and tip */}
      <path d="M26,-12 L30,-20 L34,-18 L30,-9 Z" fill="#7a5a20" />
      <circle cx="-28" cy="2" r="2.4" fill="#4a3313" />
    </g>
  );
}

/* How the fruits are piled in the basket:
   rows    = how many fruits fit in each row (bottom row first)
   dx / dy = gap between fruits / between rows
   baseY   = height of the bottom row (bigger = deeper in the basket)
   shift   = sideways shift of every second row */
const ROUND_PILE = { rows: [4, 3, 2, 1], dx: 58, dy: 42, baseY: 180, shift: 0 };
const BANANA_PILE = { rows: [4, 3, 3], dx: 62, dy: 28, baseY: 166, shift: 14 };

export const OBJECTS = [
  { name: "apples", singular: "apple", Fruit: Apple, pile: ROUND_PILE },
  { name: "oranges", singular: "orange", Fruit: Orange, pile: ROUND_PILE },
  { name: "bananas", singular: "banana", Fruit: Banana, pile: BANANA_PILE },
];

// Gradients used by the fruits (defined once in the page)
export function FruitDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <radialGradient id="ml-apple" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#ff7a7a" />
          <stop offset="45%" stopColor="#d8202a" />
          <stop offset="100%" stopColor="#8e0c13" />
        </radialGradient>

        <radialGradient id="ml-orange" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#ffd27a" />
          <stop offset="50%" stopColor="#fb8c00" />
          <stop offset="100%" stopColor="#d35400" />
        </radialGradient>

        <linearGradient id="ml-banana" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff07a" />
          <stop offset="60%" stopColor="#f7cf2e" />
          <stop offset="100%" stopColor="#e0a800" />
        </linearGradient>

        <radialGradient id="ml-basket-inside" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#7a4b1f" />
          <stop offset="100%" stopColor="#3f2508" />
        </radialGradient>

        <linearGradient id="ml-basket-shade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.35" />
          <stop offset="25%" stopColor="#000000" stopOpacity="0" />
          <stop offset="70%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.4" />
        </linearGradient>

        <linearGradient id="ml-basket-depth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.3" />
        </linearGradient>

        <clipPath id="ml-basket-body-clip">
          <path d="M30,170 A150,34 0 0 0 330,170 L300,296 Q180,322 60,296 Z" />
        </clipPath>
      </defs>
    </svg>
  );
}

/* =====================================
   FRUIT POSITIONS
   A neat pile, filled from the bottom row up.
   Bottom fruits sink a little behind the front of the basket.
===================================== */

const TILTS = [-8, 6, -4, 10, -6, 4, -10, 8, -3, 5];

const getFruitPositions = (count, pile) => {
  const positions = [];
  let remaining = count;

  pile.rows.forEach((rowSize, row) => {
    const inRow = Math.min(rowSize, remaining);
    remaining -= inRow;

    for (let i = 0; i < inRow; i++) {
      positions.push({
        x: 180 + (i - (inRow - 1) / 2) * pile.dx + (row % 2) * pile.shift,
        y: pile.baseY - row * pile.dy,
      });
    }
  });

  return positions;
};

/* =====================================
   WICKER BASKET WITH FRUITS INSIDE
===================================== */

// Horizontal woven bands on the front of the basket
const WEAVE_ROWS = Array.from({ length: 7 }, (_, index) => {
  const k = index + 1;
  const y = 170 + k * 18;
  const rx = 150 - (k * 18 * 30) / 130;
  const ry = 34 - k * 2.5;
  return { y, rx, ry, offset: index % 2 === 0 ? 0 : 12 };
});

export function WickerBasket({ count, Fruit, pile, highlight }) {
  const positions = getFruitPositions(count, pile);

  return (
    <svg
      className={`ml-basket-svg ${highlight ? "ml-basket-correct" : ""}`}
      viewBox="0 0 360 330"
      aria-hidden="true"
    >
      {/* shadow on the ground */}
      <ellipse cx="180" cy="312" rx="140" ry="13" fill="#000000" opacity="0.15" />

      {/* handle (behind the fruits) */}
      <path
        d="M40,172 C40,-12 320,-12 320,172"
        fill="none"
        stroke="#8a5424"
        strokeWidth="14"
        strokeLinecap="round"
      />
      <path
        d="M40,172 C40,-12 320,-12 320,172"
        fill="none"
        stroke="#d9a35f"
        strokeWidth="9"
        strokeDasharray="10 6"
        strokeLinecap="butt"
      />

      {/* inside of the basket */}
      <ellipse cx="180" cy="170" rx="150" ry="34" fill="url(#ml-basket-inside)" />

      {/* back rim */}
      <path
        d="M30,170 A150,34 0 0 1 330,170"
        fill="none"
        stroke="#8a5424"
        strokeWidth="14"
      />
      <path
        d="M30,170 A150,34 0 0 1 330,170"
        fill="none"
        stroke="#c98b4d"
        strokeWidth="9"
        strokeDasharray="9 5"
      />

      {/* fruits */}
      {positions.map((position, index) => (
        <g
          key={index}
          transform={`translate(${position.x} ${position.y}) rotate(${TILTS[index]})`}
          className="ml-fruit"
        >
          <Fruit />
        </g>
      ))}

      {/* front of the basket */}
      <path
        d="M30,170 A150,34 0 0 0 330,170 L300,296 Q180,322 60,296 Z"
        fill="#7c4a1e"
      />

      {/* woven bands (over and under) */}
      <g clipPath="url(#ml-basket-body-clip)">
        {WEAVE_ROWS.map((row) => (
          <path
            key={row.y}
            d={`M${180 - row.rx},${row.y} A${row.rx},${row.ry} 0 0 0 ${180 + row.rx},${row.y}`}
            fill="none"
            stroke="#d9a35f"
            strokeWidth="11"
            strokeDasharray="10 14"
            strokeDashoffset={row.offset}
            strokeLinecap="round"
          />
        ))}

        {/* light and shadow */}
        <rect x="0" y="160" width="360" height="170" fill="url(#ml-basket-shade)" />
        <rect x="0" y="160" width="360" height="170" fill="url(#ml-basket-depth)" />
      </g>

      {/* front rim (braided) */}
      <path
        d="M30,170 A150,34 0 0 0 330,170"
        fill="none"
        stroke="#8a5424"
        strokeWidth="16"
        strokeLinecap="round"
      />
      <path
        d="M30,170 A150,34 0 0 0 330,170"
        fill="none"
        stroke="#e2b273"
        strokeWidth="10"
        strokeDasharray="10 5"
      />
    </svg>
  );
}

/* =====================================
   QUESTION
===================================== */

const randomCount = () => Math.floor(Math.random() * MAX_FRUITS) + 1;

export const generateQuestion = () => {
  const object = OBJECTS[Math.floor(Math.random() * OBJECTS.length)];

  const countA = randomCount();
  let countB = randomCount();

  while (countA === countB) {
    countB = randomCount();
  }

  const askMore = Math.random() < 0.5;

  const correctAnswer = askMore
    ? countA > countB
      ? "A"
      : "B"
    : countA < countB
    ? "A"
    : "B";

  return { object, countA, countB, askMore, correctAnswer };
};

/* =====================================
   MORE / LESS ACTIVITY
===================================== */

function MoreLess({ onBack }) {
  const { language } = useLanguage(); // English or Tenglish question
  const [question, setQuestion] = useState(generateQuestion);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [isCorrect, setIsCorrect] = useState(false);
  const [hadMistake, setHadMistake] = useState(false);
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
    audio.play().catch(() => {});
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
    setHadMistake(false);
  };

  const handleAnswer = (answer) => {
    // Prevent another click while the correct answer is moving forward
    if (isCorrect || activityCompleted) return;

    setSelectedAnswer(answer);

    if (answer === question.correctAnswer) {
      setIsCorrect(true);
      setFeedback("Correct! Very good!");

      // Score only counts answers that were right on the first try
      if (!hadMistake) {
        setScore((previous) => previous + 1);
      }

      playSound("very-good.mp3");

      clearTimeout(nextQuestionTimer.current);
      nextQuestionTimer.current = setTimeout(() => {
        moveToNextQuestion();
      }, 1500);
    } else {
      setHadMistake(true);
      setFeedback("Try again! Count the fruits carefully.");
      playSound("try-again.mp3");

      // Reset the selection so the child can choose again
      clearTimeout(feedbackTimer.current);
      feedbackTimer.current = setTimeout(() => {
        setSelectedAnswer(null);
        setFeedback("");
      }, 1000);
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
    setHadMistake(false);
    setActivityCompleted(false);
  };

  const fruitWord = (count) =>
    count === 1 ? question.object.singular : question.object.name;

  const renderBasket = (label, count, answer) => {
    const isAnswerBasket = isCorrect && answer === question.correctAnswer;

    return (
      <button
        type="button"
        className={`ml-basket-card ${
          selectedAnswer === answer ? "ml-basket-selected" : ""
        } ${isAnswerBasket ? "ml-basket-card-correct" : ""} ${
          selectedAnswer === answer && feedback && !isCorrect
            ? "ml-basket-card-wrong"
            : ""
        }`}
        onClick={() => handleAnswer(answer)}
        disabled={isCorrect}
        aria-label={label}
      >
        <span className="ml-basket-tag">{label}</span>

        <WickerBasket
          count={count}
          Fruit={question.object.Fruit}
          pile={question.object.pile}
          highlight={isAnswerBasket}
        />
      </button>
    );
  };

  if (activityCompleted) {
    return (
      <div className="ml-container">
        <div className="ml-result-card">
          <div className="ml-result-icon">🏆</div>

          <h1>Activity Completed!</h1>

          <p>Great job! You completed all {TOTAL_QUESTIONS} questions.</p>

          <div className="ml-final-score">
            <span>Your Score</span>
            <strong>
              {score} / {TOTAL_QUESTIONS}
            </strong>
          </div>

          <p className="ml-result-message">
            {score === TOTAL_QUESTIONS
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

          <button className="ml-back-result" type="button" onClick={onBack}>
            Back to Activities
          </button>
        </div>
      </div>
    );
  }

  const progress = (questionNumber / TOTAL_QUESTIONS) * 100;

  return (
    <div className="ml-container">
      <FruitDefs />

      {/* Top bar */}
      <div className="ml-top-bar">
        <button className="ml-back-button" type="button" onClick={onBack}>
          ← BACK
        </button>

        <div className="ml-progress-section">
          <div className="ml-progress-details">
            <span>
              Question {questionNumber} of {TOTAL_QUESTIONS}
            </span>
            <span>Score: {score}</span>
          </div>

          <div className="ml-progress-track">
            <div className="ml-progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      <main className="ml-main">
        {/* Question */}
        <section className="ml-question-card">
          <p className="ml-question-subtitle">LOOK AT THE TWO BASKETS</p>

          <h2>
            {language === "te" ? "E basket lo" : "Which basket has"}{" "}
            <span className={question.askMore ? "ml-more" : "ml-less"}>
              {language === "te"
                ? question.askMore
                  ? "EKKUVA"
                  : "TAKKUVA"
                : question.askMore
                ? "MORE"
                : "LESS"}
            </span>{" "}
            {question.object.name}
            {language === "te" ? " unnayi?" : "?"}
          </h2>

          <p className="ml-question-instruction">
            Count the fruits in each basket, then choose your answer.
          </p>
        </section>

        {/* Basket comparison */}
        <section className="ml-groups">
          {renderBasket("Basket A", question.countA, "A")}

          <div className="ml-divider">OR</div>

          {renderBasket("Basket B", question.countB, "B")}
        </section>

        {/* Answer choices */}
        <section className="ml-answer-section">
          <div className="ml-answer-buttons">
            {["A", "B"].map((answer) => (
              <button
                key={answer}
                type="button"
                className={`ml-answer-button ${
                  selectedAnswer === answer ? "ml-answer-selected" : ""
                }`}
                onClick={() => handleAnswer(answer)}
                disabled={isCorrect}
              >
                <span className="ml-answer-letter">{answer}</span>
                BASKET {answer}
              </button>
            ))}
          </div>

          <div className="ml-feedback-slot" aria-live="polite">
            {feedback && (
              <div
                className={`ml-feedback ${
                  isCorrect ? "ml-feedback-success" : "ml-feedback-error"
                }`}
              >
                {isCorrect
                  ? `${feedback} Basket A has ${question.countA} ${fruitWord(
                      question.countA
                    )} and Basket B has ${question.countB} ${fruitWord(
                      question.countB
                    )}.`
                  : feedback}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default MoreLess;