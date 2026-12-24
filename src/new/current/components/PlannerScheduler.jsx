import React, { useEffect, useMemo, useState } from "react";
import { PERIODS, periodOf, shownHour, toHour24 } from "./PlannerAlarm";
import {
  CATEGORY,
  DAY_NAMES,
  EVENTS_CHANGED,
  MONTH_NAMES,
  addDays,
  dateKey,
  eventsOn,
  findEvent,
  fromKey,
  loadEvents,
  saveEvents,
  startOf,
  timeText,
  two,
} from "./schedulerStore";
import "./PlannerScheduler.css";

/* =====================================================
   PLANNER → SCHEDULER (simple)
   A calendar, and an "Add event" button beside it.
   Add event: type the event name (the logo is picked by itself)
   and choose the time. Reminders pop up anywhere in the app
   10 minutes before, 5 minutes before and at the start
   (SchedulerCenter.jsx).
===================================================== */

const WEEK_LETTERS = ["S", "M", "T", "W", "T", "F", "S"];

const longDate = (key) => {
  const date = fromKey(key);
  return `${DAY_NAMES[date.getDay()]}, ${date.getDate()} ${MONTH_NAMES[date.getMonth()]}`;
};

function useToday() {
  const [today, setToday] = useState(() => dateKey(new Date()));
  useEffect(() => {
    const timer = setInterval(() => setToday(dateKey(new Date())), 30000);
    return () => clearInterval(timer);
  }, []);
  return today;
}

/* ---------- the calendar ---------- */

function Calendar({ month, setMonth, selected, onSelect, today, events }) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const startKey = addDays(dateKey(first), -first.getDay());
  const cells = Array.from({ length: 42 }, (_, i) => addDays(startKey, i));
  const rows = cells[35].slice(0, 7) === dateKey(first).slice(0, 7) ? cells : cells.slice(0, 35);

  const moveMonth = (step) => setMonth(new Date(month.getFullYear(), month.getMonth() + step, 1));

  return (
    <section className="sx-calendar" aria-label="Calendar">
      <div className="sx-calendar-head">
        <button type="button" className="sx-arrow" onClick={() => moveMonth(-1)} aria-label="Previous month">
          ‹
        </button>
        <h2>
          {MONTH_NAMES[month.getMonth()]} {month.getFullYear()}
        </h2>
        <button type="button" className="sx-arrow" onClick={() => moveMonth(1)} aria-label="Next month">
          ›
        </button>
      </div>

      <div className="sx-weekdays">
        {WEEK_LETTERS.map((letter, index) => (
          <span key={index}>{letter}</span>
        ))}
      </div>

      <div className="sx-days">
        {rows.map((key) => {
          const outside = key.slice(0, 7) !== dateKey(first).slice(0, 7);
          const dayEvents = eventsOn(events, key);
          const classes = ["sx-day"];
          if (outside) classes.push("sx-day-outside");
          if (key === today) classes.push("sx-day-today");
          if (key === selected) classes.push("sx-day-selected");
          return (
            <button
              key={key}
              type="button"
              className={classes.join(" ")}
              onClick={() => onSelect(key)}
              aria-label={`${longDate(key)}${dayEvents.length ? `, ${dayEvents.length} events` : ""}`}
            >
              <span className="sx-day-number">{fromKey(key).getDate()}</span>
              <span className="sx-day-icons">
                {dayEvents.slice(0, 3).map((event) => (
                  <span key={event.id}>{event.icon}</span>
                ))}
              </span>
            </button>
          );
        })}
      </div>

      {(selected !== today || month.getMonth() !== fromKey(today).getMonth()) && (
        <button
          type="button"
          className="sx-today"
          onClick={() => {
            onSelect(today);
            setMonth(fromKey(today));
          }}
        >
          Go to today
        </button>
      )}
    </section>
  );
}

/* ---------- add event: name and time ---------- */

