
import React, { useState } from "react";
import NumberBonds from "./NumberBonds";
import Positioning from "./Positioning";
import MoreLess from "./MoreLess";
import "./MentalMath.css";

function MentalMath({ onBack }) {
  const [openNumberBonds, setOpenNumberBonds] = useState(false);
  const [openPositioning, setOpenPositioning] = useState(false);
  const [openMoreLess, setOpenMoreLess] = useState(false);

  // Open Number Bonds
  if (openNumberBonds) {
    return (
      <NumberBonds
        onBack={() => setOpenNumberBonds(false)}
      />
    );
  }

  // Open Positioning
  if (openPositioning) {
    return (
      <Positioning
        onBack={() => setOpenPositioning(false)}
      />
    );
  }

  // Open More or Less
  if (openMoreLess) {
    return (
      <MoreLess
        onBack={() => setOpenMoreLess(false)}
      />
    );
  }

  return (
    <div className="new-page mental-math-page">
      <button
        className="top-back-button"
        onClick={onBack}
        type="button"
      >
        ← BACK
      </button>

      <h1>Mental Math</h1>

      <p className="number-sense-subtitle">
        Choose an activity
      </p>

      <div className="game-tabs">
        <button
          className="game-card"
          type="button"
          onClick={() => setOpenNumberBonds(true)}
        >
          <div className="game-icon">🔢</div>
          <span>Number Bonds</span>
        </button>

        <button
          className="game-card"
          type="button"
          onClick={() => setOpenMoreLess(true)}
        >
          <div className="game-icon">🍎</div>
          <span>Less / More</span>
        </button>

        <button
          className="game-card"
          type="button"
          onClick={() => setOpenPositioning(true)}
        >
          <div className="game-icon">📍</div>
          <span>Positioning</span>
        </button>
      </div>
    </div>
  );
}

export default MentalMath;
