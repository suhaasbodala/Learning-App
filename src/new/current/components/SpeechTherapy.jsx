import React, { useState } from "react";
import PictureDescription from "./PictureDescription";
import YesNo from "./YesNo";
import Sequencing from "./Sequencing";
import "./SpeechTherapy.css";

/* =========================================================
   SPEECH THERAPY

   The Speech Therapy menu. Its activities are separate files
   in this components folder (e.g. PictureDescription.jsx).

   To add a new activity:
     1. create its file in components
     2. import it here and add it to ACTIVITIES below

   Props:
     onExit – called by ← BACK on the menu (back to the subjects)

   The page uses the app's shared classes (new-page, game-tabs,
   game-card ...) so it looks like the other subjects.
========================================================= */

const ACTIVITIES = [
  {
    id: "pictureDescription",
    title: "Picture Description",
    icon: "🖼️",
    Component: PictureDescription,
  },
  {
    id: "yesNo",
    title: "Yes / No",
    icon: "👍👎",
    Component: YesNo,
  },
  {
    id: "sequencing",
    title: "Sequencing",
    icon: "🧩",
    Component: Sequencing,
  },
];

export default function SpeechTherapy({ onExit }) {
  const [activityId, setActivityId] = useState(null);
  const activity = ACTIVITIES.find((item) => item.id === activityId);

  // one activity
  if (activity) {
    const Activity = activity.Component;
    return <Activity onBack={() => setActivityId(null)} />;
  }

  // menu
  return (
    <div className="new-page st-page">
      {onExit && (
        <button className="top-back-button" onClick={onExit} type="button">
          ← BACK
        </button>
      )}

      <h1>Speech Therapy</h1>

      <div className="game-tabs">
        {ACTIVITIES.map((item) => (
          <button
            key={item.id}
            className="game-card"
            onClick={() => setActivityId(item.id)}
            type="button"
          >
            <div className="game-icon">{item.icon}</div>
            <span>{item.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}