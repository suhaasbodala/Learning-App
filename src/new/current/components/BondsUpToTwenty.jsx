import React, { useEffect, useRef, useState } from "react";
import BondsUpToTwentyQuiz from "./BondsUpToTwentyQuiz";
import MentalMathWorksheet, { PrintQuestionsButton } from "./MentalMathWorksheet";
import "./BondsUpToTwenty.css";

const LEVELS = [
  {
    value: "1",
    label: "Level 1 - Find the total",
    format: "(x + y = _____)",
    blankPosition: "total",
  },
  {
    value: "2",
    label: "Level 2 - Find the missing second number",
    format: "(x + _____ = y)",
    blankPosition: "second",
  },
  {
    value: "3",
    label: "Level 3 - Find the missing first number",
    format: "(_____ + x = y)",
    blankPosition: "first",
  },
];

function shuffleArray(array) {
  const shuffled = [...array];

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled;
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateQuestion(level) {
  let first;
  let second;
  let total;
  let answer;

  if (level === "1") {
    first = randomInt(0, 20);
    second = randomInt(0, 20 - first);
    total = first + second;
    answer = total;

  } else if (level === "2") {
    total = randomInt(0, 20);
    first = randomInt(0, total);
    second = total - first;
    answer = second;

  } else {
    total = randomInt(0, 20);
    second = randomInt(0, total);
    first = total - second;
    answer = first;
  }

  return {
    first,
    second,
    total,
    blankPosition: LEVELS.find(
      (item) => item.value === level
    ).blankPosition,
    answer,
  };
}

function generateOptions(answer) {
  const options = new Set([answer]);

  while (options.size < 4) {
    options.add(randomInt(0, 20));
  }

  return shuffleArray([...options]);
}

function prepareQuestion(level) {
  const newQuestion = generateQuestion(level);

  return {
    ...newQuestion,
    options: generateOptions(newQuestion.answer),
  };
}


// one line for the printed sheet, e.g. "3 + ____ = 7"
function bondText(question) {
  const first = question.blankPosition === "first" ? "____" : question.first;
  const second = question.blankPosition === "second" ? "____" : question.second;
  const total = question.blankPosition === "total" ? "____" : question.total;
  return `${first} + ${second} = ${total}`;
}

const PRINT_LEVELS = [
  ...LEVELS.map((item) => ({ value: item.value, label: `${item.label} ${item.format}` })),
  { value: "mixed", label: "All levels mixed" },
];

function makePrintQuestion(level) {
  const pick = level === "mixed" ? String(randomInt(1, 3)) : level;
  const question = generateQuestion(pick);
  return {
    text: bondText(question),
    answer: question.answer,
  };
}

function BondsUpToTwenty({ onBack }) {
  const [level, setLevel] = useState("");
  const [question, setQuestion] = useState(null);
  const [questionCount, setQuestionCount] = useState(1);
  const [feedback, setFeedback] = useState("");
  const [selectedOption, setSelectedOption] = useState(null);
  const [showQuiz, setShowQuiz] = useState(false);
  const [showPrint, setShowPrint] = useState(false);

  const timerRef = useRef(null);

  // Sound references
  const correctSoundRef = useRef(null);
  const wrongSoundRef = useRef(null);

  useEffect(() => {
    correctSoundRef.current = new Audio(
      "/sounds/very-good.mp3"
    );

    wrongSoundRef.current = new Audio(
      "/sounds/try-again.mp3"
    );

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      correctSoundRef.current = null;
      wrongSoundRef.current = null;
    };
  }, []);

  // Play sound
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

      // Play correct answer sound
      playSound(correctSoundRef);

      timerRef.current = setTimeout(() => {
        getNextQuestion();
      }, 650);

    } else {
      setFeedback("Try Again!");

      // Play wrong answer sound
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

  const renderEquation = () => {
    if (!question) return null;

    return (
      <>
        {question.blankPosition === "first" ? (
          <span className="b20-missing">____</span>
        ) : (
          <span>{question.first}</span>
        )}

        <span className="b20-operator">+</span>

        {question.blankPosition === "second" ? (
          <span className="b20-missing">____</span>
        ) : (
          <span>{question.second}</span>
        )}

        <span className="b20-operator">=</span>

        {question.blankPosition === "total" ? (
          <span className="b20-missing">____</span>
        ) : (
          <span>{question.total}</span>
        )}
      </>
    );
  };

  if (showQuiz) {
    return (
      <BondsUpToTwentyQuiz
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

          <div className="b20-eyebrow">
            MENTAL MATH
          </div>

          <h1>Bonds up to 20</h1>

          <p className="b20-selection-subtitle">
            Choose a level to start practising
          </p>

          <div className="b20-selection-card">

            <div className="b20-selection-icon">
              🔢
            </div>

            <label htmlFor="b20-level">
              Select Level
            </label>

            <select
              id="b20-level"
              className="b20-level-select"
              value={level}
              onChange={(event) =>
                startPractice(event.target.value)
              }
            >
              <option value="">
                Choose a level
              </option>

              {LEVELS.map((item) => (
                <option
                  key={item.value}
                  value={item.value}
                >
                  {item.label} {item.format}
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

              <div className="b20-eyebrow">
                MENTAL MATH
              </div>

              <h1>Bonds up to 20</h1>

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
              <span>
                Practice Question {questionCount}
              </span>

              <span>
                Bonds up to 20 · No timer
              </span>
            </div>

            <div className="b20-equation-card">
              {renderEquation()}
            </div>

            <p className="b20-instruction">
              Select the correct answer.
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
          title="Bonds up to 20"
          levels={PRINT_LEVELS}
          makeQuestion={makePrintQuestion}
          onClose={() => setShowPrint(false)}
        />
      )}
    </div>
  );
}

export default BondsUpToTwenty;