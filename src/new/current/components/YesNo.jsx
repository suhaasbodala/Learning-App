import React, { useEffect, useRef, useState } from "react";
import YES_NO_QUESTIONS from "./yesNoData";
import "./SpeechTherapy.css";

/* =========================================================
   YES / NO  (Speech Therapy)

   A picture, a question in Tenglish, and two buttons.
   Right answer -> "very good" sound, then the next picture.
   Wrong answer -> "try again" sound, try once more.

   Pictures: src/assets/yes-no/      Questions: yesNoData.js
========================================================= */

const pictureFiles = require.context(
  "../../../assets/yes-no",
  false,
  /\.(png|jpe?g|webp|gif)$/i
);

const ALL_CARDS = pictureFiles
  .keys()
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
  .map((key) => {
    const fileName = key.replace("./", "");
    const value = pictureFiles(key);
    return { id: fileName, src: value.default || value, ...YES_NO_QUESTIONS[fileName] };
  })
  .filter((card) => card.q && (card.answer === "yes" || card.answer === "no"));

// New random order every time Yes/No is opened (and on "play again").
const shuffle = (items) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const SOUNDS = {
  veryGood: "/sounds/very-good.mp3",
  tryAgain: "/sounds/try-again.mp3",
};

const NEXT_DELAY = 1800; // ms after a right answer

export default function YesNo({ onBack }) {
  const [cards, setCards] = useState(() => shuffle(ALL_CARDS));
  const [index, setIndex] = useState(0);
  const [wrong, setWrong] = useState(null); // "yes" | "no"
  const [solved, setSolved] = useState(false);
  const [firstTry, setFirstTry] = useState(0);
  const [shake, setShake] = useState(0);
  const sounds = useRef({});

  const finished = index >= cards.length;
  const card = finished ? null : cards[index];

  // load the sounds once
  useEffect(() => {
    try {
      sounds.current = {
        veryGood: new Audio(SOUNDS.veryGood),
        tryAgain: new Audio(SOUNDS.tryAgain),
      };
    } catch (error) {
      sounds.current = {};
    }
    const all = sounds.current;
    return () => Object.values(all).forEach((audio) => audio.pause());
  }, []);

  const play = (name) => {
    const audio = sounds.current[name];
    if (!audio) return;
    Object.values(sounds.current).forEach((other) => {
      other.pause();
      other.currentTime = 0;
    });
    audio.play().catch(() => {});
  };

  // after a right answer, go to the next picture by itself
  useEffect(() => {
    if (!solved) return undefined;
    const timer = setTimeout(() => goTo(index + 1), NEXT_DELAY);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solved]);

  function goTo(next) {
    setWrong(null);
    setSolved(false);
    setIndex(Math.max(0, Math.min(next, cards.length)));
  }

  function choose(choice) {
    if (solved || choice === wrong) return;
    if (choice === card.answer) {
      setSolved(true);
      if (!wrong) setFirstTry((value) => value + 1);
      play("veryGood");
    } else {
      setWrong(choice);
      setShake((value) => value + 1);
      play("tryAgain");
    }
  }

  function restart() {
    setCards(shuffle(ALL_CARDS));
    setFirstTry(0);
    goTo(0);
  }

  /* ---------- no pictures ---------- */
  if (!cards.length) {
    return (
      <div className="new-page st-page">
        <button className="top-back-button" onClick={onBack} type="button">
          ← BACK
        </button>
        <h1>Yes / No</h1>
        <div className="coming-soon">
          <p>
            No pictures yet. Put them in <b>src/assets/yes-no</b> and add their questions in
            yesNoData.js.
          </p>
        </div>
      </div>
    );
  }

  /* ---------- all done ---------- */
  if (finished) {
    return (
      <div className="new-page st-page">
        <button className="top-back-button" onClick={onBack} type="button">
          ← BACK
        </button>
        <h1>Yes / No</h1>
        <div className="st-questions st-yn-done st-done">
          <div className="st-done-icon">🎉</div>
          <h3>Super! All pictures done</h3>
          <p>
            First try lo correct: <b>{firstTry}</b> / {cards.length}
          </p>
          <div className="st-done-actions">
            <button type="button" className="st-primary-button" onClick={restart}>
              🔁 Malli cheddam
            </button>
            <button type="button" className="st-secondary-button" onClick={onBack}>
              ← Speech Therapy
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ---------- one picture ---------- */
  const buttonClass = (choice) =>
    [
      "st-yn-button",
      `st-yn-${choice}`,
      wrong === choice ? "st-yn-wrong" : "",
      solved && card.answer === choice ? "st-yn-right" : "",
    ].join(" ");

  return (
    <div className="new-page st-page st-yn-page">
      <button className="top-back-button" onClick={onBack} type="button">
        ← BACK
      </button>

      <h1>Yes / No</h1>

      <div className="st-yn-progress">
        <div className="st-yn-progress-bar">
          <span style={{ width: `${(index / cards.length) * 100}%` }} />
        </div>
        <b>
          {index + 1} / {cards.length}
        </b>
      </div>

      <div className="st-yn-layout">
        <div className="st-yn-picture" key={card.id}>
          <button
            type="button"
            className="st-arrow st-arrow-left"
            onClick={() => goTo(index - 1)}
            disabled={index === 0}
            aria-label="Previous picture"
          >
            ‹
          </button>
          <img src={card.src} alt="" />
          <button
            type="button"
            className="st-arrow st-arrow-right"
            onClick={() => goTo(index + 1)}
            disabled={index === cards.length - 1}
            aria-label="Next picture"
          >
            ›
          </button>
        </div>

        <div className="st-questions st-yn-panel">
          <p className="st-yn-question" key={`q-${card.id}`}>
            {card.q}
          </p>

          <div className="st-yn-buttons" key={`b-${card.id}-${shake}`}>
            <button
              type="button"
              className={buttonClass("yes")}
              onClick={() => choose("yes")}
              disabled={solved || wrong === "yes"}
            >
              <span aria-hidden="true">👍</span> Yes
            </button>
            <button
              type="button"
              className={buttonClass("no")}
              onClick={() => choose("no")}
              disabled={solved || wrong === "no"}
            >
              <span aria-hidden="true">👎</span> No
            </button>
          </div>

          <div className="st-feedback st-yn-feedback" aria-live="polite">
            {solved ? (
              <p className="st-feedback-right">
                Very good! 👏 <span>{card.say}</span>
              </p>
            ) : wrong ? (
              <p className="st-feedback-wrong" key={shake}>
                Oops! Try again 🙂
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}