import React, { useEffect, useRef, useState } from "react";
import "./OnlineClassRoom.css";

/* =========================================================
   ONLINE CLASS – empty space for the teacher's video

   While the online class is on, the app is shown inside its own
   smaller window (an iframe) on the left, and the right side of
   the screen stays empty for the teacher's video.
   Because it is a window of its own, every page, pop-up and big
   picture of the app fits into it and never goes under the video.

   The line between them can be dragged (or moved with the arrow
   keys). The size is remembered on this device. Dragged to the
   right edge, the space is gone (the video has its own half of the
   screen, for example); the line can be pulled out again.
   Full screen is switched off inside, because it would cover the
   space of the video.
========================================================= */

const KEY = "online-class-space";
const USUAL = 27; // % of the screen
const SMALLEST = 12;
const BIGGEST = 45;

// dragged almost to the edge of the screen: no space at all
const inside = (value) => (value < SMALLEST / 2 ? 0 : Math.min(BIGGEST, Math.max(SMALLEST, value)));

const readSpace = () => {
  try {
    const saved = window.localStorage.getItem(KEY);
    return saved === null ? USUAL : inside(Number(saved) || 0);
  } catch (error) {
    return USUAL;
  }
};

const saveSpace = (value) => {
  try {
    window.localStorage.setItem(KEY, String(value));
  } catch (error) {
    // the size just won't be remembered
  }
};

// this page is the app inside the smaller window
export const isInsideRoom = () => window.self !== window.top;

// a phone is too small for two parts
export const hasRoom = () => Math.min(window.screen.width, window.screen.height) >= 600;

export default function OnlineClassRoom() {
  const [space, setSpace] = useState(readSpace);
  const [dragging, setDragging] = useState(false);
  const frame = useRef(null);

  // the page behind must not scroll or show its own mouse button
  useEffect(() => {
    document.documentElement.classList.add("ocr-open");
    return () => document.documentElement.classList.remove("ocr-open");
  }, []);

  const change = (value) => {
    const next = Math.round(inside(value) * 10) / 10;
    setSpace(next);
    return next;
  };

  const onKeyDown = (event) => {
    const step = { ArrowLeft: 2, ArrowRight: -2 }[event.key];
    if (!step) return;
    event.preventDefault();
    if (space === 0) saveSpace(change(step > 0 ? SMALLEST : 0));
    else saveSpace(change(space === SMALLEST && step < 0 ? 0 : space + step));
  };

  const stop = () => {
    if (!dragging) return;
    setDragging(false);
    saveSpace(space);
  };

  return (
    <div className={`ocr-room ${dragging ? "ocr-dragging" : ""}`}>
      <iframe
        ref={frame}
        className="ocr-app"
        title="Learning app"
        src="/"
        allow="fullscreen 'none'; microphone; camera; autoplay; screen-wake-lock"
        onLoad={() => frame.current && frame.current.contentWindow.focus()}
      />

      <div
        className="ocr-line"
        role="separator"
        aria-orientation="vertical"
        aria-label="Size of the space for the teacher's video"
        aria-valuenow={Math.round(space)}
        aria-valuemin={0}
        aria-valuemax={BIGGEST}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={(event) => {
          if (event.button) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          setDragging(true);
        }}
        onPointerMove={(event) => {
          if (dragging) change(((window.innerWidth - event.clientX) / window.innerWidth) * 100);
        }}
        onPointerUp={stop}
        onPointerCancel={stop}
      >
        <i aria-hidden="true">⇔</i>
      </div>

      {space > 0 && (
        <aside className="ocr-space" style={{ width: `${space}%` }}>
          <p>
            <b>Teacher&apos;s video</b>
            Keep the video here. Drag the line to make this space bigger or smaller.
          </p>
        </aside>
      )}
    </div>
  );
}