
import React from "react";

function Doubles({ onBack }) {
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
        <h1>Doubles</h1>
      </div>
    </div>
  );
}

export default Doubles;
