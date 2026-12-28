import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useLanguage } from "./appLanguage";
import "./SpeechTherapy.css";
import "./Sequencing.css";
import "./ActionWords.css";

/* =========================================================
   PICTURE BOARD  (Speech Therapy)

   A page with pictures and their words, used by Action Words,
   Which, What, Who and Body Parts.
   Tap a picture            -> it fills the screen
   Side arrows, ← → keys    -> next / previous picture
   Tap the picture, ✕, Esc  -> it closes

   Pictures with an answer show only the question first;
   "Show answer(s)" shows the answer.

   A section with tags, like ["Singular", "Plural"], shows its
   two pictures side by side, also on the full screen.

   Props:
     title    – the page title
     sections – [{ heading, items, shape, wide, pairs, tags }]
     onBack   – called by ← BACK

   Picture files: src/assets/action-words/
========================================================= */

const pictureFiles = require.context(
  "../../../assets/action-words",
  false,
  /\.(png|jpe?g|webp)$/i
);

const FILES = {};
pictureFiles.keys().forEach((key) => {
  const value = pictureFiles(key);
  FILES[key.replace("./", "").replace(/\.\w+$/, "")] = value.default || value;
});

// one picture cut out of its file
export function BoardPicture({ item, full }) {
  const { label, file, sheetWidth, sheetHeight, x, y, width, height, sharp } = item;
  return (
    <svg
      className="aw-picture"
      viewBox={`0 0 ${width} ${height}`}
      style={{ "--aw-ratio": width / height }}
      role="img"
      aria-label={label.replace(/\*/g, "")}
    >
      {/* the inner svg hides the pictures beside this one */}
      <svg width={width} height={height} overflow="hidden">
        <image href={FILES[file]} x={-x} y={-y} width={sheetWidth} height={sheetHeight} />
        {/* a sharper file for the full screen, if there is one */}
        {full && sharp && FILES[sharp.file] && (
          <image
            href={FILES[sharp.file]}
            x={-x}
            y={sharp.top - y}
            width={sheetWidth}
            height={sharp.height}
          />
        )}
      </svg>
    </svg>
  );
}

// "She is combing her *hair*" – the word between * * is coloured
function Label({ text }) {
  const { say } = useLanguage(); // English or Tenglish
  return (
    <strong>
      {say(text)
        .split("*")
        .map((part, i) => (i % 2 ? <em key={part}>{part}</em> : part))}
    </strong>
  );
}

// two and two pictures together
const pairsOf = (items) =>
  items.filter((_, i) => i % 2 === 0).map((item, i) => [item, items[i * 2 + 1]]);

