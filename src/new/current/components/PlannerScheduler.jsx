import React, { useEffect, useMemo, useRef, useState } from "react";
import { PERIOD, PERIODS, periodOf, shownHour, toHour24 } from "./PlannerAlarm";
import {
  CATEGORY,
  DAY_NAMES,
  EVENTS_CHANGED,
  MONTH_NAMES,
  addDays,
  dateKey,
  endOf,
  endText,
  eventsOn,
  findEvent,
  fromKey,
  loadEvents,
  minutesText,
  saveEvents,
  startOf,
  two,
} from "./schedulerStore";
import VoiceMessage, { Shape } from "./VoiceMessage";
import { deleteVoice, loadVoice, saveVoice } from "./voiceStore";
import SongButton from "./SongPicker";
import "./PlannerScheduler.css";

/* =====================================================
   PLANNER → SCHEDULER
   The chosen day's events are big (time, logo, name, voice);
   a small calendar beside them chooses the day.
   Add event: type the event name (the logo is picked by itself),
   choose the time and, if wanted, record a voice message and
   choose a song of the Bedtime Stories (event.sound).
   Reminders pop up anywhere in the app 10 minutes before,
   5 minutes before and at the start, and play the voice and the song
   (SchedulerCenter.jsx).
===================================================== */

const WEEK_LETTERS = ["S", "M", "T", "W", "T", "F", "S"];

const longDate = (key) => {
  const date = fromKey(key);
  return `${DAY_NAMES[date.getDay()]}, ${date.getDate()} ${MONTH_NAMES[date.getMonth()]}`;
};

// the time now, refreshed so "in 20 min" stays right
function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(timer);
  }, []);
  return now;
}