function AddEvent({ date, today, onClose, onSave }) {
  const now = new Date();
  const nextHalf = Math.min(23 * 60 + 30, Math.ceil((now.getHours() * 60 + now.getMinutes() + 1) / 30) * 30);
  const startMinutes = date === today ? nextHalf : 9 * 60;

  const [name, setName] = useState("");
  const [hour, setHour] = useState(shownHour(Math.floor(startMinutes / 60)));
  const [minute, setMinute] = useState(startMinutes % 60);
  const [periodId, setPeriodId] = useState(periodOf(Math.floor(startMinutes / 60)));
  const [problem, setProblem] = useState("");

  const match = findEvent(name);
  const icon = match ? match.icon : "⭐";
  const category = match ? match.category : "other";

  const allowed = PERIODS.filter((item) => item.hours.includes(hour));
  const safePeriod = allowed.some((item) => item.id === periodId) ? periodId : allowed[0].id;

  const save = () => {
    const title = name.trim();
    if (!title) {
      setProblem("Please type the event name.");
      return;
    }
    const hour24 = toHour24(safePeriod, hour);
    if (date < today || (date === today && hour24 * 60 + minute <= now.getHours() * 60 + now.getMinutes())) {
      setProblem("This time has already gone. Please choose a later time.");
      return;
    }
    onSave({
      id: Date.now(),
      title: title.slice(0, 50),
      icon,
      category,
      colour: CATEGORY[category].colour,
      date,
      hour24,
      minute,
      duration: 30,
      repeat: "once",
      done: {},
    });
  };

  return (
    <div className="sx-backdrop" role="dialog" aria-label="Add event" onClick={onClose}>
      <form
        className="sx-dialog"
        onClick={(event) => event.stopPropagation()}
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <div className="sx-dialog-head">
          <h2>Add event</h2>
          <button type="button" className="sx-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <p className="sx-dialog-date">📅 {longDate(date)}</p>

        <label className="sx-field-label" htmlFor="sx-event-name">
          Event name
        </label>
        <div className="sx-name-row">
          <span className="sx-name-logo" aria-hidden="true">
            {icon}
          </span>
          <input
            id="sx-event-name"
            className="sx-name-input"
            value={name}
            maxLength={50}
            placeholder="e.g. Swimming class"
            autoFocus
            autoComplete="off"
            onChange={(event) => {
              setName(event.target.value);
              setProblem("");
            }}
          />
        </div>

        <span className="sx-field-label">Time</span>
        <div className="sx-time-row">
          <select
            className="sx-select"
            value={hour}
            aria-label="Hour"
            onChange={(event) => {
              setHour(Number(event.target.value));
              setProblem("");
            }}
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
          <span className="sx-colon">:</span>
          <select
            className="sx-select"
            value={minute}
            aria-label="Minute"
            onChange={(event) => {
              setMinute(Number(event.target.value));
              setProblem("");
            }}
          >
            {Array.from({ length: 12 }, (_, i) => i * 5).map((value) => (
              <option key={value} value={value}>
                {two(value)}
              </option>
            ))}
          </select>
        </div>
        <div className="sx-periods">
          {allowed.map((item) => (
            <button
              key={item.id}
              type="button"
              className={safePeriod === item.id ? "sx-period sx-period-on" : "sx-period"}
              style={safePeriod === item.id ? { background: item.colour, borderColor: item.colour } : undefined}
              onClick={() => {
                setPeriodId(item.id);
                setProblem("");
              }}
            >
              {item.icon} {item.name}
            </button>
          ))}
        </div>

        <p className="sx-remind-note">🔔 Reminders: 10 min before, 5 min before and at the start</p>

        {problem && <p className="sx-problem">{problem}</p>}

        <div className="sx-dialog-buttons">
          <button type="button" className="sx-cancel" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="sx-save">
            Add event
          </button>
        </div>
      </form>
    </div>
  );
}

/* ---------- the page ---------- */

export default function PlannerScheduler({ onBack }) {
  const today = useToday();
  const [events, setEvents] = useState(loadEvents);
  const [selected, setSelected] = useState(today);
  const [month, setMonth] = useState(() => fromKey(today));
  const [adding, setAdding] = useState(false);
  const [askDelete, setAskDelete] = useState(null);

  // keep in step when a reminder marks something, or another tab changes events
  useEffect(() => {
    const reload = () => setEvents(loadEvents());
    window.addEventListener(EVENTS_CHANGED, reload);
    window.addEventListener("storage", reload);
    return () => {
      window.removeEventListener(EVENTS_CHANGED, reload);
      window.removeEventListener("storage", reload);
    };
  }, []);

  const store = (list) => {
    setEvents(list);
    saveEvents(list);
  };

  const dayEvents = useMemo(
    () => eventsOn(events, selected).sort((a, b) => startOf(a) - startOf(b)),
    [events, selected]
  );

  const select = (key) => {
    setSelected(key);
    setAskDelete(null);
    const date = fromKey(key);
    if (date.getMonth() !== month.getMonth() || date.getFullYear() !== month.getFullYear()) setMonth(date);
  };

  const remove = (event) => {
    store(events.filter((item) => item.id !== event.id));
    setAskDelete(null);
  };

  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  return (
    <div className="new-page sx-page">
      <button type="button" className="top-back-button" onClick={onBack}>
        ← Back
      </button>

      <div className="sx-layout">
        <Calendar
          month={month}
          setMonth={setMonth}
          selected={selected}
          onSelect={select}
          today={today}
          events={events}
        />

        <section className="sx-panel" aria-label="Events">
          <button type="button" className="sx-add" onClick={() => setAdding(true)} disabled={selected < today}>
            <span className="sx-add-plus">+</span> Add event
          </button>

          <h3 className="sx-panel-date">{selected === today ? "Today" : longDate(selected)}</h3>
          {selected === today && <p className="sx-panel-sub">{longDate(selected)}</p>}

          <div className="sx-list">
            {dayEvents.length === 0 && (
              <p className="sx-empty">
                {selected < today ? "No events on this day." : "No events yet. Tap “Add event”."}
              </p>
            )}
            {dayEvents.map((event) => {
              const gone = selected < today || (selected === today && startOf(event) < nowMinutes);
              return (
                <div
                  key={event.id}
                  className={gone ? "sx-item sx-item-gone" : "sx-item"}
                  style={{ "--sx-item": event.colour }}
                >
                  <span className="sx-item-logo">{event.icon}</span>
                  <span className="sx-item-text">
                    <span className="sx-item-title">{event.title}</span>
                    <span className="sx-item-time">{timeText(event)}</span>
                  </span>
                  {askDelete === event.id ? (
                    <span className="sx-item-ask">
                      <button type="button" className="sx-item-yes" onClick={() => remove(event)}>
                        Delete
                      </button>
                      <button type="button" className="sx-item-no" onClick={() => setAskDelete(null)}>
                        Keep
                      </button>
                    </span>
                  ) : (
                    <button
                      type="button"
                      className="sx-item-delete"
                      onClick={() => setAskDelete(event.id)}
                      aria-label={`Delete ${event.title}`}
                    >
                      🗑️
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {adding && (
        <AddEvent
          date={selected}
          today={today}
          onClose={() => setAdding(false)}
          onSave={(event) => {
            store([...events, event]);
            setAdding(false);
          }}
        />
      )}
    </div>
  );
}