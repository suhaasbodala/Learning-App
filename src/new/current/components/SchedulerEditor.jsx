import React, { useMemo, useRef, useState } from "react";
import { PERIODS, periodOf, shownHour, toHour24 } from "./PlannerAlarm";
import {
  CATEGORIES,
  CATEGORY,
  DAY_NAMES,
  DAY_SHORT,
  DURATIONS,
  ICONS,
  MONTH_NAMES,
  QUICK_EVENTS,
  REMINDERS,
  REPEATS,
  durationText,
  findEvent,
  fromKey,
  rangeText,
  repeatText,
  two,
} from "./schedulerStore";

/* =====================================================
   SCHEDULER – create / change an event, and event details
===================================================== */

const longDate = (key) => {
  const date = fromKey(key);
  return `${DAY_NAMES[date.getDay()]}, ${date.getDate()} ${MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
};

/* ---------- create / change ---------- */

export function EventEditor({ start, defaults, onClose, onSave }) {
  const first = start || {
    title: "",
    icon: "⭐",
    category: "other",
    date: defaults.date,
    hour24: Math.floor(defaults.minutes / 60),
    minute: defaults.minutes % 60,
    duration: 30,
    repeat: "once",
    days: [],
    remind: 0,
    notes: "",
  };

  const [title, setTitle] = useState(first.title);
  const [icon, setIcon] = useState(first.icon);
  const [category, setCategory] = useState(first.category);
  const [date, setDate] = useState(first.date);
  const [hour, setHour] = useState(shownHour(first.hour24));
  const [minute, setMinute] = useState(first.minute);
  const [periodId, setPeriodId] = useState(periodOf(first.hour24));
  const [duration, setDuration] = useState(first.duration);
  const [repeat, setRepeat] = useState(first.repeat);
  const [days, setDays] = useState(first.days && first.days.length ? first.days : [fromKey(first.date).getDay()]);
  const [remind, setRemind] = useState(first.remind);
  const [notes, setNotes] = useState(first.notes || "");
  const [problem, setProblem] = useState("");
  const [iconChosen, setIconChosen] = useState(Boolean(start));
  const [more, setMore] = useState(false);
  const nameBox = useRef(null);

  const allowed = PERIODS.filter((item) => item.hours.includes(hour));
  const safePeriod = allowed.some((item) => item.id === periodId) ? periodId : allowed[0].id;

  const minuteChoices = useMemo(() => {
    const list = Array.from({ length: 12 }, (_, i) => i * 5);
    return list.includes(minute) ? list : [...list, minute].sort((a, b) => a - b);
  }, [minute]);

  /* tapping a ready-made name fills the logo, colour and length by itself */
  const applyTemplate = (item) => {
    setTitle(item.title);
    setIcon(item.icon);
    setCategory(item.category);
    setDuration(item.duration);
    setIconChosen(false);
    setProblem("");
  };

  /* typing a name also picks the logo by itself, unless a logo was chosen by hand */
  const typeName = (value) => {
    setTitle(value);
    setProblem("");
    if (iconChosen) return;
    const match = findEvent(value);
    setIcon(match ? match.icon : "⭐");
    setCategory(match ? match.category : "other");
  };

  const toggleDay = (day) =>
    setDays((list) => (list.includes(day) ? list.filter((d) => d !== day) : [...list, day].sort()));

  const save = () => {
    const name = title.trim();
    if (!name) {
      setProblem("Please choose or type the event name.");
      return;
    }
    if (repeat === "custom" && !days.length) {
      setProblem("Please choose at least one day.");
      return;
    }
    onSave({
      ...(start || {}),
      id: start ? start.id : Date.now(),
      title: name.slice(0, 50),
      icon,
      category,
      colour: CATEGORY[category].colour,
      date: date || first.date,
      hour24: toHour24(safePeriod, hour),
      minute,
      duration,
      repeat,
      days: repeat === "custom" ? days : [],
      remind,
      notes: notes.trim().slice(0, 300),
      done: start ? start.done || {} : {},
      skip: start ? start.skip || {} : {},
    });
  };

  const accent = CATEGORY[category].colour;

  return (
    <div className="sx-dialog-backdrop" role="dialog" aria-label={start ? "Edit event" : "New event"} onClick={onClose}>
      <div className="sx-dialog sx-editor" style={{ "--sx-accent": accent }} onClick={(e) => e.stopPropagation()}>
        <div className="sx-dialog-head">
          <h2>{start ? "Edit event" : "New event"}</h2>
          <button type="button" className="sx-icon-button" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="sx-step">
          <span className="sx-step-number">1</span> Choose the event
        </div>
        <div className="sx-names">
          {QUICK_EVENTS.map((item) => (
            <button
              key={item.title}
              type="button"
              className={title === item.title ? "sx-name sx-name-on" : "sx-name"}
              style={title === item.title ? { "--sx-name": CATEGORY[item.category].colour } : undefined}
              onClick={() => applyTemplate(item)}
            >
              <span className="sx-name-icon">{item.icon}</span>
              <span className="sx-name-text">{item.title}</span>
            </button>
          ))}
          <button
            type="button"
            className="sx-name sx-name-other"
            onClick={() => {
              typeName("");
              if (nameBox.current) nameBox.current.focus();
            }}
          >
            <span className="sx-name-icon">✏️</span>
            <span className="sx-name-text">Other name</span>
          </button>
        </div>

        <div className="sx-title-row">
          <span className="sx-title-icon" title="Logo picked by itself">
            {icon}
          </span>
          <input
            ref={nameBox}
            className="sx-title-input"
            value={title}
            maxLength={50}
            placeholder="Or type the event name"
            onChange={(event) => typeName(event.target.value)}
          />
        </div>

        <div className="sx-step">
          <span className="sx-step-number">2</span> Choose the time
        </div>

        <div className="sx-form">
          <div className="sx-row">
            <span className="sx-label">🗓️ Date</span>
            <input type="date" className="sx-input" value={date} onChange={(event) => setDate(event.target.value)} />
          </div>

          <div className="sx-row">
            <span className="sx-label">🕒 Starts</span>
            <div className="sx-inline">
              <select className="sx-input" value={hour} onChange={(event) => setHour(Number(event.target.value))}>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
              <span className="sx-colon">:</span>
              <select className="sx-input" value={minute} onChange={(event) => setMinute(Number(event.target.value))}>
                {minuteChoices.map((value) => (
                  <option key={value} value={value}>
                    {two(value)}
                  </option>
                ))}
              </select>
              <div className="sx-periods">
                {allowed.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={safePeriod === item.id ? "sx-period sx-period-on" : "sx-period"}
                    style={safePeriod === item.id ? { background: item.colour, borderColor: item.colour } : undefined}
                    onClick={() => setPeriodId(item.id)}
                  >
                    {item.icon} {item.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button type="button" className="sx-more" onClick={() => setMore((value) => !value)} aria-expanded={more}>
            <span>{more ? "▾" : "▸"} More options</span>
            {!more && (
              <span className="sx-more-summary">
                {durationText(duration)} · {CATEGORY[category].name} ·{" "}
                {repeat === "once" ? "Once" : repeat === "daily" ? "Every day" : repeat === "weekdays" ? "Weekdays" : repeat === "weekly" ? "Every week" : "Chosen days"}
                {remind ? ` · 🔔 ${remind} min before` : ""}
              </span>
            )}
          </button>

          {more && (
          <>
          <div className="sx-row">
            <span className="sx-label">⏱️ Length</span>
            <div className="sx-pills">
              {DURATIONS.concat(DURATIONS.includes(duration) ? [] : [duration]).map((value) => (
                <button
                  key={value}
                  type="button"
                  className={duration === value ? "sx-pill sx-pill-on" : "sx-pill"}
                  onClick={() => setDuration(value)}
                >
                  {durationText(value)}
                </button>
              ))}
            </div>
          </div>

          <div className="sx-row">
            <span className="sx-label">🏷️ Category</span>
            <div className="sx-pills">
              {CATEGORIES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={category === item.id ? "sx-pill sx-pill-on" : "sx-pill"}
                  style={category === item.id ? { background: item.colour, borderColor: item.colour } : undefined}
                  onClick={() => setCategory(item.id)}
                >
                  <i className="sx-swatch" style={{ background: item.colour }} /> {item.name}
                </button>
              ))}
            </div>
          </div>

          <div className="sx-row">
            <span className="sx-label">😀 Logo</span>
            <div className="sx-icons">
              {ICONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={icon === item ? "sx-emoji sx-emoji-on" : "sx-emoji"}
                  onClick={() => {
                    setIcon(item);
                    setIconChosen(true);
                  }}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="sx-row">
            <span className="sx-label">🔁 Repeat</span>
            <div>
              <select className="sx-input" value={repeat} onChange={(event) => setRepeat(event.target.value)}>
                {REPEATS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.id === "weekly" ? `Every ${DAY_NAMES[fromKey(date || first.date).getDay()]}` : item.name}
                  </option>
                ))}
              </select>
              {repeat === "custom" && (
                <div className="sx-weekdays">
                  {DAY_SHORT.map((name, day) => (
                    <button
                      key={name}
                      type="button"
                      className={days.includes(day) ? "sx-weekday sx-weekday-on" : "sx-weekday"}
                      onClick={() => toggleDay(day)}
                    >
                      {name[0]}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="sx-row">
            <span className="sx-label">🔔 Remind</span>
            <select className="sx-input" value={remind} onChange={(event) => setRemind(Number(event.target.value))}>
              {REMINDERS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div className="sx-row">
            <span className="sx-label">📝 Notes</span>
            <textarea
              className="sx-input sx-notes"
              value={notes}
              maxLength={300}
              rows={2}
              placeholder="Add a note (optional)"
              onChange={(event) => setNotes(event.target.value)}
            />
          </div>
          </>
          )}
        </div>

        {problem && <p className="sx-problem">{problem}</p>}

        <div className="sx-dialog-buttons">
          <button type="button" className="sx-button-quiet" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="sx-button-main" onClick={save}>
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- details of one event on one day ---------- */

export function EventDetails({ event, dayKey, onClose, onEdit, onToggleDone, onDelete }) {
  const [asking, setAsking] = useState(false);
  const done = event.done && event.done[dayKey];
  const category = CATEGORY[event.category];
  const repeatLine = repeatText(event);
  const reminder = REMINDERS.find((item) => item.value === event.remind);

  return (
    <div className="sx-dialog-backdrop" role="dialog" aria-label={event.title} onClick={onClose}>
      <div className="sx-dialog sx-details" style={{ "--sx-accent": event.colour }} onClick={(e) => e.stopPropagation()}>
        <div className="sx-details-band">
          <span className="sx-details-icon">{event.icon}</span>
          <button type="button" className="sx-icon-button sx-on-band" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <h2 className={done ? "sx-details-title sx-struck" : "sx-details-title"}>{event.title}</h2>

        <ul className="sx-details-list">
          <li>🗓️ {longDate(dayKey)}</li>
          <li>
            🕒 {rangeText(event)} <span className="sx-muted">({durationText(event.duration)})</span>
          </li>
          {repeatLine && <li>🔁 {repeatLine}</li>}
          <li>🔔 Reminder {reminder ? reminder.name.toLowerCase() : "at the start"}</li>
          <li>
            <i className="sx-swatch" style={{ background: category.colour }} /> {category.name}
          </li>
          {event.notes && <li className="sx-details-notes">📝 {event.notes}</li>}
        </ul>

        {asking ? (
          <div className="sx-ask">
            <p>Delete this repeating event:</p>
            <div className="sx-dialog-buttons">
              <button type="button" className="sx-button-quiet" onClick={() => onDelete("day")}>
                Only this day
              </button>
              <button type="button" className="sx-button-danger" onClick={() => onDelete("all")}>
                All days
              </button>
            </div>
          </div>
        ) : (
          <div className="sx-dialog-buttons sx-details-buttons">
            <button
              type="button"
              className="sx-button-quiet"
              onClick={() => (event.repeat === "once" ? onDelete("all") : setAsking(true))}
            >
              🗑 Delete
            </button>
            <button type="button" className="sx-button-quiet" onClick={onEdit}>
              ✏️ Edit
            </button>
            <button type="button" className={done ? "sx-button-quiet" : "sx-button-main"} onClick={onToggleDone}>
              {done ? "↩ Not done" : "✓ Mark done"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}