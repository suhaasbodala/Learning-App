
import React from "react";

function NumberBondsCrossword({ onBack }) {
  return (
    <div className="nb-page">
      <button
        className="nb-back-button"
        onClick={onBack}
        type="button"
      >
        ← BACK
      </button>

      <div className="nb-home-screen">
        <h1>Number Bonds Crossword</h1>
      </div>
    </div>
  );
}

export default NumberBondsCrossword;
