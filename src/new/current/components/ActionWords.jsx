import React, { useState } from "react";
import ACTION_WORDS from "./actionWordsData";
import SPEECH_PICTURES from "./speechPictures";
import PictureBoard, { BoardPicture } from "./PictureBoard";
import "./SpeechTherapy.css";
import "./Sequencing.css";
import "./ActionWords.css";

/* =========================================================
   ACTION WORDS  (Speech Therapy)

   Children – 40 pictures (actionWordsData.js)
   Father   – Father at Work   (speechPictures.js)
   Mother   – Mother at Work   (speechPictures.js)
   Playing  – children playing (speechPictures.js) and the
              matching pictures of the 40

   Picture files in src/assets/action-words:
     action-words.png      – the 40 children pictures
     big-1.jpg … big-5.jpg – its 5 rows, big and sharp, used
                             only on the full screen
     father.jpg, mother.jpg, playing-1.jpg, playing-2.jpg
========================================================= */

// top and height of every row in action-words.png
const SHARP_ROWS = [
  { file: "big-1", top: 5, height: 237 },
  { file: "big-2", top: 246, height: 215 },
  { file: "big-3", top: 465, height: 196 },
  { file: "big-4", top: 665, height: 172 },
  { file: "big-5", top: 842, height: 173 },
];

const CHILDREN = ACTION_WORDS.map(({ word, ...place }) => ({
  ...place,
  label: word,
  file: "action-words",
  sheetWidth: 1536,
  sheetHeight: 1024,
  sharp: SHARP_ROWS.find((row) => row.top === place.y),
}));

// pictures of the 40 that also show playing
const ALSO_PLAYING = [
  { ...CHILDREN[2], label: "Playing with blocks" },
  { ...CHILDREN[29], label: "Playing with a football" },
  { ...CHILDREN[30], label: "Riding a bicycle" },
];

const [PLAYING] = SPEECH_PICTURES.playing.sections;

const GROUPS = [
  { id: "children", name: "Children", title: "Action Words", sections: [{ items: CHILDREN }] },
  { id: "father", name: "Father", ...SPEECH_PICTURES.father },
  { id: "mother", name: "Mother", ...SPEECH_PICTURES.mother },
  {
    id: "playing",
    name: "Playing",
    title: "Playing",
    sections: [{ ...PLAYING, items: [...PLAYING.items, ...ALSO_PLAYING] }],
  },
];

export default function ActionWords({ onBack }) {
  const [groupId, setGroupId] = useState(null);
  const group = GROUPS.find((item) => item.id === groupId);

  if (group) {
    return (
      <PictureBoard
        title={group.title}
        sections={group.sections}
        onBack={() => setGroupId(null)}
      />
    );
  }

  return (
    <div className="new-page st-page sq-page aw-page">
      <button className="top-back-button" onClick={onBack} type="button">
        ← BACK
      </button>

      <header className="sq-header">
        <h1>Action Words</h1>
      </header>

      <section className="sq-panel aw-groups">
        {GROUPS.map((item) => (
          <button
            key={item.id}
            type="button"
            className="aw-card"
            onClick={() => setGroupId(item.id)}
          >
            <BoardPicture item={item.sections[0].items[0]} />
            <strong>{item.name}</strong>
            <small>{item.sections[0].items.length} pictures</small>
          </button>
        ))}
      </section>
    </div>
  );
}