import React, { useState } from "react";
import "./Planner.css";
import PlannerAlarm from "./PlannerAlarm";
import PlannerScreen from "./PlannerScreen";
import PlannerScheduler from "./PlannerScheduler";

/* =====================================================
   PLANNER
   To add a new button, add one line to PLANNER_ITEMS below.
   Each item can later open its own component (see "page").
===================================================== */

const PLANNER_ITEMS = [
  { id: "alarm", icon: "⏰", title: "Alarm", page: PlannerAlarm },
  { id: "screen", icon: "📱", title: "Screen", page: PlannerScreen },
  { id: "scheduler", icon: "📅", title: "Scheduler", page: PlannerScheduler },
  // { id: "example", icon: "✨", title: "Example", page: ExampleComponent },
];

function ComingSoon({ item, onBack }) {
  return (
    <div className="new-page">
      <button className="top-back-button" onClick={onBack} type="button">
        ← BACK
      </button>

      <h1>{item.title}</h1>

      <p className="number-sense-subtitle">Coming soon!</p>

      <div className="planner-coming-soon">
        <div className="planner-coming-icon">{item.icon}</div>
        <p>We are building this. It will be ready soon.</p>
      </div>
    </div>
  );
}

export default function Planner({ onBack }) {
  const [openId, setOpenId] = useState(null);
  const item = PLANNER_ITEMS.find((entry) => entry.id === openId);

  if (item) {
    const Page = item.page;
    return Page ? (
      <Page onBack={() => setOpenId(null)} />
    ) : (
      <ComingSoon item={item} onBack={() => setOpenId(null)} />
    );
  }

  return (
    <div className="new-page">
      <button className="top-back-button" onClick={onBack} type="button">
        ← BACK
      </button>

      <h1>Planner</h1>

      <p className="number-sense-subtitle">Choose one</p>

      <div className="game-tabs">
        {PLANNER_ITEMS.map((entry) => (
          <button
            key={entry.id}
            className="game-card"
            onClick={() => setOpenId(entry.id)}
            type="button"
          >
            <div className="game-icon">{entry.icon}</div>
            <span>{entry.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}