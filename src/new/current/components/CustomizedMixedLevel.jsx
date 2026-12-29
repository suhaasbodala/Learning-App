import React, { useEffect, useRef, useState } from "react";
import { CALENDAR_BANK } from "./mixedBanks";
import { PictureChoice, QuestionVisual } from "./MixedVisuals";
import CustomizedMixedQuiz from "./CustomizedMixedQuiz";
import CustomizedMixedWorksheet from "./CustomizedMixedWorksheet";
import "./CustomizedMixedLevel.css";
import { usePageLanguage } from "./appLanguage";

const playSound = (name) => {
  const audio = new Audio(`/sounds/${name}.mp3`);
  audio.play().catch(() => {});
};

const shuffle = (items) => {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
};

/* =========================================
   ONE QUESTION
   Keyed by question number, so its state resets
   automatically for every new question.
   onDone(true)  -> answered correctly on the first try
   onDone(false) -> needed more than one try, or skipped
========================================= */

function MixedQuestion({ question, onDone }) {
  const [feedback, setFeedback] = useState("");
  const [selected, setSelected] = useState(null);
  const [filled, setFilled] = useState([]);
  const [available, setAvailable] = useState(
    question.kind === "arrange" ? [...question.items] : []
  );
  const [arranged, setArranged] = useState([]);
  const [draggedItem, setDraggedItem] = useState(null);

  const hadMistakeRef = useRef(false);
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const locked = feedback === "correct" || feedback === "wrong";

  const finishCorrect = () => {
    setFeedback("correct");
    playSound("very-good");

    timerRef.current = setTimeout(() => {
      onDone(!hadMistakeRef.current);
    }, 1100);
  };

  const showWrong = (reset, delay = 900) => {
    hadMistakeRef.current = true;
    setFeedback("wrong");
    playSound("try-again");

    timerRef.current = setTimeout(() => {
      reset();
      setFeedback("");
    }, delay);
  };

  const skip = () => {
    clearTimeout(timerRef.current);
    onDone(false);
  };

  // MULTIPLE CHOICE
  const answerMcq = (option) => {
    if (locked) return;

    setSelected(option);

    if (option === question.answer) {
      finishCorrect();
    } else {
      showWrong(() => setSelected(null));
    }
  };

  // FILL IN THE BLANKS (checked only after all blanks are filled)
  const fillBlank = (option) => {
    if (
      locked ||
      filled.includes(option) ||
      filled.length >= question.answers.length
    ) {
      return;
    }

    const updated = [...filled, option];
    setFilled(updated);

    if (updated.length === question.answers.length) {
      const allCorrect = updated.every(
        (value, index) => value === question.answers[index]
      );

      if (allCorrect) {
        finishCorrect();
      } else {
        showWrong(() => setFilled([]), 1000);
      }
    }
  };

  const undoBlank = () => {
    if (locked) return;
    setFilled((previous) => previous.slice(0, -1));
  };

  // ARRANGE IN ORDER
  const addItem = (item) => {
    if (!item || locked || !available.includes(item)) return;

    setAvailable((previous) => previous.filter((value) => value !== item));
    setArranged((previous) => [...previous, item]);
    setDraggedItem(null);
    setFeedback("");
  };

  const removeItem = (item) => {
    if (locked) return;

    setArranged((previous) => previous.filter((value) => value !== item));
    setAvailable((previous) => [...previous, item]);
    setFeedback("");
  };

  const handleDrop = (event) => {
    event.preventDefault();
    const item = event.dataTransfer.getData("text/plain") || draggedItem;
    addItem(item);
  };

  const resetArrangement = () => {
    if (locked) return;

    setAvailable(shuffle(question.items));
    setArranged([]);
    setFeedback("");
  };

  const checkArrangement = () => {
    if (locked) return;

    if (arranged.length !== question.answer.length) {
      setFeedback("incomplete");
      return;
    }

    const isCorrect = arranged.every(
      (value, index) => value === question.answer[index]
    );

    if (isCorrect) {
      finishCorrect();
    } else {
      showWrong(() => {
        setAvailable(shuffle(question.items));
        setArranged([]);
      }, 1200);
    }
  };

  return (
    <>
      <h2 className="cml-prompt">{question.prompt}</h2>

      <QuestionVisual visual={question.visual} />

      {/* MULTIPLE CHOICE */}
      {question.kind === "mcq" && (
        <div className="cml-options">
          {question.options.map((option, index) => (
            <button
              key={option}
              type="button"
              className={`cml-option ${
                question.optionImages ? "mv-picture-option" : ""
              } ${
                selected === option && feedback === "correct"
                  ? "cml-correct"
                  : ""
              } ${
                selected === option && feedback === "wrong"
                  ? "cml-wrong"
                  : ""
              }`}
              onClick={() => answerMcq(option)}
              disabled={locked}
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
      )}

      {/* FILL IN THE BLANKS */}
      {question.kind === "blanks" && (
        <>
          <div className="cml-sequence">
            {question.sequence.map((item, index) => {
              const value =
                item.blank !== undefined ? filled[item.blank] : item.text;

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
            Filled {filled.length} of {question.answers.length} blanks
            {filled.length > 0 && !locked && (
              <button
                type="button"
                className="cml-link-button"
                onClick={undoBlank}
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
                  filled.includes(option) ? "cml-option-used" : ""
                }`}
                onClick={() => fillBlank(option)}
                disabled={locked || filled.includes(option)}
              >
                <span className="cml-option-letter">
                  {String.fromCharCode(65 + index)}
                </span>
                <span>{option}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {/* ARRANGE IN ORDER */}
      {question.kind === "arrange" && (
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
                    draggable={!locked}
                    disabled={locked}
                    onClick={() => addItem(item)}
                    onDragStart={(event) => {
                      setDraggedItem(item);
                      event.dataTransfer.effectAllowed = "move";
                      event.dataTransfer.setData("text/plain", item);
                    }}
                    onDragEnd={() => setDraggedItem(null)}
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
                onDrop={handleDrop}
              >
                {arranged.length === 0 ? (
                  <span className="cml-placeholder">
                    Click items on the left.
                  </span>
                ) : (
                  arranged.map((item, index) => (
                    <button
                      key={item}
                      type="button"
                      disabled={locked}
                      onClick={() => removeItem(item)}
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
            <button type="button" onClick={resetArrangement} disabled={locked}>
              Reset
            </button>
            <button
              type="button"
              className="cml-primary"
              onClick={checkArrangement}
              disabled={locked || arranged.length !== question.answer.length}
            >
              ✓ Check Order
            </button>
          </div>
        </>
      )}

      {/* FEEDBACK */}
      <div className="cml-feedback-row" aria-live="polite">
        {feedback === "correct" && (
          <div className="cml-feedback cml-feedback-correct">
            ✓ Correct answer! Very good!
          </div>
        )}
        {feedback === "wrong" && (
          <div className="cml-feedback cml-feedback-wrong">
            ✗ Wrong answer! Try again.
          </div>
        )}
        {feedback === "incomplete" && (
          <div className="cml-feedback cml-feedback-wrong">
            Please place all the items first.
          </div>
        )}
      </div>

      {feedback !== "correct" && (
        <div className="cml-skip-row">
          <button type="button" className="cml-link-button" onClick={skip}>
            Skip question ⏭
          </button>
        </div>
      )}
    </>
  );
}

/* =========================================
   CUSTOMIZED MIXED LEVEL
========================================= */

// bank: which levels can be mixed (CALENDAR_BANK or MATHS_BANK from mixedBanks.js)
function CustomizedMixedLevel({ onBack, bank = CALENDAR_BANK }) {
  const ALL_LEVEL_KEYS = bank.allKeys;
  const getLevelInfo = bank.getLevelInfo;
  const levelKey = bank.levelKey;
  const makeMixedQuestion = bank.makeQuestion;

  const [stage, setStage] = useState("setup"); // setup | practice | result | quiz
  const [selectedKeys, setSelectedKeys] = useState([]);
  const [showWorksheet, setShowWorksheet] = useState(false);
  const [language, setLanguage] = usePageLanguage("en", "te");

  // Unlimited practice: levels are used in shuffled rounds, so every
  // chosen level comes up equally often. `round` holds the levels still
  // left in the current round.
  const [round, setRound] = useState([]);
  const [currentKey, setCurrentKey] = useState(null);
  const [questionNumber, setQuestionNumber] = useState(1);
  const [question, setQuestion] = useState(null);
  const [results, setResults] = useState([]);

  // SELECTION
  const toggleLevel = (key) => {
    setSelectedKeys((previous) =>
      previous.includes(key)
        ? previous.filter((value) => value !== key)
        : [...previous, key]
    );
  };

  const toggleTopic = (topic) => {
    const keys = topic.levels.map((item) => levelKey(topic.id, item.level));
    const allSelected = keys.every((key) => selectedKeys.includes(key));

    setSelectedKeys((previous) =>
      allSelected
        ? previous.filter((key) => !keys.includes(key))
        : [...new Set([...previous, ...keys])]
    );
  };

  const toggleAll = () => {
    setSelectedKeys((previous) =>
      previous.length === ALL_LEVEL_KEYS.length ? [] : [...ALL_LEVEL_KEYS]
    );
  };

  // PRACTICE FLOW

  // Picks the next level and returns the rest of the round.
  // Never repeats the same level twice in a row (when 2+ levels are chosen).
  const pickNext = (remaining, previousKey) => {
    const pool = remaining.length > 0 ? [...remaining] : shuffle(selectedKeys);

    // A new round could start with the level we just had: swap it
    if (pool.length > 1 && pool[0] === previousKey) {
      [pool[0], pool[1]] = [pool[1], pool[0]];
    }

    return { key: pool[0], rest: pool.slice(1) };
  };

  const showQuestion = (key, rest) => {
    setCurrentKey(key);
    setRound(rest);
    setQuestion(makeMixedQuestion(key, language));
  };

  const startPractice = () => {
    if (selectedKeys.length === 0) return;

    const { key, rest } = pickNext([], null);

    setResults([]);
    setQuestionNumber(1);
    showQuestion(key, rest);
    setStage("practice");
  };

  const handleDone = (correctFirstTry) => {
    setResults((previous) => [
      ...previous,
      { key: currentKey, correct: correctFirstTry },
    ]);

    const { key, rest } = pickNext(round, currentKey);

    setQuestionNumber((previous) => previous + 1);
    showQuestion(key, rest);
  };

  const finishPractice = () => {
    if (results.length === 0) {
      backToSetup();
      return;
    }

    setStage("result");
  };

  const backToSetup = () => {
    setStage("setup");
    setQuestion(null);
  };

  const openQuiz = () => {
    if (selectedKeys.length === 0) return;
    setStage("quiz");
  };

  /* ---------- QUIZ ---------- */

  if (stage === "quiz") {
    return (
      <CustomizedMixedQuiz
        // Keep the menu order of the chosen levels
        levelKeys={ALL_LEVEL_KEYS.filter((key) => selectedKeys.includes(key))}
        language={language}
        bank={bank}
        onBack={backToSetup}
      />
    );
  }

  /* ---------- SETUP SCREEN ---------- */

  if (stage === "setup") {
    const allSelected = selectedKeys.length === ALL_LEVEL_KEYS.length;

    return (
      <main className="cml-page">
        <button className="cml-back-button" type="button" onClick={onBack}>
          ← BACK
        </button>

        <section className="cml-setup-card">
          <div className="cml-setup-icon">🎯</div>
          <span className="cml-eyebrow">{bank.eyebrow}</span>
          <h1>{bank.title}</h1>
          <p className="cml-subtitle">
            Pick the levels you want to practise. Questions from all the
            chosen levels will be mixed together. Practise as long as you
            like and press Finish to see your score.
          </p>

          <div className="cml-select-all-row">
            <span>
              {selectedKeys.length} of {ALL_LEVEL_KEYS.length} levels selected
            </span>
            <button type="button" className="cml-link-button" onClick={toggleAll}>
              {allSelected ? "Clear all" : "Select all"}
            </button>
          </div>

          {bank.sections.map((section) => (
          <React.Fragment key={section.label}>
          {bank.sections.length > 1 && (
            <h2 className="cml-section-title">{section.label}</h2>
          )}
          <div className="cml-topic-grid">
            {section.topics.map((topic) => {
              const keys = topic.levels.map((item) =>
                levelKey(topic.id, item.level)
              );
              const chosen = keys.filter((key) => selectedKeys.includes(key));

              return (
                <div className="cml-topic-card" key={topic.id}>
                  <button
                    type="button"
                    className={`cml-topic-header ${
                      chosen.length === keys.length ? "cml-topic-full" : ""
                    }`}
                    onClick={() => toggleTopic(topic)}
                    title="Select or clear all levels of this topic"
                  >
                    <span className="cml-topic-icon">{topic.icon}</span>
                    <span className="cml-topic-name">{topic.label}</span>
                    <span className="cml-topic-count">
                      {chosen.length}/{keys.length}
                    </span>
                  </button>

                  <div className="cml-level-list">
                    {topic.levels.map((item) => {
                      const key = levelKey(topic.id, item.level);
                      const checked = selectedKeys.includes(key);

                      return (
                        <label
                          key={key}
                          className={`cml-level-option ${
                            checked ? "cml-level-checked" : ""
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleLevel(key)}
                          />
                          <span>
                            {topic.numbered ? (
                              <>
                                <strong>Level {item.level}</strong> – {item.title}
                              </>
                            ) : (
                              <strong>{item.title}</strong>
                            )}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
          </React.Fragment>
          ))}

          {bank.telugu !== false && (
            <div className="cml-settings-row">
              <div className="cml-setting">
                <span className="cml-setting-label">Language</span>
                <div className="cml-toggle-group">
                  {[
                    { value: "en", label: "English" },
                    { value: "te", label: "Telugu" },
                  ].map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      className={language === item.value ? "active" : ""}
                      onClick={() => setLanguage(item.value)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                {bank.sections.length > 1 && (
                  <small className="cml-setting-note">
                    Telugu is used for the Calendar questions.
                  </small>
                )}
                {bank.id === "grade2" && (
                  <small className="cml-setting-note">
                    Telugu is used for Week 4A – 6B, Month 2 – 8, Date and Age levels.
                  </small>
                )}
              </div>
            </div>
          )}

          {selectedKeys.length === 0 ? (
            <button type="button" className="cml-start-button" disabled>
              Select at least one level
            </button>
          ) : (
            <div className="cml-result-actions">
              <button
                type="button"
                className="cml-start-button"
                onClick={startPractice}
              >
                Start Practice →
              </button>
              <button
                type="button"
                className="cml-start-button"
                onClick={openQuiz}
              >
                📝 Take Quiz
              </button>
              <button
                type="button"
                className="cml-start-button"
                onClick={() => setShowWorksheet(true)}
              >
                🖨️ Print Questions
              </button>
            </div>
          )}
        </section>

        {showWorksheet && selectedKeys.length > 0 && (
          <CustomizedMixedWorksheet
            // Keep the menu order of the chosen levels
            levelKeys={ALL_LEVEL_KEYS.filter((key) => selectedKeys.includes(key))}
            language={language}
            bank={bank}
            onClose={() => setShowWorksheet(false)}
          />
        )}
      </main>
    );
  }

  /* ---------- RESULT SCREEN ---------- */

  if (stage === "result") {
    const correctCount = results.filter((item) => item.correct).length;
    const percent = Math.round((correctCount / results.length) * 100);

    const byLevel = ALL_LEVEL_KEYS.filter((key) =>
      results.some((item) => item.key === key)
    ).map((key) => {
      const levelResults = results.filter((item) => item.key === key);
      return {
        key,
        info: getLevelInfo(key),
        total: levelResults.length,
        correct: levelResults.filter((item) => item.correct).length,
      };
    });

    const message =
      percent === 100
        ? "Perfect score! Excellent work! 🌟"
        : percent >= 80
        ? "Great job! Keep it up! 🎉"
        : percent >= 50
        ? "Good try! A little more practice will help. 👍"
        : "Keep practising – you will get better! 💪";

    return (
      <main className="cml-page">
        <section className="cml-setup-card cml-result-card">
          <div className="cml-setup-icon">🏆</div>
          <span className="cml-eyebrow">PRACTICE COMPLETE</span>
          <h1>
            {correctCount} / {results.length}
          </h1>
          <p className="cml-subtitle">
            questions correct on the first try ({percent}%)
          </p>
          <p className="cml-result-message">{message}</p>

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

          <div className="cml-result-actions">
            <button type="button" className="cml-start-button" onClick={startPractice}>
              🔁 Practise Again
            </button>
            <button type="button" className="cml-start-button" onClick={openQuiz}>
              📝 Take Quiz
            </button>
            <button type="button" className="cml-secondary-button" onClick={backToSetup}>
              ✏️ Change Levels
            </button>
          </div>
        </section>
      </main>
    );
  }

  /* ---------- PRACTICE SCREEN ---------- */

  const info = getLevelInfo(currentKey);
  const score = results.filter((item) => item.correct).length;

  return (
    <main className="cml-page">
      <header className="cml-practice-header">
        <button className="cml-back-button" type="button" onClick={backToSetup}>
          ← CHANGE LEVELS
        </button>
        <h2>{bank.title}</h2>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div className="cml-score">
            Score: {score} / {results.length}
          </div>
          <button
            type="button"
            className="cml-secondary-button"
            onClick={openQuiz}
          >
            📝 Quiz
          </button>
          <button
            type="button"
            className="cml-secondary-button"
            onClick={finishPractice}
          >
            ✓ Finish
          </button>
        </div>
      </header>

      <section className="cml-question-card">
        <div className="cml-question-top">
          <span className="cml-level-badge">
            {info.icon} {info.label} – {info.title}
          </span>
          <span>Question {questionNumber}</span>
        </div>

        {question && (
          <MixedQuestion
            key={questionNumber}
            question={question}
            onDone={handleDone}
          />
        )}
      </section>
    </main>
  );
}

export default CustomizedMixedLevel;