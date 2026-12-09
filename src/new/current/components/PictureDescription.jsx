import React, { useEffect, useMemo, useState } from "react";
import PICTURE_DETAILS from "./pictureDescriptionData";
import "./SpeechTherapy.css";

/* =========================================================
   PICTURE DESCRIPTION

   Pictures are picked up automatically from:
     src/assets/picture-description/

   Just drop the images in that folder (any file names).
   They are shown in file-name order as "Picture 1", "Picture 2" ...
   To give a picture a title, add it in pictureDescriptionData.js.

   Tap a picture to see it big, with its questions next to it
   (below it on phones).
========================================================= */

const pictureFiles = require.context(
  "../../../assets/picture-description",
  false,
  /\.(png|jpe?g|webp|gif)$/i
);

const PICTURES = pictureFiles
  .keys()
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
  .map((key, index) => {
    const fileName = key.replace("./", "");
    const value = pictureFiles(key);
    return {
      id: fileName,
      title: PICTURE_DETAILS[fileName]?.title || `Picture ${index + 1}`,
      src: value.default || value,
      questions: PICTURE_DETAILS[fileName]?.questions || [],
      cardTitle: PICTURE_DETAILS[fileName]?.cardTitle || "",
      cardQuestions: PICTURE_DETAILS[fileName]?.cardQuestions || [],
    };
  });

/* =========================================================
   LASER POINTER COLOURS (cursor over the big picture)
========================================================= */

const POINTER_COLOURS = [
  { id: "red", label: "Red", colour: "#d50000" },
  { id: "crimson", label: "Crimson", colour: "#a5001e" },
  { id: "maroon", label: "Maroon", colour: "#7a0019" },
  { id: "magenta", label: "Dark pink", colour: "#a0005a" },
  { id: "orange", label: "Dark orange", colour: "#c43e00" },
  { id: "brown", label: "Brown", colour: "#5d3317" },
  { id: "olive", label: "Olive", colour: "#4f5d00" },
  { id: "green", label: "Dark green", colour: "#006b2d" },
  { id: "teal", label: "Teal", colour: "#00605e" },
  { id: "blue", label: "Dark blue", colour: "#0d2fa8" },
  { id: "navy", label: "Navy", colour: "#0a1a5c" },
  { id: "indigo", label: "Indigo", colour: "#2e1a87" },
  { id: "purple", label: "Purple", colour: "#5b0fa3" },
  { id: "grey", label: "Dark grey", colour: "#3a3a3a" },
  { id: "black", label: "Black", colour: "#111111" },
];

const POINTER_KEY = "picture-description-pointer";

