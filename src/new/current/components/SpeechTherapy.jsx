import React, { useState } from "react";
import PictureDescription from "./PictureDescription";
import YesNo from "./YesNo";
import Sequencing from "./Sequencing";
import ActionWords from "./ActionWords";
import PictureBoard from "./PictureBoard";
import GenderActivity from "./GenderActivity";
import OppositesMatch from "./OppositesMatch";
import ComplexPictures from "./ComplexPictures";
import ComparisonActivity from "./ComparisonActivity";
import SPEECH_PICTURES from "./speechPictures";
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

// a page that only shows pictures with words
const pictures = (name) =>
  function PicturePage({ onBack }) {
    return <PictureBoard {...SPEECH_PICTURES[name]} onBack={onBack} />;
  };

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
  {
    id: "actionWords",
    title: "Action Words",
    icon: "🏃",
    Component: ActionWords,
  },
  {
    id: "complex",
    title: "Complex Pictures",
    icon: "🏞️",
    Component: ComplexPictures,
  },
  {
    id: "which",
    title: "Which",
    icon: "🐶",
    Component: pictures("which"),
  },
  {
    id: "what",
    title: "What",
    icon: "🍕",
    Component: pictures("what"),
  },
  {
    id: "who",
    title: "Who",
    icon: "👮",
    Component: pictures("who"),
  },
  {
    id: "where",
    title: "Where",
    icon: "📍",
    Component: pictures("where"),
  },
  {
    id: "why",
    title: "Why",
    icon: "🤔",
    Component: pictures("why"),
  },
  {
    id: "how",
    title: "How",
    icon: "🔢",
    Component: pictures("how"),
  },
  {
    id: "body",
    title: "Body Parts",
    icon: "👂",
    Component: pictures("body"),
  },
  {
    id: "gender",
    title: "Gender",
    icon: "👫",
    Component: GenderActivity,
  },
  {
    id: "opposites",
    title: "Opposites",
    icon: "↔️",
    Component: OppositesMatch,
  },
  {
    id: "prepositions",
    title: "Prepositions",
    icon: "📦",
    Component: pictures("prepositions"),
  },
  {
    id: "plural",
    title: "Singular & Plural",
    icon: "🎈",
    Component: pictures("plural"),
  },
  {
    id: "compare",
    title: "Comparison",
    icon: "⚖️",
    Component: ComparisonActivity,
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