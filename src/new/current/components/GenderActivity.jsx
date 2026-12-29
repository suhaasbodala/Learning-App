import React, { useRef, useState } from "react";
import PictureBoard, { BoardPicture } from "./PictureBoard";
import SPEECH_PICTURES from "./speechPictures";
import {
  ActivityHeader,
  ActivityResult,
  dragHandlers,
  isInside,
  shuffle,
  useSounds,
} from "./speechActivity";
import "./SpeechTherapy.css";
import "./Sequencing.css";
import "./ActionWords.css";
import "./SpeechActivities.css";

/* =========================================================
   GENDER  (Speech Therapy) – drag and drop

   Drag every picture into the Boy or the Girl block
   (or tap the picture, then tap the block).
   The sound is played only when all pictures are placed.
========================================================= */

const IN_ONE_ROUND = 8;

const itemsOf = (name) => SPEECH_PICTURES[name].sections.flatMap((section) => section.items);
const choose = (items, places) => places.map((place) => items[place]).filter(Boolean);

// the Gender pictures, and pictures of Father and Mother alone
const PEOPLE = [
  ...itemsOf("gender").map((item) => ({
    item,
    gender: item.label.includes("*Male*") ? "male" : "female",
  })),
  ...choose(itemsOf("father"), [0, 1, 3, 4, 5, 6]).map((item) => ({ item, gender: "male" })),
  ...choose(itemsOf("mother"), [0, 4, 5, 6]).map((item) => ({ item, gender: "female" })),
].map((person, id) => ({ ...person, id }));

// a tall picture shows its upper part (the face), so that it fills
// its place in the game
const inBlock = (item) => ({
  ...item,
  label: "Picture",
  height: Math.min(item.height, item.width / 1.15),
});

const BLOCKS = [
  { id: "male", name: "Boy / Abbayi / Babu", icon: "👦" },
  { id: "female", name: "Girl / Ammayi / Papa", icon: "👧" },
];

// the page with all pictures: the same words below them
// ("Boy – *Male*" -> "*Boy / Abbayi / Babu*", "Man – *Male*" -> "Man – *Boy …*")
const [BOY, GIRL] = BLOCKS.map((block) => `*${block.name}*`);
const ALL_PICTURES = {
  ...SPEECH_PICTURES.gender,
  sections: SPEECH_PICTURES.gender.sections.map((section) => ({
    ...section,
    heading: section.heading && section.heading.replace("Male or Female", "Boy or Girl"),
    items: section.items.map((item) => ({
      ...item,
      label: item.label
        .replace(/^(Boy|Girl) \u2013 /, "")
        .replace("*Male*", BOY)
        .replace("*Female*", GIRL),
    })),
  })),
};

// 3 to 5 boys / men, the others girls / women, different from the last round
const newRound = (before = []) => {
  const fresh = (gender) => {
    const all = shuffle(PEOPLE.filter((person) => person.gender === gender));
    const old = before.map((person) => person.id);
    return [
      ...all.filter((person) => !old.includes(person.id)),
      ...all.filter((person) => old.includes(person.id)),
    ];
  };
  const males = 3 + Math.floor(Math.random() * 3);
  return shuffle([
    ...fresh("male").slice(0, males),
    ...fresh("female").slice(0, IN_ONE_ROUND - males),
  ]);
};

function Person({ person, mark, active, locked, selected, onTap, onDrop }) {
  const drag = useRef(null);
  const [move, setMove] = useState(null);

  return (
    <button
      type="button"
      className={[
        "sa-person",
        move ? "sa-person-moving" : "",
        selected ? "sa-person-selected" : "",
        mark ? `sa-person-${mark}` : "",
      ].join(" ")}
      style={move ? { transform: `translate(${move.dx}px, ${move.dy}px)` } : undefined}
      data-gender={person.gender}
      disabled={locked}
      aria-pressed={selected}
      {...dragHandlers(drag, {
        onTap,
        onMove: (now) => {
          setMove(now);
          active(now);
        },
        onDrop,
      })}
    >
      <BoardPicture item={inBlock(person.item)} />
      {mark && <span className="sa-mark">{mark === "right" ? "✓" : "✕"}</span>}
    </button>
  );
}