function laserCursor(colour) {
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='32' viewBox='0 0 32 32'>` +
    `<defs><radialGradient id='g'>` +
    `<stop offset='0' stop-color='#ffffff'/>` +
    `<stop offset='0.18' stop-color='${colour}'/>` +
    `<stop offset='0.45' stop-color='${colour}'/>` +
    `<stop offset='0.7' stop-color='${colour}' stop-opacity='0.35'/>` +
    `<stop offset='1' stop-color='${colour}' stop-opacity='0'/>` +
    `</radialGradient></defs><circle cx='16' cy='16' r='15' fill='url(#g)'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 16 16, crosshair`;
}

function savedPointer() {
  try {
    const id = window.localStorage.getItem(POINTER_KEY);
    return POINTER_COLOURS.some((item) => item.id === id) ? id : "red";
  } catch (error) {
    return "red";
  }
}

function PointerPicker({ value, onChange }) {
  return (
    <div className="st-pointer-picker" role="radiogroup" aria-label="Pointer colour">
      <span>Pointer:</span>
      {POINTER_COLOURS.map((item) => (
        <button
          key={item.id}
          type="button"
          role="radio"
          aria-checked={value === item.id}
          aria-label={item.label}
          title={item.label}
          className={`st-pointer-swatch ${value === item.id ? "st-pointer-active" : ""}`}
          style={{ "--swatch": item.colour }}
          onClick={() => onChange(item.id)}
        />
      ))}
    </div>
  );
}

/* =========================================================
   QUESTIONS – one at a time
   - with options: tap an answer. Wrong -> "Try again",
     right -> green, then the next question comes.
   - without options: "Answer chupinchu", then Next.
========================================================= */

const NEXT_DELAY = 1600; // ms after a right answer

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function QuestionFlow({ questions, onNextPicture, hasNextPicture }) {
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState([]); // wrong options tapped
  const [solved, setSolved] = useState(false);
  const [firstTry, setFirstTry] = useState(0);
  const [round, setRound] = useState(0); // to mix options again on "Try again from start"

  const finished = index >= questions.length;
  const question = finished ? null : questions[index];
  const hasOptions = Boolean(question?.options?.length);
  const correct = hasOptions ? question.options[0] : null;

  const options = useMemo(
    () => (hasOptions ? shuffle(question.options) : []),
    // new order for every question (and every new round)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [index, round, questions]
  );

  // after a right answer, go to the next question by itself
  useEffect(() => {
    if (!solved || !hasOptions) return undefined;
    const timer = setTimeout(() => goNext(), NEXT_DELAY);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solved]);

  function goNext() {
    setWrong([]);
    setSolved(false);
    setIndex((value) => value + 1);
  }

  function choose(option) {
    if (solved || wrong.includes(option)) return;
    if (option === correct) {
      setSolved(true);
      if (wrong.length === 0) setFirstTry((value) => value + 1);
    } else {
      setWrong((list) => [...list, option]);
    }
  }

  function restart() {
    setIndex(0);
    setWrong([]);
    setSolved(false);
    setFirstTry(0);
    setRound((value) => value + 1);
  }

  if (!questions.length) {
    return <p>Questions for this picture can be added in pictureDescriptionData.js.</p>;
  }

  /* ---------- all done ---------- */
  if (finished) {
    const choiceCount = questions.filter((item) => item.options?.length).length;
    return (
      <div className="st-done">
        <div className="st-done-icon">🎉</div>
        <h3>Super! All questions done</h3>
        {choiceCount > 0 && (
          <p>
            First try lo correct: <b>{firstTry}</b> / {choiceCount}
          </p>
        )}
        <div className="st-done-actions">
          <button type="button" className="st-secondary-button" onClick={restart}>
            🔁 Malli cheddam
          </button>
          {hasNextPicture && (
            <button type="button" className="st-primary-button" onClick={onNextPicture}>
              Next picture →
            </button>
          )}
        </div>
      </div>
    );
  }

  /* ---------- one question ---------- */
  return (
    <div className="st-flow">
      <div className="st-progress" aria-label={`Question ${index + 1} of ${questions.length}`}>
        {questions.map((item, dot) => (
          <span
            key={dot}
            className={`st-progress-dot ${dot < index ? "st-dot-done" : ""} ${
              dot === index ? "st-dot-now" : ""
            }`}
          />
        ))}
        <span className="st-progress-text">
          Question {index + 1} / {questions.length}
        </span>
      </div>

      <p className="st-flow-question">{question.q}</p>

      {hasOptions ? (
        <>
          <div className="st-options">
            {options.map((option) => {
              const isWrong = wrong.includes(option);
              const isRight = solved && option === correct;
              return (
                <button
                  key={option}
                  type="button"
                  className={`st-option ${isWrong ? "st-option-wrong" : ""} ${
                    isRight ? "st-option-right" : ""
                  }`}
                  onClick={() => choose(option)}
                  disabled={solved || isWrong}
                >
                  {isRight ? "✅ " : isWrong ? "❌ " : ""}
                  {option}
                </button>
              );
            })}
          </div>

          <div className="st-feedback" aria-live="polite">
            {solved ? (
              <p className="st-feedback-right">
                Correct! 👏 <span>{question.answer}</span>
              </p>
            ) : wrong.length > 0 ? (
              <p className="st-feedback-wrong" key={wrong.length}>
                Oops! Try again 🙂
              </p>
            ) : null}
          </div>
        </>
      ) : solved ? (
        <div className="st-feedback">
          <p className="st-feedback-right">
            ✅ <span>{question.answer}</span>
          </p>
          <button type="button" className="st-primary-button" onClick={goNext}>
            Next →
          </button>
        </div>
      ) : (
        <div className="st-feedback">
          <p className="st-hint">Picture chusi answer cheppu 🗣️</p>
          <button type="button" className="st-secondary-button" onClick={() => setSolved(true)}>
            👀 Answer chupinchu
          </button>
        </div>
      )}
    </div>
  );
}

/* =========================================================
   TWO QUESTION SETS
   "Card Questions" = questions printed on the picture card
   (shown first), "Mana Questions" = our own questions.
========================================================= */

function QuestionSets({ picture, onNextPicture, hasNextPicture }) {
  const hasCard = picture.cardQuestions.length > 0;
  const [set, setSet] = useState(hasCard ? "card" : "ours");
  const questions = set === "card" ? picture.cardQuestions : picture.questions;

  return (
    <>
      {hasCard && (
        <div className="st-set-tabs" role="tablist" aria-label="Question set">
          <button
            type="button"
            role="tab"
            aria-selected={set === "card"}
            className={`st-set-tab ${set === "card" ? "st-set-tab-active" : ""}`}
            onClick={() => setSet("card")}
          >
            📋 Card Questions
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={set === "ours"}
            className={`st-set-tab ${set === "ours" ? "st-set-tab-active" : ""}`}
            onClick={() => setSet("ours")}
          >
            💬 Mana Questions
          </button>
        </div>
      )}

      {set === "card" && picture.cardTitle && (
        <p className="st-card-title">“{picture.cardTitle}”</p>
      )}

      <QuestionFlow
        key={`${picture.id}-${set}`}
        questions={questions}
        hasNextPicture={hasNextPicture}
        onNextPicture={onNextPicture}
      />
    </>
  );
}

export default function PictureDescription({ onBack }) {
  const [openIndex, setOpenIndex] = useState(null);
  const [fullScreen, setFullScreen] = useState(false);
  const [pointer, setPointer] = useState(savedPointer);
  const pointerColour = POINTER_COLOURS.find((item) => item.id === pointer).colour;

  const changePointer = (id) => {
    setPointer(id);
    try {
      window.localStorage.setItem(POINTER_KEY, id);
    } catch (error) {
      // the choice just won't be remembered
    }
  };
  const picture = openIndex === null ? null : PICTURES[openIndex];

  // keyboard: ← → to change picture, Esc to go back to all pictures
  useEffect(() => {
    if (!picture) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") {
        if (fullScreen) setFullScreen(false);
        else setOpenIndex(null);
      }
      if (event.key === "ArrowRight" && openIndex < PICTURES.length - 1) setOpenIndex(openIndex + 1);
      if (event.key === "ArrowLeft" && openIndex > 0) setOpenIndex(openIndex - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [picture, openIndex, fullScreen]);

  /* ---------- one picture, big ---------- */

  if (picture) {
    return (
      <div
        className="new-page st-page st-picture-page"
        style={{ "--st-laser": laserCursor(pointerColour) }}
      >
        <button className="top-back-button" onClick={() => setOpenIndex(null)} type="button">
          ← BACK
        </button>

        <h1>{picture.title}</h1>

        <div className="st-picture-layout">
        <div className="st-picture-column">
        <div className="st-big-picture">
          <button
            type="button"
            className="st-arrow st-arrow-left"
            onClick={() => setOpenIndex(openIndex - 1)}
            disabled={openIndex === 0}
            aria-label="Previous picture"
          >
            ‹
          </button>

          <img
            src={picture.src}
            alt={picture.title}
            onClick={() => setFullScreen(true)}
            title="Tap to see full screen"
          />
          <span className="st-zoom-hint">🔍 Tap for full screen</span>

          <button
            type="button"
            className="st-arrow st-arrow-right"
            onClick={() => setOpenIndex(openIndex + 1)}
            disabled={openIndex === PICTURES.length - 1}
            aria-label="Next picture"
          >
            ›
          </button>
        </div>

        <div className="st-picture-bar">
          <p className="st-picture-count">
            Picture {openIndex + 1} of {PICTURES.length}
          </p>
          <PointerPicker value={pointer} onChange={changePointer} />
        </div>
        </div>

        {/* FULL SCREEN: tap anywhere to close */}
        {fullScreen && (
          <div
            className="st-fullscreen"
            role="dialog"
            aria-label={picture.title}
            onClick={() => setFullScreen(false)}
          >
            <img src={picture.src} alt={picture.title} />
            <button type="button" className="st-fullscreen-close" aria-label="Close">
              ✕
            </button>
          </div>
        )}

        {/* QUESTIONS FOR THIS PICTURE */}
        <section className="st-questions">
          <h2>💬 Questions</h2>
          <QuestionSets
            key={picture.id}
            picture={picture}
            hasNextPicture={openIndex < PICTURES.length - 1}
            onNextPicture={() => setOpenIndex(openIndex + 1)}
          />
        </section>
        </div>
      </div>
    );
  }

  /* ---------- all pictures ---------- */

  return (
    <div className="new-page st-page">
      <button className="top-back-button" onClick={onBack} type="button">
        ← BACK
      </button>

      <h1>Picture Description</h1>

      {PICTURES.length === 0 ? (
        <div className="coming-soon">
          <p>
            No pictures yet. Put the images in <b>src/assets/picture-description</b>.
          </p>
        </div>
      ) : (
        <>
          <p className="st-intro">Choose a picture 👇</p>

          <div className="st-picture-grid">
            {PICTURES.map((item, index) => (
              <button
                key={item.id}
                type="button"
                className="st-picture-card"
                onClick={() => setOpenIndex(index)}
              >
                <span className="st-picture-thumb">
                  <img src={item.src} alt={item.title} loading="lazy" decoding="async" />
                </span>
                <span className="st-picture-title">{item.title}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}