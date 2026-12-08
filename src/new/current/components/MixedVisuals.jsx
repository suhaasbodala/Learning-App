import React from "react";
import * as ClockLevel1File from "./ClockLevel1";
import * as MoreLessFile from "./MoreLess";
import * as VisualLengthLevel2File from "./VisualLengthLevel2";
import { MONEY_IMAGES } from "./mathsMixedQuestions";
import "./MixedVisuals.css";

/* =========================================
   PICTURES FOR MIXED LEVEL QUESTIONS
   QuestionVisual – the picture above the options
   PictureChoice  – a picture used as an answer option
========================================= */

/* -----------------------------------------
   These pictures come from other activity files.
   If one of those files is an old copy (without the
   export), we show a short message instead of crashing.
----------------------------------------- */

function needs(file, name, fileName) {
  const Component = file[name];

  if (typeof Component === "function") return Component;

  const Missing = () => {
    console.warn(
      `MixedVisuals: "${name}" is not exported from ${fileName}. Replace ${fileName} with the updated file.`
    );
    return <span className="mv-missing">(picture not available)</span>;
  };
  return Missing;
}

const AnalogClock = needs(ClockLevel1File, "AnalogClock", "ClockLevel1.jsx");
const FruitDefs = needs(MoreLessFile, "FruitDefs", "MoreLess.jsx");
const WickerBasket = needs(MoreLessFile, "WickerBasket", "MoreLess.jsx");
const MeasurementVisual = needs(
  VisualLengthLevel2File,
  "MeasurementVisual",
  "VisualLengthLevel2.jsx"
);

export function QuestionVisual({ visual }) {
  if (!visual) return null;

  // Two numbers with an empty box for <, > or =
  if (visual.type === "compare") {
    return (
      <div className="mv-compare">
        <span className="mv-number">{visual.left}</span>
        <span className="mv-sign-box">?</span>
        <span className="mv-number">{visual.right}</span>
      </div>
    );
  }

  if (visual.type === "clock") {
    return (
      <div className="mv-clock">
        <AnalogClock hour={visual.hour} minute={visual.minute} />
      </div>
    );
  }

  // Notes and coins to count
  if (visual.type === "money") {
    return (
      <div className="mv-money">
        {visual.items.map((item, index) => (
          <img
            key={index}
            className={item.kind === "note" ? "mv-note" : "mv-coin"}
            src={MONEY_IMAGES[`${item.kind}-${item.value}`]}
            alt={`₹${item.value} ${item.kind}`}
          />
        ))}
      </div>
    );
  }

  // Shop item with its price
  if (visual.type === "item") {
    return (
      <div className="mv-item">
        <img className="mv-item-picture" src={visual.src} alt="Item to buy" />
        <div className="mv-item-price">
          <span>Price</span>
          <strong>₹{visual.price}</strong>
          <img src={MONEY_IMAGES[`note-${visual.note}`]} alt={`₹${visual.note} note`} />
        </div>
      </div>
    );
  }

  // Two fruit baskets, A and B
  if (visual.type === "baskets") {
    return (
      <div className="mv-baskets">
        <FruitDefs />
        {[
          ["A", visual.countA],
          ["B", visual.countB],
        ].map(([label, count]) => (
          <div className="mv-basket" key={label}>
            <span className="mv-basket-tag">Basket {label}</span>
            <WickerBasket
              count={count}
              Fruit={visual.object.Fruit}
              pile={visual.object.pile}
            />
          </div>
        ))}
      </div>
    );
  }

  // Object measured with paperclips
  if (visual.type === "measure") {
    return (
      <div className="mv-measure">
        <MeasurementVisual question={visual.question} />
      </div>
    );
  }

  // A row of pictures for "1st from the left" questions
  if (visual.type === "sequence") {
    return (
      <div className="mv-sequence">
        <span className="mv-side">⬅ LEFT</span>
        <div className="mv-sequence-row">
          {visual.images.map((src, index) => (
            <img key={index} src={src} alt={`Picture ${index + 1}`} />
          ))}
        </div>
        <span className="mv-side">RIGHT ➡</span>
      </div>
    );
  }

  return null;
}

// A picture shown inside an answer option (or an item to arrange)
//   scale   – Visual Length pictures (0.55 … 1.30)
//   stretch – scale only the length (long / short questions)
//   size    – picture sizes 1 (smallest) … 4 (biggest)
export function PictureChoice({ image }) {
  if (!image) return null;

  let style;

  if (image.size) {
    style = { height: `${34 + image.size * 16}%` };
  } else if (image.scale) {
    // 75% box so the biggest (1.3x) picture still fits
    style = {
      transform: image.stretch ? `scaleX(${image.scale})` : `scale(${image.scale})`,
    };
  }

  return (
    <span className={`mv-choice ${image.scale ? "mv-choice-scaled" : ""}`}>
      <img src={image.src} alt="" style={style} />
    </span>
  );
}