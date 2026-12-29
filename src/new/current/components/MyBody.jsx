import React, { useState } from "react";
import MyBodyQuiz from "./MyBodyQuiz";
import "./MyBody.css";

/* =========================================================
   MY BODY  (EVS)

   Three quizzes about the body parts – see MyBodyQuiz.jsx.
   The names of the parts are in myBodyData.js.
========================================================= */

const LEVELS = [
  { id: 1, icon: "👀", name: "Level 1", about: "Name the picture" },
  { id: 2, icon: "👉", name: "Level 2", about: "Follow the arrow" },
  { id: 3, icon: "👆", name: "Level 3", about: "Touch the body part" },
];

export default function MyBody({ onBack }) {
  const [level, setLevel] = useState(null);

  if (level) {
    return <MyBodyQuiz key={level.id} level={level} onBack={() => setLevel(null)} />;
  }

  return (
    <div className="new-page mb-page">
      <button className="top-back-button" onClick={onBack} type="button">
        ← BACK
      </button>

      <h1>My Body</h1>

      <div className="game-tabs">
        {LEVELS.map((item) => (
          <button key={item.id} className="game-card" onClick={() => setLevel(item)} type="button">
            <div className="game-icon">{item.icon}</div>
            <span>{item.name}</span>
            <small className="mb-about">{item.about}</small>
          </button>
        ))}
      </div>
    </div>
  );
}