const waitText = (minutes) => {
  if (minutes < 60) return `in ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return `in ${hours} h${rest ? ` ${rest} min` : ""}`;
};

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
              <span className="sx-dots">
                {dayEvents.slice(0, 3).map((event) => (
                  <i key={event.id} style={{ background: event.colour }} />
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

/* ---------- hour, minute and part of the day ---------- */

const DAY = 24 * 60;

function TimePicker({ minutes, after, onChange, name }) {
  const hour24 = Math.floor(minutes / 60);
  const hour = shownHour(hour24);
  const minute = minutes % 60;
  const periodId = periodOf(hour24);
  const periodsOf = (value) => PERIODS.filter((item) => item.hours.includes(value));

  const set = (nextHour, nextMinute, nextPeriod) => {
    const allowed = periodsOf(nextHour).map((item) => ({
      id: item.id,
      total: toHour24(item.id, nextHour) * 60 + nextMinute,
    }));
    // The hour may not exist in this part of the day (7 is not in the Evening).
    // Start time: take the nearest one. End time: the first one after the start.
    const distance = (total) => {
      const ahead = (total - (after === undefined ? minutes : after) + DAY) % DAY;
      return after === undefined ? Math.min(ahead, DAY - ahead) : ahead || DAY;
    };
    const best =
      allowed.find((item) => item.id === nextPeriod) ||
      allowed.reduce((a, b) => (distance(b.total) < distance(a.total) ? b : a));
    onChange(best.total);
  };

  return (
    <>
      <div className="sx-time-row">
        <select
          className="sx-select"
          value={hour}
          aria-label={`${name} hour`}
          onChange={(event) => set(Number(event.target.value), minute, periodId)}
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
          aria-label={`${name} minute`}
          onChange={(event) => set(hour, Number(event.target.value), periodId)}
        >
          {Array.from({ length: 60 }, (_, i) => i).map((value) => (
            <option key={value} value={value}>
              {two(value)}
            </option>
          ))}
        </select>
      </div>
      <div className="sx-periods">
        {periodsOf(hour).map((item) => (
          <button
            key={item.id}
            type="button"
            className={periodId === item.id ? "sx-period sx-period-on" : "sx-period"}
            style={periodId === item.id ? { background: item.colour, borderColor: item.colour } : undefined}
            onClick={() => set(hour, minute, item.id)}
          >
            {item.icon} {item.name}
          </button>
        ))}
      </div>
    </>
  );
}

// minutes from start to end; 0 when the end is not after the start.
// An evening or night event may end after midnight (e.g. Sleep 9:00 – 6:00).
const lengthOf = (start, end) => {
  if (end > start) return end - start;
  return start >= 18 * 60 && end < 12 * 60 ? end + DAY - start : 0;
};

/* ---------- add event: name, start time and (optional) end time ---------- */

function AddEvent({ date, today, onClose, onSave }) {
  const now = new Date();
  const nextHalf = Math.min(23 * 60 + 30, Math.ceil((now.getHours() * 60 + now.getMinutes() + 1) / 30) * 30);
  const startMinutes = date === today ? nextHalf : 9 * 60;

  const [name, setName] = useState("");
  const [start, setStart] = useState(startMinutes); // minutes from 0:00
  const [hasEnd, setHasEnd] = useState(false);
  const [chosenEnd, setChosenEnd] = useState(null); // null = one hour after the start
  const [problem, setProblem] = useState("");
  const [voice, setVoice] = useState(null); // { blob, seconds }
  const [sound, setSound] = useState(null); // the song
  const [recording, setRecording] = useState(false);

  const match = findEvent(name);
  const icon = match ? match.icon : "⭐";
  const category = match ? match.category : "other";

  const end = chosenEnd === null ? (start + 60) % DAY : chosenEnd;

  const save = () => {
    const title = name.trim();
    if (!title) {
      setProblem("Please type the event name.");
      return;
    }
    if (date < today || (date === today && start <= now.getHours() * 60 + now.getMinutes())) {
      setProblem("This time has already gone. Please choose a later time.");
      return;
    }
    if (hasEnd && !lengthOf(start, end)) {
      setProblem("The end time must be after the start time.");
      return;
    }
    onSave(
      {
        id: Date.now(),
        title: title.slice(0, 50),
        icon,
        category,
        colour: CATEGORY[category].colour,
        date,
        hour24: Math.floor(start / 60),
        minute: start % 60,
        duration: hasEnd ? lengthOf(start, end) : 30,
        hasEnd,
        repeat: "once",
        done: {},
        ...(sound ? { sound } : {}),
      },
      voice
    );
  };

  return (
    <div className="sx-backdrop" role="dialog" aria-modal="true" aria-label="Add event">
      <form
        className="sx-dialog"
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
        <p className="sx-dialog-date">{longDate(date)}</p>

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

        <span className="sx-field-label">{hasEnd ? "Start time" : "Time"}</span>
        <TimePicker
          name="Start"
          minutes={start}
          onChange={(value) => {
            setStart(value);
            setProblem("");
          }}
        />

        <label className="sx-end-tick">
          <input
            type="checkbox"
            checked={hasEnd}
            onChange={(event) => {
              setHasEnd(event.target.checked);
              setProblem("");
            }}
          />
          Add end time
        </label>

        {hasEnd && (
          <div className="sx-end">
            <span className="sx-field-label">End time</span>
            <TimePicker
              name="End"
              minutes={end}
              after={start}
              onChange={(value) => {
                setChosenEnd(value);
                setProblem("");
              }}
            />
          </div>
        )}

        <span className="sx-field-label">
          Voice message <small>(optional, plays with the reminder)</small>
        </span>
        <VoiceMessage
          seconds={voice ? voice.seconds : null}
          getBlob={() => Promise.resolve(voice.blob)}
          onRecord={(blob, seconds) => setVoice({ blob, seconds })}
          onRemove={() => setVoice(null)}
          onBusy={setRecording}
        />

        <span className="sx-field-label">
          Song <small>(optional, plays with the reminder)</small>
        </span>
        <SongButton value={sound} onChange={setSound} noneText="No song" />

        <p className="sx-remind-note">Reminders come 10 minutes before, 5 minutes before and at the start.</p>

        {problem && <p className="sx-problem">{problem}</p>}

        <div className="sx-dialog-buttons">
          <button type="button" className="sx-cancel" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="sx-save" disabled={recording}>
            Add event
          </button>
        </div>
      </form>
    </div>
  );
}

/* ---------- one event of the day ---------- */

function EventRow({ event, state, note, past, onDelete, onVoice, onRemoveVoice, onSound }) {
  const [asking, setAsking] = useState(false);

  return (
    <li className={`sx-event sx-event-${state}`} style={{ "--sx-item": event.colour }}>
      <div className="sx-event-when">
        <strong>{minutesText(startOf(event))}</strong>
        <span>{PERIOD[periodOf(event.hour24)].name}</span>
        {event.hasEnd && <span className="sx-event-end">to {endText(event)}</span>}
      </div>

      <div className="sx-event-body">
        <div className="sx-event-top">
          <span className="sx-event-logo" aria-hidden="true">
            {event.icon}
          </span>
          <div className="sx-event-name">
            <h3>{event.title}</h3>
            {note && <span className="sx-event-note">{note}</span>}
          </div>
          <button
            type="button"
            className="sx-event-bin"
            onClick={() => setAsking(true)}
            title="Delete"
            aria-label={`Delete ${event.title}`}
          >
            <Shape name="bin" size={22} />
          </button>
        </div>

        {asking ? (
          <div className="sx-ask">
            <span>Delete this event?</span>
            <button type="button" className="sx-cancel" onClick={() => setAsking(false)}>
              Keep
            </button>
            <button type="button" className="sx-delete" onClick={onDelete}>
              Delete
            </button>
          </div>
        ) : (
          <VoiceMessage
            key={event.voice ? event.voice.savedAt : "none"}
            seconds={event.voice ? event.voice.seconds : null}
            getBlob={() => loadVoice(event.id)}
            onRecord={onVoice}
            onRemove={onRemoveVoice}
            canRecord={!past}
          />
        )}
        {!asking && (event.sound || !past) && (
          <div className="sx-song">
            <SongButton value={event.sound} onChange={onSound} noneText="No song" emptyText="Add a song" canChange={!past} />
          </div>
        )}
      </div>
    </li>
  );
}

/* ---------- the page ---------- */

export default function PlannerScheduler({ onBack }) {
  const now = useNow();
  const today = dateKey(now);
  const [events, setEvents] = useState(loadEvents);
  const [selected, setSelected] = useState(today);
  const [month, setMonth] = useState(() => fromKey(today));
  const [adding, setAdding] = useState(false);
  const [problem, setProblem] = useState("");
  const eventsRef = useRef(events);
  eventsRef.current = events;

  // keep in step when another tab changes events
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
    eventsRef.current = list;
    setEvents(list);
    saveEvents(list);
  };

  const change = (id, values) =>
    store(eventsRef.current.map((item) => (item.id === id ? { ...item, ...values } : item)));

  const dayEvents = useMemo(
    () => eventsOn(events, selected).sort((a, b) => startOf(a) - startOf(b)),
    [events, selected]
  );

  const select = (key) => {
    setSelected(key);
    const date = fromKey(key);
    if (date.getMonth() !== month.getMonth() || date.getFullYear() !== month.getFullYear()) setMonth(date);
  };

  const remove = (event) => {
    store(eventsRef.current.filter((item) => item.id !== event.id));
    if (event.voice) deleteVoice(event.id).catch(() => {});
  };

  const keepVoice = async (event, blob, seconds) => {
    setProblem("");
    try {
      await saveVoice(event.id, blob);
      return { seconds, savedAt: Date.now() };
    } catch (error) {
      setProblem("The voice message could not be saved. The device may be out of space.");
      return null;
    }
  };

  const add = async (event, voice) => {
    setAdding(false);
    const saved = voice ? await keepVoice(event, voice.blob, voice.seconds) : null;
    store([...eventsRef.current, saved ? { ...event, voice: saved } : event]);
  };

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const isToday = selected === today;
  const nextEvent = isToday ? dayEvents.find((event) => startOf(event) > nowMinutes) : null;

  // over | now | next | later
  const stateOf = (event) => {
    if (selected < today) return "over";
    if (!isToday) return "later";
    const passed = nowMinutes - startOf(event);
    if (passed >= event.duration) return "over";
    if (passed >= 0) return "now";
    return event === nextEvent ? "next" : "later";
  };

  const noteOf = (event, state) => {
    if (state === "now") {
      return event.hasEnd ? `Now · ends ${waitText(endOf(event) - nowMinutes)}` : "Now";
    }
    if (state === "over") return isToday ? "Finished" : "";
    return isToday ? waitText(startOf(event) - nowMinutes) : "";
  };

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
          <header className="sx-panel-head">
            <div>
              <h2>{isToday ? "Today" : DAY_NAMES[fromKey(selected).getDay()]}</h2>
              <p>
                {isToday ? longDate(selected) : `${fromKey(selected).getDate()} ${MONTH_NAMES[fromKey(selected).getMonth()]} ${fromKey(selected).getFullYear()}`}
                {dayEvents.length > 0 && ` · ${dayEvents.length} ${dayEvents.length === 1 ? "event" : "events"}`}
              </p>
            </div>
            <button type="button" className="sx-add" onClick={() => setAdding(true)} disabled={selected < today}>
              <span aria-hidden="true">+</span> Add event
            </button>
          </header>

          {problem && (
            <p className="sx-problem" role="alert">
              {problem}
            </p>
          )}

          {dayEvents.length === 0 ? (
            <div className="sx-empty">
              <strong>{selected < today ? "No events on this day" : "Nothing planned yet"}</strong>
              {selected >= today && <span>Press “Add event” to plan something.</span>}
            </div>
          ) : (
            <ul className="sx-list">
              {dayEvents.map((event) => {
                const state = stateOf(event);
                return (
                  <EventRow
                    key={event.id}
                    event={event}
                    state={state}
                    note={noteOf(event, state)}
                    past={state === "over"}
                    onDelete={() => remove(event)}
                    onVoice={async (blob, seconds) => {
                      const saved = await keepVoice(event, blob, seconds);
                      if (saved) change(event.id, { voice: saved });
                    }}
                    onSound={(sound) => change(event.id, { sound })}
                    onRemoveVoice={() => {
                      change(event.id, { voice: null });
                      deleteVoice(event.id).catch(() => {});
                    }}
                  />
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {adding && <AddEvent date={selected} today={today} onClose={() => setAdding(false)} onSave={add} />}
    </div>
  );
}