function Arrow({ path }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={path}
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function PictureBoard({ title, sections, onBack }) {
  const { say } = useLanguage();
  const [open, setOpen] = useState(null); // number of the picture on the full screen

  const [answers, setAnswers] = useState(false); // all answers on the page
  const [answerOf, setAnswerOf] = useState(null); // number of the picture whose answer is shown

  // everything that can be opened, in the order it is shown:
  // one picture, or two pictures side by side
  const views = sections
    .flatMap((section) =>
      section.tags
        ? pairsOf(section.items).map((items) => ({ items, tags: section.tags }))
        : section.items.map((item) => ({ items: [item] }))
    )
    .filter((view) => view.items.every((item) => FILES[item.file]));
  const count = views.length;
  const view = open === null ? null : views[open];
  const picture = view && view.items[0];
  const isOpen = open !== null;

  // after the last picture comes the first one again
  const move = (step) => setOpen((now) => (now + step + count) % count);

  const hasAnswers = views.some(({ items }) => items[0].answer);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // every new picture on the full screen starts with only the question
  const answer = isOpen && answerOf === open;

  useEffect(() => {
    setAnswerOf(null);
  }, [open]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const useKeys = (event) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
      if (step) {
        event.preventDefault();
        setOpen((now) => (now + step + count) % count);
      } else if (event.key === "Escape") {
        setOpen(null);
      }
    };
    window.addEventListener("keydown", useKeys);
    return () => window.removeEventListener("keydown", useKeys);
  }, [isOpen, count]);

  // two pictures in one card
  const pairCard = (items, tags) =>
    items.every((item) => FILES[item.file]) && (
      <button
        key={`${items[0].file}-${items[0].x}-${items[0].y}`}
        type="button"
        className="aw-card aw-two"
        onClick={() => setOpen(views.findIndex((one) => one.items[0] === items[0]))}
      >
        {items.map((item, i) => (
          <span className="aw-half" key={item.label}>
            <span className={`aw-tag aw-tag-${i + 1}`}>{tags[i]}</span>
            <BoardPicture item={item} />
            <Label text={item.label} />
          </span>
        ))}
      </button>
    );

  const card = (item) =>
    FILES[item.file] && (
      <button
        key={`${item.file}-${item.x}-${item.y}`}
        type="button"
        className="aw-card"
        onClick={() => setOpen(views.findIndex(({ items }) => items.includes(item)))}
      >
        <BoardPicture item={item} />
        <Label text={item.label} />
        {answers && item.answer && (
          <span className="aw-answer-text">
            <Label text={item.answer} />
          </span>
        )}
        {item.questions && (
          <span className="aw-questions">
            {item.questions.map((question) => (
              <span key={question}>{say(question)}</span>
            ))}
          </span>
        )}
      </button>
    );

  const missing = [
    ...new Set(
      sections.flatMap((section) => section.items.map((item) => item.file)).filter((file) => !FILES[file])
    ),
  ];

  return (
    <div className="new-page st-page sq-page aw-page">
      <button className="top-back-button" onClick={onBack} type="button">
        ← BACK
      </button>

      <header className="sq-header">
        <h1>{title}</h1>
        {hasAnswers && (
          <button
            type="button"
            className="aw-answers-button"
            onClick={() => setAnswers(!answers)}
            aria-pressed={answers}
          >
            {answers ? "Hide answers" : "Show answers"}
          </button>
        )}
      </header>

      <div className="sq-sections">
        {sections.map((section, i) => (
          <section className="sq-panel sq-library" key={section.heading || i}>
            {section.heading && <h2 className="aw-heading">{say(section.heading)}</h2>}
            <div
              className={`aw-grid ${section.wide || section.pairs ? "aw-grid-wide" : ""} ${
                section.tags ? "aw-grid-two" : ""
              }`}
              style={{ "--aw-shape": section.shape || 1 }}
            >
              {section.tags
                ? pairsOf(section.items).map((items) => pairCard(items, section.tags))
                : section.pairs
                ? pairsOf(section.items).map((pair) => (
                    <div className="aw-pair" key={`${pair[0].file}-${pair[0].label}`}>
                      {pair.map(card)}
                    </div>
                  ))
                : section.items.map(card)}
            </div>
          </section>
        ))}

        {missing.length > 0 && (
          <p className="sq-panel aw-missing">
            Picture file not found in src/assets/action-words: {missing.join(", ")}
          </p>
        )}
      </div>

      {picture &&
        createPortal(
          <div
            className={`aw-full ${picture.answer ? "aw-full-asks" : ""}`}
            role="dialog"
            aria-modal="true"
            aria-label={title}
          >
            <button
              type="button"
              className="aw-full-picture"
              onClick={() => setOpen(null)}
              aria-label="Close the picture"
            >
              {view.tags ? (
                <span
                  key={open}
                  className="aw-both"
                  style={{
                    "--aw-both": view.items.reduce((sum, { width, height }) => sum + width / height, 0),
                  }}
                >
                  {view.items.map((item, i) => (
                    <span className="aw-half" key={item.label}>
                      <span className={`aw-tag aw-tag-${i + 1}`}>{view.tags[i]}</span>
                      <BoardPicture item={item} full />
                      <Label text={item.label} />
                    </span>
                  ))}
                </span>
              ) : (
                <BoardPicture key={open} item={picture} full />
              )}
            </button>
            {picture.answer && (
              <div className="aw-ask" aria-live="polite">
                <div>
                  <Label text={picture.label} />
                  {answer && (
                    <span className="aw-answer-text">
                      <Label text={picture.answer} />
                    </span>
                  )}
                </div>
                <button type="button" onClick={() => setAnswerOf(answer ? null : open)}>
                  {answer ? "Hide answer" : "Show answer"}
                </button>
              </div>
            )}
            <button
              type="button"
              className="aw-arrow aw-arrow-left"
              onClick={() => move(-1)}
              aria-label="Previous picture"
            >
              <Arrow path="M15 5l-7 7 7 7" />
            </button>
            <button
              type="button"
              className="aw-arrow aw-arrow-right"
              onClick={() => move(1)}
              aria-label="Next picture"
            >
              <Arrow path="M9 5l7 7-7 7" />
            </button>
            <button
              type="button"
              className="aw-close"
              onClick={() => setOpen(null)}
              aria-label="Close"
              autoFocus
            >
              ✕
            </button>
          </div>,
          document.body
        )}
    </div>
  );
}