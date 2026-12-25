import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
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

   Props:
     title    – the page title
     sections – [{ heading, items, shape, wide }]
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
  return (
    <strong>
      {text
        .split("*")
        .map((part, i) => (i % 2 ? <em key={part}>{part}</em> : part))}
    </strong>
  );
}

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
  const [open, setOpen] = useState(null); // number of the picture on the full screen

  // all pictures of the page, in the order they are shown
  const pictures = sections.flatMap((section) => section.items).filter((item) => FILES[item.file]);
  const count = pictures.length;
  const picture = open === null ? null : pictures[open];
  const isOpen = open !== null;

  // after the last picture comes the first one again
  const move = (step) => setOpen((now) => (now + step + count) % count);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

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
      </header>

      <div className="sq-sections">
        {sections.map((section) => (
          <section className="sq-panel sq-library" key={section.heading || title}>
            {section.heading && <h2 className="aw-heading">{section.heading}</h2>}
            <div
              className={`aw-grid ${section.wide ? "aw-grid-wide" : ""}`}
              style={{ "--aw-shape": section.shape || 1 }}
            >
              {section.items
                .filter((item) => FILES[item.file])
                .map((item) => (
                  <button
                    key={`${item.file}-${item.x}-${item.y}`}
                    type="button"
                    className="aw-card"
                    onClick={() => setOpen(pictures.indexOf(item))}
                  >
                    <BoardPicture item={item} />
                    <Label text={item.label} />
                  </button>
                ))}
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
          <div className="aw-full" role="dialog" aria-modal="true" aria-label={title}>
            <button
              type="button"
              className="aw-full-picture"
              onClick={() => setOpen(null)}
              aria-label="Close the picture"
            >
              <BoardPicture key={open} item={picture} full />
            </button>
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