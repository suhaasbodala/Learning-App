import React, { useEffect, useRef, useState } from "react";
import DoublesQuiz from "./DoublesQuiz";
import MentalMathWorksheet, { PrintQuestionsButton } from "./MentalMathWorksheet";
import "./BondsUpToTwenty.css";

const LEVELS = [
  { value: "5", label: "Up to 5", maxNumber: 2 },
  { value: "10", label: "Up to 10", maxNumber: 5 },
  { value: "15", label: "Up to 15", maxNumber: 7 },
  { value: "20", label: "Up to 20", maxNumber: 10 },
];

const shuffleArray = (array) => {
  const shuffled = [...array];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
};

const randomInt = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

function generateOptions(answer, maxSum) {
  const options = new Set([answer]);

  while (options.size < 4) {
    options.add(randomInt(0, maxSum));
  }

  return shuffleArray([...options]);
}

function prepareQuestion(level) {
  const selectedLevel = LEVELS.find(
    (item) => item.value === level
  );

  const number = randomInt(1, selectedLevel.maxNumber);
  const answer = number * 2;

  return {
    number,
    answer,
    options: generateOptions(answer, Number(level)),
  };
}

// one line for the printed sheet, e.g. "4 + 4 = ____"
function makePrintQuestion(level) {
  const { maxNumber } = LEVELS.find((item) => item.value === level);
  const number = randomInt(0, maxNumber);
  return {
    text: `${number} + ${number} = ____`,
    answer: number * 2,
  };
}

function Doubles({ onBack }) {
  const [level, setLevel] = useState("");
  const [question, setQuestion] = useState(null);
  const [questionCount, setQuestionCount] = useState(1);
  const [feedback, setFeedback] = useState("");
  const [selectedOption, setSelectedOption] = useState(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [showPrint, setShowPrint] = useState(false);

  const timerRef = useRef(null);
  const correctSoundRef = useRef(null);
  const wrongSoundRef = useRef(null);

  useEffect(() => {
    correctSoundRef.current = new Audio("/sounds/very-good.mp3");
    wrongSoundRef.current = new Audio("/sounds/try-again.mp3");

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      correctSoundRef.current = null;
      wrongSoundRef.current = null;
    };
  }, []);

  const playSound = (soundRef) => {
    const sound = soundRef.current;

    if (sound) {
      sound.currentTime = 0;
      sound.play().catch((error) => {
        console.warn("Sound playback failed:", error);
      });
    }
  };

  const clearAnswerTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const startPractice = (value) => {
    if (!value) return;

    clearAnswerTimer();

    setLevel(value);
    setQuestion(prepareQuestion(value));
    setQuestionCount(1);
    setFeedback("");
    setSelectedOption(null);
  };

  const getNextQuestion = () => {
    setQuestion(prepareQuestion(level));
    setQuestionCount((previous) => previous + 1);
    setFeedback("");
    setSelectedOption(null);
    timerRef.current = null;
  };

  const handleAnswer = (option) => {
    if (selectedOption !== null || !question) return;

    setSelectedOption(option);

    if (option === question.answer) {
      setFeedback("Correct! 🎉");
      playSound(correctSoundRef);

      timerRef.current = setTimeout(() => {
        getNextQuestion();
      }, 650);
    } else {
      setFeedback("Try Again!");
      playSound(wrongSoundRef);

      timerRef.current = setTimeout(() => {
        setFeedback("");
        setSelectedOption(null);
        timerRef.current = null;
      }, 900);
    }
  };

  const exitPractice = () => {
    clearAnswerTimer();

    setLevel("");
    setQuestion(null);
    setQuestionCount(1);
    setFeedback("");
    setSelectedOption(null);
    setShowQuiz(false);
  };

  const selectedLevel = LEVELS.find(
    (item) => item.value === level
  );

  if (showQuiz) {
    return (
      <DoublesQuiz
        level={level}
        onBack={() => setShowQuiz(false)}
      />
    );
  }

  return (
    <div className="b20-page">
      <button
        className="b20-back-button"
        type="button"
        onClick={() => {
          if (level) {
            exitPractice();
          } else {
            onBack();
          }
        }}
      >
        ← BACK
      </button>

      {!level && (
        <section className="b20-selection-screen">
          <div className="b20-eyebrow">MENTAL MATH</div>

          <h1>Doubles</h1>

          <p className="b20-selection-subtitle">
            Practise adding the same number twice
          </p>

          <div className="b20-selection-card">
            <div className="b20-selection-icon">🔁</div>

            <label htmlFor="doubles-level">
              Select Level
            </label>

            <select
              id="doubles-level"
              className="b20-level-select"
              value={level}
              onChange={(event) =>
                startPractice(event.target.value)
              }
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
      )}

      {level && question && (
        <>
          <header className="b20-practice-topbar">
            <div className="b20-practice-heading">
              <div className="b20-eyebrow">MENTAL MATH</div>

              <h1>Doubles</h1>

              <p>{selectedLevel.label}</p>
            </div>

            <button
              className="b20-quiz-button"
              type="button"
              onClick={() => {
                clearAnswerTimer();
                setShowQuiz(true);
              }}
            >
              📝 Quiz
            </button>
          </header>

          <main className="b20-practice-panel">
            <div className="b20-panel-top">
              <span>Practice Question {questionCount}</span>
              <span>Doubles · No timer</span>
            </div>

            <div className="b20-equation-card">
              <span>{question.number}</span>
              <span className="b20-operator">+</span>
              <span>{question.number}</span>
              <span className="b20-operator">=</span>
              <span className="b20-missing">____</span>
            </div>

            <p className="b20-instruction">
              What is double {question.number}?
            </p>

            <div className="b20-options-grid">
              {question.options.map((option, index) => {
                const letter = ["A", "B", "C", "D"][index];

                let optionClass = "b20-option";

                if (selectedOption === option) {
                  optionClass +=
                    option === question.answer
                      ? " b20-option-correct"
                      : " b20-option-wrong";
                }

                return (
                  <button
                    key={`${questionCount}-${index}`}
                    type="button"
                    className={optionClass}
                    onClick={() => handleAnswer(option)}
                    disabled={selectedOption !== null}
                  >
                    <span className="b20-option-letter">
                      {letter}
                    </span>

                    <span className="b20-option-value">
                      {option}
                    </span>
                  </button>
                );
              })}
            </div>

            {feedback && (
              <div
                className={
                  feedback.startsWith("Correct")
                    ? "b20-feedback b20-success"
                    : "b20-feedback b20-error"
                }
                role="status"
                aria-live="polite"
              >
                {feedback}
              </div>
            )}

            <button
              type="button"
              className="b20-exit-button"
              onClick={exitPractice}
            >
              Exit Practice
            </button>
          </main>
        </>
      )}
      {showPrint && (
        <MentalMathWorksheet
          title="Doubles"
          levels={LEVELS}
          makeQuestion={makePrintQuestion}
          onClose={() => setShowPrint(false)}
        />
      )}
    </div>
  );
}

export default Doubles;