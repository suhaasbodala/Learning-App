import React, { useState } from "react";
import Grade2Practice from "./Grade2Practice";
import CustomizedMixedLevel from "./CustomizedMixedLevel";
import { GRADE2_BANK } from "./mixedBanks";
import "./Grade2Academics.css";

function Grade2Academics({ onBack }) {
  const [selectedActivity, setSelectedActivity] = useState(null);

  // Mixed Level: pick levels from Week, Month and Year together,
  // with Start Practice, Take Quiz and Print Questions.
  if (selectedActivity === "mixed") {
    return (
      <CustomizedMixedLevel
        bank={GRADE2_BANK}
        onBack={() => setSelectedActivity(null)}
      />
    );
  }

  // Week, Month, Year, Date, Leap Year and Age all use the Date-style practice screen:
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

        <button
          className="grade2-activity-button"
          type="button"
          onClick={() => setSelectedActivity("date")}
        >
          <span className="grade2-activity-icon">🗒️</span>
          <span>Date</span>
        </button>

        <button
          className="grade2-activity-button"
          type="button"
          onClick={() => setSelectedActivity("leap")}
        >
          <span className="grade2-activity-icon">🐸</span>
          <span>Leap Year</span>
        </button>

        <button
          className="grade2-activity-button"
          type="button"
          onClick={() => setSelectedActivity("age")}
        >
          <span className="grade2-activity-icon">🎂</span>
          <span>Age</span>
        </button>

        <button
          className="grade2-activity-button"
          type="button"
          onClick={() => setSelectedActivity("mixed")}
        >
          <span className="grade2-activity-icon">🔀</span>
          <span>Mixed Level</span>
        </button>
      </div>
    </div>
  );
}

export default Grade2Academics;