import React, { useEffect, useMemo, useRef, useState } from "react";
import { PERIOD, periodOf, shownHour } from "./PlannerAlarm";
import {
  CATEGORY,
  DAY_NAMES,
  DAY_SHORT,
  MONTH_NAMES,
  addDays,
  dateKey,
  eventsOn,
  fromKey,
  minutesText,
  rangeText,
  startOf,
} from "./schedulerStore";

/* =====================================================
   SCHEDULER VIEWS
   MiniCalendar, TimeGrid (Day / Week), MonthView, AgendaView.
   TimeGrid: hour rows with the time column coloured by
   Morning / Afternoon / Evening / Night, a red "now" line,
   tap an empty slot to create, tap an event to open it,
   drag an event to move it (15-minute steps).
===================================================== */

export const HOUR_HEIGHT = 52;
const SNAP = 15;

/* ---------- small month calendar (sidebar) ---------- */

export function MiniCalendar({ month, selected, today, events, onSelect, onMonth }) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < first.getDay(); i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) cells.push(day);

  return (
    <div className="sx-mini">
      <div className="sx-mini-head">
        <span>
          {MONTH_NAMES[month.getMonth()]} {month.getFullYear()}
        </span>
        <div>
          <button type="button" onClick={() => onMonth(-1)} aria-label="Previous month">
            ‹
          </button>
          <button type="button" onClick={() => onMonth(1)} aria-label="Next month">
            ›
          </button>
        </div>
      </div>
      <div className="sx-mini-grid">
        {DAY_SHORT.map((name) => (
          <span key={name} className="sx-mini-weekday">
            {name[0]}
          </span>
        ))}
        {cells.map((day, index) => {
          if (!day) return <span key={`b${index}`} />;
          const key = dateKey(new Date(month.getFullYear(), month.getMonth(), day));
          const busy = eventsOn(events, key).length > 0;
          return (
            <button
              key={key}
              type="button"
              className={[
                "sx-mini-day",
                key === today ? "sx-is-today" : "",
                key === selected ? "sx-is-selected" : "",
                busy ? "sx-is-busy" : "",
              ].join(" ")}
              onClick={() => onSelect(key)}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- placing events that overlap side by side ---------- */

function layoutDay(dayEvents) {
  const placed = [];
  let cluster = [];
  let clusterEnd = -1;

  const flush = () => {
    const columns = [];
    cluster.forEach((event) => {
      const start = startOf(event);
      let column = columns.findIndex((end) => end <= start);
      if (column === -1) {
        column = columns.length;
        columns.push(0);
      }
      columns[column] = start + Math.max(event.duration, SNAP);
      placed.push({ event, column, columns: 0 });
    });
    placed.slice(placed.length - cluster.length).forEach((item) => {
      item.columns = columns.length;
    });
    cluster = [];
    clusterEnd = -1;
  };

  dayEvents.forEach((event) => {
    const start = startOf(event);
    if (cluster.length && start >= clusterEnd) flush();
    cluster.push(event);
    clusterEnd = Math.max(clusterEnd, start + Math.max(event.duration, SNAP));
  });
  if (cluster.length) flush();
  return placed;
}

/* ---------- Day and Week ---------- */

export function TimeGrid({ days, today, now, events, onCreate, onOpen, onMove }) {
  const scrollRef = useRef(null);
  const columnsRef = useRef(null);
  const [drag, setDrag] = useState(null);
  const dragRef = useRef(null);
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  // start the view near the current time (or 7 in the morning)
  useEffect(() => {
    const box = scrollRef.current;
    if (!box) return;
    const hour = days.includes(today) ? Math.max(0, now.getHours() - 2) : 7;
    box.scrollTop = hour * HOUR_HEIGHT;
  }, [days.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps

  const columnWidth = () => {
    const box = columnsRef.current;
    return box ? box.getBoundingClientRect().width / days.length : 1;
  };

  const tapEmpty = (key) => (event) => {
    if (event.target !== event.currentTarget) return;
    const y = event.nativeEvent.offsetY;
    const minutes = Math.min(1440 - SNAP, Math.floor(((y / HOUR_HEIGHT) * 60) / SNAP) * SNAP);
    onCreate(key, minutes);
  };

  const pressEvent = (event, key) => (pointer) => {
    pointer.stopPropagation();
    pointer.currentTarget.setPointerCapture(pointer.pointerId);
    dragRef.current = { event, key, x: pointer.clientX, y: pointer.clientY, minutes: 0, dayShift: 0, moved: false };
  };

  const moveEvent = (pointer) => {
    const state = dragRef.current;
    if (!state) return;
    const dx = pointer.clientX - state.x;
    const dy = pointer.clientY - state.y;
    if (!state.moved && Math.abs(dx) < 5 && Math.abs(dy) < 5) return;
    state.moved = true;
    state.minutes = Math.round(((dy / HOUR_HEIGHT) * 60) / SNAP) * SNAP;
    state.dayShift = days.length > 1 ? Math.round(dx / columnWidth()) : 0;
    setDrag({ id: state.event.id, key: state.key, minutes: state.minutes, dayShift: state.dayShift });
  };

  const dropEvent = () => {
    const state = dragRef.current;
    dragRef.current = null;
    setDrag(null);
    if (!state) return;
    if (!state.moved) {
      onOpen(state.event, state.key);
      return;
    }
    const start = Math.min(1440 - SNAP, Math.max(0, startOf(state.event) + state.minutes));
    onMove(state.event, { minutes: start, dayShift: state.dayShift });
  };

  const hours = Array.from({ length: 24 }, (_, hour) => hour);

  return (
    <div className="sx-grid-wrap">
      {/* day names */}
      <div className="sx-grid-head">
        <div className="sx-gutter-head" />
        {days.map((key) => {
          const date = fromKey(key);
          return (
            <div key={key} className={key === today ? "sx-day-head sx-head-today" : "sx-day-head"}>
              <span className="sx-day-name">{DAY_SHORT[date.getDay()]}</span>
              <span className="sx-day-number">{date.getDate()}</span>
            </div>
          );
        })}
      </div>

      <div className="sx-grid-scroll" ref={scrollRef}>
        <div className="sx-grid" style={{ height: 24 * HOUR_HEIGHT }}>
          {/* hour labels, coloured by part of the day */}
          <div className="sx-gutter">
            {hours.map((hour) => {
              const period = PERIOD[periodOf(hour)];
              return (
                <div
                  key={hour}
                  className="sx-hour-label"
                  style={{ height: HOUR_HEIGHT, "--sx-period": period.colour }}
                  title={period.name}
                >
                  {hour > 0 && <span>{shownHour(hour)}:00</span>}
                  {(hour === 0 || hour === 6 || hour === 12 || hour === 16 || hour === 19) && (
                    <em>
                      {period.icon} {period.name}
                    </em>
                  )}
                </div>
              );
            })}
          </div>

          <div className="sx-columns" ref={columnsRef}>
            {hours.map((hour) => (
              <div key={hour} className="sx-hour-line" style={{ top: hour * HOUR_HEIGHT }} />
            ))}

            {days.map((key, dayIndex) => {
              const placed = layoutDay(eventsOn(events, key));
              return (
                <div
                  key={key}
                  className={key === today ? "sx-column sx-column-today" : "sx-column"}
                  style={{ left: `${(dayIndex / days.length) * 100}%`, width: `${100 / days.length}%` }}
                  onClick={tapEmpty(key)}
                >
                  {placed.map(({ event, column, columns }) => {
                    const dragging = drag && drag.id === event.id && drag.key === key;
                    const start = startOf(event) + (dragging ? drag.minutes : 0);
                    const height = Math.max((event.duration / 60) * HOUR_HEIGHT, 24);
                    const done = event.done && event.done[key];
                    const shortOne = event.duration <= 30;
                    return (
                      <button
                        key={event.id}
                        type="button"
                        className={[
                          "sx-event",
                          done ? "sx-event-done" : "",
                          dragging ? "sx-event-dragging" : "",
                          shortOne ? "sx-event-short" : "",
                        ].join(" ")}
                        style={{
                          top: (Math.max(0, start) / 60) * HOUR_HEIGHT,
                          height,
                          left: `calc(${(column / columns) * 100}% + 2px)`,
                          width: `calc(${100 / columns}% - 4px)`,
                          "--sx-colour": event.colour,
                          transform: dragging ? `translateX(${drag.dayShift * 100 * columns}%)` : undefined,
                        }}
                        onPointerDown={pressEvent(event, key)}
                        onPointerMove={moveEvent}
                        onPointerUp={dropEvent}
                        onPointerCancel={() => {
                          dragRef.current = null;
                          setDrag(null);
                        }}
                        onClick={(click) => click.stopPropagation()}
                      >
                        <span className="sx-event-title">
                          {done ? "✓ " : ""}
                          {event.icon} {event.title}
                        </span>
                        <span className="sx-event-time">
                          {minutesText(start)} – {minutesText(start + event.duration)}
                        </span>
                      </button>
                    );
                  })}

                  {key === today && (
                    <div className="sx-now" style={{ top: (nowMinutes / 60) * HOUR_HEIGHT }}>
                      <i />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Month ---------- */

export function MonthView({ month, today, events, onDay, onOpen }) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const startKey = addDays(dateKey(first), -first.getDay());
  const cells = Array.from({ length: 42 }, (_, i) => addDays(startKey, i));

  return (
    <div className="sx-month">
      {DAY_SHORT.map((name) => (
        <div key={name} className="sx-month-weekday">
          {name}
        </div>
      ))}
      {cells.map((key) => {
        const date = fromKey(key);
        const inMonth = date.getMonth() === month.getMonth();
        const dayEvents = eventsOn(events, key);
        return (
          <div
            key={key}
            className={["sx-month-cell", inMonth ? "" : "sx-month-out", key === today ? "sx-month-today" : ""].join(" ")}
            onClick={() => onDay(key)}
            role="button"
            tabIndex={0}
            onKeyDown={(event) => event.key === "Enter" && onDay(key)}
          >
            <span className="sx-month-number">{date.getDate()}</span>
            {dayEvents.slice(0, 3).map((event) => (
              <button
                key={event.id}
                type="button"
                className={event.done && event.done[key] ? "sx-chip sx-chip-done" : "sx-chip"}
                style={{ "--sx-colour": event.colour }}
                onClick={(click) => {
                  click.stopPropagation();
                  onOpen(event, key);
                }}
              >
                <b>{minutesText(startOf(event))}</b> {event.title}
              </button>
            ))}
            {dayEvents.length > 3 && <span className="sx-more">+{dayEvents.length - 3} more</span>}
          </div>
        );
      })}
    </div>
  );
}

/* ---------- Agenda (the next 30 days as a list) ---------- */

export function AgendaView({ from, today, events, onOpen, onToggleDone }) {
  const days = useMemo(() => Array.from({ length: 30 }, (_, i) => addDays(from, i)), [from]);
  const groups = days.map((key) => ({ key, list: eventsOn(events, key) })).filter((group) => group.list.length);

  if (!groups.length) {
    return (
      <div className="sx-empty">
        <div className="sx-empty-icon">🗓️</div>
        <p>Nothing planned for the next 30 days.</p>
      </div>
    );
  }

  const label = (key) => {
    if (key === today) return "Today";
    if (key === addDays(today, 1)) return "Tomorrow";
    const date = fromKey(key);
    return `${DAY_NAMES[date.getDay()]}, ${date.getDate()} ${MONTH_NAMES[date.getMonth()]}`;
  };

  return (
    <div className="sx-agenda">
      {groups.map(({ key, list }) => (
        <section key={key} className="sx-agenda-day">
          <h3 className={key === today ? "sx-agenda-today" : ""}>{label(key)}</h3>
          {list.map((event) => {
            const done = event.done && event.done[key];
            const category = CATEGORY[event.category];
            return (
              <div
                key={event.id}
                className={done ? "sx-agenda-row sx-agenda-done" : "sx-agenda-row"}
                style={{ "--sx-colour": event.colour }}
              >
                <button
                  type="button"
                  className={done ? "sx-check sx-check-on" : "sx-check"}
                  onClick={() => onToggleDone(event, key, !done)}
                  aria-label={done ? "Mark not done" : "Mark done"}
                >
                  ✓
                </button>
                <button type="button" className="sx-agenda-main" onClick={() => onOpen(event, key)}>
                  <span className="sx-agenda-time">{rangeText(event)}</span>
                  <span className="sx-agenda-title">
                    {event.icon} {event.title}
                  </span>
                  <span className="sx-agenda-category">{category.name}</span>
                </button>
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}