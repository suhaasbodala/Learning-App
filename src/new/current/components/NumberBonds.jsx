import React, { useState } from "react";

import BondsUpToFiveTen from "./BondsUpToFiveTen";
import BondsUpToTwenty from "./BondsUpToTwenty";
import Doubles from "./Doubles";
import NumberBondsCrossword from "./NumberBondsCrossword";
import SimpleNumberBonds from "./SimpleNumberBonds";

import "./NumberBonds.css";

function NumberBonds({ onBack }) {
  const [openBondsFiveTen, setOpenBondsFiveTen] = useState(false);
  const [openBondsTwenty, setOpenBondsTwenty] = useState(false);
  const [openDoubles, setOpenDoubles] = useState(false);
  const [openCrossword, setOpenCrossword] = useState(false);
  const [openSimpleBonds, setOpenSimpleBonds] = useState(false);

  // Open Simple Number Bonds (x + y = ____)
  if (openSimpleBonds) {
    return <SimpleNumberBonds onBack={() => setOpenSimpleBonds(false)} />;
  }

  // Open Bonds up to 5 & 10
  if (openBondsFiveTen) {
    return (
      <BondsUpToFiveTen
        onBack={() => setOpenBondsFiveTen(false)}
      />
    );
  }

  // Open Bonds up to 20
  if (openBondsTwenty) {
    return (
      <BondsUpToTwenty
        onBack={() => setOpenBondsTwenty(false)}
      />
    );
  }

  // Open Doubles
  if (openDoubles) {
    return (
      <Doubles
        onBack={() => setOpenDoubles(false)}
      />
    );
  }

  // Open Number Bonds Crossword
  if (openCrossword) {
    return (
      <NumberBondsCrossword
        onBack={() => setOpenCrossword(false)}
      />
    );
  }

  return (
    <div className="nb-page">
      <button
        className="nb-back-button"
        type="button"
        onClick={onBack}
      >
        ← BACK
      </button>

      <section className="nb-home-screen">
        <h1>Number Bonds</h1>

        <p className="nb-home-subtitle">
          Choose an activity
        </p>

        <div className="nb-activity-grid">

          {/* Bonds up to 5 & 10 */}
          <button
            className="nb-activity-card"
            type="button"
            onClick={() => setOpenBondsFiveTen(true)}
          >
            <div className="nb-activity-icon">🔢</div>

            <span className="nb-activity-title">
              Bonds up to 5 &amp; 10
            </span>
          </button>

          {/* Bonds up to 20 */}
          <button
            className="nb-activity-card"
            type="button"
            onClick={() => setOpenBondsTwenty(true)}
          >
            <div className="nb-activity-icon">🔟</div>

            <span className="nb-activity-title">
              Bonds up to 20
            </span>
          </button>

          {/* Doubles */}
          <button
            className="nb-activity-card"
            type="button"
            onClick={() => setOpenDoubles(true)}
          >
            <div className="nb-activity-icon">✌️</div>

            <span className="nb-activity-title">
              Doubles
            </span>
          </button>

          {/* Number Bonds Crossword */}
          <button
            className="nb-activity-card"
            type="button"
            onClick={() => setOpenCrossword(true)}
          >
            <div className="nb-activity-icon">🧩</div>

            <span className="nb-activity-title">
              Crossword
            </span>
          </button>

          {/* Simple Number Bonds: x + y = ____ */}
          <button
            className="nb-activity-card"
            type="button"
            onClick={() => setOpenSimpleBonds(true)}
          >
            <div className="nb-activity-icon">➕</div>

            <span className="nb-activity-title">
              Simple Number Bonds
            </span>
          </button>

        </div>
      </section>
    </div>
  );
}

export default NumberBonds;