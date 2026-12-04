
import React, { useState } from "react";
import BondsUpToFiveTen from "./BondsUpToFiveTen";
import BondsUpToTwenty from "./BondsUpToTwenty";
import "./NumberBonds.css";

function NumberBonds({ onBack }) {
  const [openBondsFiveTen, setOpenBondsFiveTen] = useState(false);
  const [openBondsTwenty, setOpenBondsTwenty] = useState(false);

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

          {/* BONDS UP TO 5 & 10 */}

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

          {/* BONDS UP TO 20 */}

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

          {/* DOUBLES - IMPLEMENT SEPARATELY LATER */}

          <button
            className="nb-activity-card"
            type="button"
            disabled
          >
            <div className="nb-activity-icon">✌️</div>

            <span className="nb-activity-title">
              Doubles
            </span>
          </button>

          {/* CROSSWORD - IMPLEMENT SEPARATELY LATER */}

          <button
            className="nb-activity-card"
            type="button"
            disabled
          >
            <div className="nb-activity-icon">🧩</div>

            <span className="nb-activity-title">
              Crossword
            </span>
          </button>

        </div>
      </section>
    </div>
  );
}

export default NumberBonds;
