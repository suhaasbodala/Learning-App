import React, { useCallback, useEffect, useRef } from "react";

/* =========================================================
   Small parts shared by the Speech Therapy activities
   (GenderActivity.jsx and OppositesMatch.jsx)
========================================================= */

export const shuffle = (list) => {
  const mixed = [...list];
  for (let i = mixed.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
  }
  return mixed;
};

// is the point inside this element?
export const isInside = (element, x, y) => {
  if (!element) return false;
  const box = element.getBoundingClientRect();
  return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
};

// play(["very-good", "claps"]) plays the sounds one after the other
export function useSounds() {
  const audio = useRef(null);

  const stop = useCallback(() => {
    if (!audio.current) return;
    audio.current.onended = null;
    audio.current.pause();
  }, []);

  const play = useCallback(
    (names) => {
      stop();
      const [name, ...rest] = names;
      try {
        const sound = new Audio(`/sounds/${name}.mp3`);
        sound.onended = () => rest.length && play(rest);
        audio.current = sound;
        sound.play().catch(() => {});
      } catch (error) {
        // the activity works without sound
      }
    },
    [stop]
  );

  useEffect(() => stop, [stop]);

  return { play, stop };
}

// one finger / mouse that can tap or drag
// onTap()          – pressed and released at the same place
// onMove(x, y)     – while dragging (null when it ends)
// onDrop(x, y)     – released after dragging
export function dragHandlers(drag, { onTap, onMove, onDrop }) {
  const end = () => {
    drag.current = null;
    onMove(null);
  };

  return {
    onPointerDown: (event) => {
      if (event.button || drag.current) return;
      drag.current = { x: event.clientX, y: event.clientY, moved: false };
      event.currentTarget.setPointerCapture(event.pointerId);
    },
    onPointerMove: (event) => {
      const start = drag.current;
      if (!start) return;
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (!start.moved && Math.hypot(dx, dy) < 8) return;
      start.moved = true;
      onMove({ x: event.clientX, y: event.clientY, dx, dy });
    },
    onPointerUp: (event) => {
      const start = drag.current;
      if (!start) return;
      const { clientX, clientY } = event;
      end();
      if (start.moved) onDrop(clientX, clientY);
      else onTap();
    },
    onPointerCancel: end,
    onKeyDown: (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onTap();
      }
    },
  };
}

export function ActivityResult({ right, total, onFix, onNext, nextLabel }) {
  const perfect = right === total;
  return (
    <section
      className={`sq-panel sq-result ${perfect ? "sq-result-right" : "sq-result-wrong"}`}
      aria-live="polite"
    >
      <span className="sq-result-icon" aria-hidden="true">
        {perfect ? "✓" : "↻"}
      </span>
      <div className="sq-result-text">
        <h2>{perfect ? "Excellent! All are correct" : "Some are not correct yet"}</h2>
        <p>
          {right} of {total} correct
        </p>
      </div>
      <div className="sq-actions">
        {!perfect && (
          <button type="button" className="sq-action sq-action-main" onClick={onFix}>
            Fix the wrong ones
          </button>
        )}
        <button
          type="button"
          className={`sq-action ${perfect ? "sq-action-main" : ""}`}
          onClick={onNext}
        >
          {nextLabel}
        </button>
      </div>
    </section>
  );
}

export function ActivityHeader({ title, onBack, onPictures, children }) {
  return (
    <>
      <button className="top-back-button" onClick={onBack} type="button">
        ← BACK
      </button>
      <header className="sq-header">
        <h1>{title}</h1>
        {children}
        <button type="button" className="sa-pictures" onClick={onPictures}>
          🖼️ See all pictures
        </button>
      </header>
    </>
  );
}