export default function GenderActivity({ onBack }) {
  const [people, setPeople] = useState(() => newRound());
  const [placed, setPlaced] = useState({}); // person id -> "male" | "female"
  const [selected, setSelected] = useState(null);
  const [over, setOver] = useState(null); // the block under the finger
  const [checked, setChecked] = useState(false);
  const [showPictures, setShowPictures] = useState(false);
  const blocks = useRef({});
  const { play, stop } = useSounds();

  const waiting = people.filter((person) => !placed[person.id]);
  const right = people.filter((person) => placed[person.id] === person.gender).length;

  const blockAt = (x, y) => {
    const block = BLOCKS.find(({ id }) => isInside(blocks.current[id], x, y));
    return block ? block.id : null;
  };

  const place = (person, gender) => {
    if (checked) return;
    const next = { ...placed, [person.id]: gender };
    if (!gender) delete next[person.id];
    setPlaced(next);
    setSelected(null);

    // the sound comes only when every picture is in a block
    if (people.some((item) => !next[item.id])) return;
    setChecked(true);
    play(
      people.every((item) => next[item.id] === item.gender)
        ? ["very-good", "claps"]
        : ["try-again"]
    );
  };

  const tapBlock = (gender) => {
    const person = people.find((item) => item.id === selected);
    if (person) place(person, gender);
  };

  // the correct ones stay, the others come back
  const fix = () => {
    stop();
    setPlaced(
      Object.fromEntries(
        people
          .filter((person) => placed[person.id] === person.gender)
          .map((person) => [person.id, person.gender])
      )
    );
    setChecked(false);
  };

  const nextRound = () => {
    stop();
    setPeople(newRound(people));
    setPlaced({});
    setSelected(null);
    setChecked(false);
  };

  if (showPictures) {
    return <PictureBoard {...ALL_PICTURES} onBack={() => setShowPictures(false)} />;
  }

  const card = (person) => (
    <Person
      key={person.id}
      person={person}
      locked={checked}
      selected={selected === person.id}
      mark={checked ? (placed[person.id] === person.gender ? "right" : "wrong") : ""}
      active={(now) => setOver(now ? blockAt(now.x, now.y) : null)}
      onTap={() => {
        // a picture in a block goes back, a waiting one is selected
        if (placed[person.id]) place(person, null);
        else setSelected(selected === person.id ? null : person.id);
      }}
      onDrop={(x, y) => {
        const gender = blockAt(x, y);
        if (gender !== (placed[person.id] || null)) place(person, gender);
      }}
    />
  );

  return (
    <div className="new-page st-page sq-page sa-page">
      <ActivityHeader
        title="Boy or Girl?"
        onBack={onBack}
        onPictures={() => {
          stop();
          setShowPictures(true);
        }}
      />

      <div className="sa-gender">
        <div className="sa-blocks">
          {BLOCKS.map(({ id, name, icon }) => (
            <section
              key={id}
              ref={(element) => {
                blocks.current[id] = element;
              }}
              className={[
                "sa-block",
                `sa-block-${id}`,
                over === id ? "sa-block-over" : "",
                selected !== null ? "sa-block-ready" : "",
              ].join(" ")}
            >
              <button
                type="button"
                className="sa-block-name"
                onClick={() => tapBlock(id)}
                disabled={checked}
              >
                <span aria-hidden="true">{icon}</span> {name}
              </button>
              <div className="sa-people">
                {people.filter((person) => placed[person.id] === id).map(card)}
              </div>
            </section>
          ))}
        </div>

        {checked ? (
          <ActivityResult
            right={right}
            total={people.length}
            onFix={fix}
            onNext={nextRound}
            nextLabel="New pictures ›"
          />
        ) : (
          <section className="sq-panel sa-tray">
            <p className="sa-help">
              {selected === null
                ? "Drag each picture into the correct block"
                : "Now tap Boy or Girl"}
              <b>
                {people.length - waiting.length} / {people.length}
              </b>
            </p>
            <div className="sa-people sa-people-tray">{waiting.map(card)}</div>
          </section>
        )}
      </div>
    </div>
  );
}