
import React, { useState } from "react";
import Grade2Week from "./Grade2Week";
import Grade2Month from "./Grade2Month";
import Grade2Year from "./Grade2Year";
import "./Grade2Academics.css";

function Grade2Academics({ onBack }) {
  const [selectedActivity, setSelectedActivity] = useState(null);

  if (selectedActivity === "week") {
    return (
      <Grade2Week
        onBack={() => setSelectedActivity(null)}
      />
    );
  }

  if (selectedActivity === "month") {
    return (
      <Grade2Month
        onBack={() => setSelectedActivity(null)}
      />
    );
  }

  if (selectedActivity === "year") {
    return (
      <Grade2Year
        onBack={() => setSelectedActivity(null)}
      />
    );
  }

  return (
    <div className="grade2-academics-page">
      <button
        className="grade2-back-button"
        type="button"
        onClick={onBack}
      >
        ← BACK
      </button>

      <h1>Grade 2 - Academics</h1>

      <p className="grade2-academics-subtitle">
        Choose an activity
      </p>

      <div className="grade2-activities-container">
        <button
          className="grade2-activity-button"
          type="button"
          onClick={() => setSelectedActivity("week")}
        >
          <span className="grade2-activity-icon">📆</span>
          <span>Week</span>
        </button>

        <button
          className="grade2-activity-button"
          type="button"
          onClick={() => setSelectedActivity("month")}
        >
          <span className="grade2-activity-icon">🗓️</span>
          <span>Month</span>
        </button>

        <button
          className="grade2-activity-button"
          type="button"
          onClick={() => setSelectedActivity("year")}
        >
          <span className="grade2-activity-icon">📅</span>
          <span>Year</span>
        </button>
      </div>
    </div>
  );
}

export default Grade2Academics;
