import React, { useState } from "react";
import Grade2Practice from "./Grade2Practice";
import "./Grade2Academics.css";

function Grade2Academics({ onBack }) {
  const [selectedActivity, setSelectedActivity] = useState(null);

  // Week, Month and Year all use the Date-style practice screen:
  // Start Practice, Print Questions and Take Quiz.
  if (selectedActivity) {
    return (
      <Grade2Practice
        topic={selectedActivity}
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