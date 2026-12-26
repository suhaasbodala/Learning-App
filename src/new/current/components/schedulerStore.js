import { PERIOD, periodOf, shownHour } from "./PlannerAlarm";

/* =====================================================
   PLANNER → SCHEDULER: saved events (on this device)

   event = {
     id, title, icon, category, colour, notes,
     date:     "YYYY-MM-DD"  (first day)
     hour24:   0 – 23, minute: 0 – 59, duration: minutes
     hasEnd:   true when an end time was chosen (start + duration)
     repeat:   "once" | "daily" | "weekdays" | "weekly" | "custom"
     days:     [0 – 6]  weekdays for "custom" (0 = Sunday)
     remind:   minutes before the start to remind (0 = at the start)
     done:     { "YYYY-MM-DD": true }   ticked off that day
     skip:     { "YYYY-MM-DD": true }   that day removed (repeating events)
   }
   Events saved by the first Scheduler version (no duration,
   category …) get sensible values automatically.
   Used by PlannerScheduler.jsx and SchedulerCenter.jsx.
===================================================== */

const EVENTS_KEY = "planner-events";
const SNOOZE_KEY = "planner-event-snoozes";
const SHOWN_KEY = "planner-events-shown";

export const EVENTS_CHANGED = "planner-events-changed";

export const two = (value) => String(value).padStart(2, "0");

export const dateKey = (date) => `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;

export const fromKey = (key) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (key, count) => {
  const date = fromKey(key);
  date.setDate(date.getDate() + count);
  return dateKey(date);
};

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
export const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/* ---------- categories ---------- */

export const CATEGORIES = [
  { id: "school", name: "School", icon: "🏫", colour: "#4f46e5" },
  { id: "study", name: "Study", icon: "📚", colour: "#0284c7" },
  { id: "play", name: "Play", icon: "⚽", colour: "#059669" },
  { id: "health", name: "Health", icon: "💊", colour: "#dc2626" },
  { id: "meals", name: "Meals", icon: "🍽️", colour: "#d97706" },
  { id: "family", name: "Family", icon: "👨‍👩‍👦", colour: "#db2777" },
  { id: "other", name: "Other", icon: "⭐", colour: "#64748b" },
];
export const CATEGORY = Object.fromEntries(CATEGORIES.map((item) => [item.id, item]));

export const QUICK_EVENTS = [
  { title: "Wake up", icon: "🌅", category: "health", duration: 15, words: ["wake", "get up"] },
  { title: "Brush teeth", icon: "🪥", category: "health", duration: 15, words: ["brush", "teeth"] },
  { title: "Bath", icon: "🛁", category: "health", duration: 30, words: ["bath", "shower"] },
  { title: "Get ready", icon: "👕", category: "health", duration: 15, words: ["ready", "dress", "uniform"] },
  { title: "Breakfast", icon: "🥣", category: "meals", duration: 30, words: ["breakfast", "tiffin"] },
  { title: "School bus", icon: "🚌", category: "school", duration: 30, words: ["bus", "van"] },
  { title: "School", icon: "🏫", category: "school", duration: 360, words: ["school", "class"] },
  { title: "Lunch", icon: "🍱", category: "meals", duration: 30, words: ["lunch"] },
  { title: "Nap", icon: "😴", category: "health", duration: 60, words: ["nap", "rest"] },
  { title: "Snack", icon: "🍎", category: "meals", duration: 15, words: ["snack", "fruit", "milk", "juice"] },
  { title: "Homework", icon: "📚", category: "study", duration: 60, words: ["homework", "study", "revision"] },
  { title: "Reading", icon: "📖", category: "study", duration: 30, words: ["read", "book", "story"] },
  { title: "Maths practice", icon: "🔢", category: "study", duration: 30, words: ["math", "maths", "numbers", "tables"] },
  { title: "Writing", icon: "✏️", category: "study", duration: 30, words: ["write", "writing", "handwriting"] },
  { title: "Tuition", icon: "👩‍🏫", category: "study", duration: 60, words: ["tuition", "teacher", "coaching"] },
  { title: "Music class", icon: "🎵", category: "study", duration: 60, words: ["music", "piano", "guitar", "song", "sing", "keyboard"] },
  { title: "Drawing", icon: "🎨", category: "play", duration: 30, words: ["draw", "paint", "colour", "color", "art", "craft"] },
  { title: "Dance class", icon: "💃", category: "play", duration: 60, words: ["dance"] },
  { title: "Swimming", icon: "🏊", category: "play", duration: 45, words: ["swim"] },
  { title: "Cycling", icon: "🚲", category: "play", duration: 30, words: ["cycle", "cycling", "bike"] },
  { title: "Play time", icon: "⚽", category: "play", duration: 60, words: ["play", "game", "football", "cricket", "ball"] },
  { title: "Park", icon: "🌳", category: "play", duration: 60, words: ["park", "garden", "walk"] },
  { title: "Exercise", icon: "🤸", category: "health", duration: 30, words: ["exercise", "yoga", "sport", "karate", "skating"] },
  { title: "Puzzle time", icon: "🧩", category: "play", duration: 30, words: ["puzzle", "lego", "blocks"] },
  { title: "TV time", icon: "📺", category: "play", duration: 30, words: ["tv", "cartoon", "movie", "film"] },
  { title: "Tablet time", icon: "📱", category: "play", duration: 30, words: ["tablet", "phone", "mobile", "ipad"] },
  { title: "Prayer", icon: "🙏", category: "family", duration: 15, words: ["pray", "prayer", "pooja", "puja", "temple", "god"] },
  { title: "Family time", icon: "👨‍👩‍👦", category: "family", duration: 60, words: ["family", "mom", "mum", "dad", "amma", "nanna"] },
  { title: "Call grandparents", icon: "📞", category: "family", duration: 30, words: ["call", "grandma", "grandpa", "granny", "ammamma", "nanamma", "tatayya"] },
  { title: "Birthday party", icon: "🎂", category: "family", duration: 120, words: ["birthday", "party", "cake"] },
  { title: "Tidy room", icon: "🧹", category: "other", duration: 15, words: ["tidy", "clean", "toys away"] },
  { title: "Medicine", icon: "💊", category: "health", duration: 15, words: ["medicine", "syrup", "vitamin", "drops"] },
  { title: "Doctor visit", icon: "🩺", category: "health", duration: 60, words: ["doctor", "hospital", "dentist", "checkup"] },
  { title: "Shopping", icon: "🛒", category: "other", duration: 60, words: ["shop", "shopping", "market", "mall"] },
  { title: "Trip", icon: "🚗", category: "other", duration: 60, words: ["trip", "travel", "drive", "car", "outing"] },
  { title: "Dinner", icon: "🍽️", category: "meals", duration: 45, words: ["dinner", "supper"] },
  { title: "Bedtime story", icon: "🌙", category: "family", duration: 15, words: ["bedtime"] },
  { title: "Sleep", icon: "🛏️", category: "health", duration: 30, words: ["sleep", "bed", "good night"] },
];

/* finds the best ready-made event for a typed name, so the logo can be picked by itself
   ("swimming class" -> 🏊, "Dinner with grandma" -> 🍽️). Longest matching word wins. */
export function findEvent(name) {
  const text = ` ${String(name || "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ")} `;
  if (!text.trim()) return null;
  let best = null;
  let bestLength = 0;
  QUICK_EVENTS.forEach((item) => {
    [item.title.toLowerCase(), ...item.words].forEach((word) => {
      if (text.includes(` ${word}`) && word.length > bestLength) {
        best = item;
        bestLength = word.length;
      }
    });
  });
  return best;
}

export const ICONS = Array.from(
  new Set(["⭐", ...QUICK_EVENTS.map((item) => item.icon), "🎮", "🐶", "🌻", "🎁", "🏆", "🎉"])
);

export const REPEATS = [
  { id: "once", name: "Does not repeat" },
  { id: "daily", name: "Every day" },
  { id: "weekdays", name: "Every weekday (Mon – Fri)" },
  { id: "weekly", name: "Every week" },
  { id: "custom", name: "Choose days" },
];

export const REMINDERS = [
  { value: 0, name: "At the start" },
  { value: 5, name: "5 minutes before" },
  { value: 10, name: "10 minutes before" },
  { value: 15, name: "15 minutes before" },
  { value: 30, name: "30 minutes before" },
];

export const DURATIONS = [15, 30, 45, 60, 90, 120];

/* ---------- reading and saving ---------- */

const read = (key, fallback) => {
  try {
    const value = JSON.parse(window.localStorage.getItem(key) || "null");
    return value == null ? fallback : value;
  } catch (error) {
    return fallback;
  }
};

const write = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    // saving is optional
  }
};

// fill in anything an older event does not have
export const normalise = (event) => {
  const category = CATEGORY[event.category] ? event.category : "other";
  return {
    icon: "⭐",
    notes: "",
    duration: 30,
    remind: 0,
    days: [],
    done: {},
    skip: {},
    ...event,
    category,
    colour: event.colour || CATEGORY[category].colour,
  };
};

export const loadEvents = () => {
  const list = read(EVENTS_KEY, []);
  return Array.isArray(list) ? list.map(normalise) : [];
};

export const saveEvents = (list) => {
  write(EVENTS_KEY, list);
  window.dispatchEvent(new Event(EVENTS_CHANGED));
};

export const updateEvent = (id, change) =>
  saveEvents(loadEvents().map((event) => (event.id === id ? { ...event, ...change(event) } : event)));

/* ---------- which days an event happens ---------- */

export function occursOn(event, key) {
  if (key < event.date) return false;
  if (event.skip && event.skip[key]) return false;
  const weekday = fromKey(key).getDay();
  switch (event.repeat) {
    case "daily":
      return true;
    case "weekdays":
      return weekday >= 1 && weekday <= 5;
    case "weekly":
      return weekday === fromKey(event.date).getDay();
    case "custom":
      return (event.days || []).includes(weekday);
    default:
      return key === event.date;
  }
}

export const startOf = (event) => event.hour24 * 60 + event.minute;

export const eventsOn = (list, key) =>
  list.filter((event) => occursOn(event, key)).sort((a, b) => startOf(a) - startOf(b));

export const repeatText = (event) => {
  if (event.repeat === "weekly") return `Every ${DAY_NAMES[fromKey(event.date).getDay()]}`;
  if (event.repeat === "custom") {
    const days = (event.days || []).slice().sort();
    return days.length ? `Every ${days.map((d) => DAY_SHORT[d]).join(", ")}` : "No days chosen";
  }
  const item = REPEATS.find((entry) => entry.id === event.repeat);
  return item && event.repeat !== "once" ? item.name : "";
};

/* ---------- time text with Morning / Afternoon / Evening / Night ---------- */

export const minutesText = (total) => {
  const minutes = ((total % 1440) + 1440) % 1440;
  return `${shownHour(Math.floor(minutes / 60))}:${two(minutes % 60)}`;
};

export const periodName = (hour24) => PERIOD[periodOf(hour24)].name;

const hourOfDay = (total) => Math.floor((total % 1440) / 60);

export const endOf = (event) => startOf(event) + event.duration;

// "5:30 Evening"
export const endText = (event) => `${minutesText(endOf(event))} ${periodName(hourOfDay(endOf(event)))}`;

// "4:30 · Evening", or with an end time "4:30 – 5:30 · Evening"
export const timeText = (event) => {
  const start = minutesText(startOf(event));
  const period = periodName(event.hour24);
  if (!event.hasEnd) return `${start} · ${period}`;
  return periodName(hourOfDay(endOf(event))) === period
    ? `${start} – ${minutesText(endOf(event))} · ${period}`
    : `${start} ${period} – ${endText(event)}`;
};

/* reminders for every event: 10 minutes before, 5 minutes before and at the start */
export const REMIND_STEPS = [10, 5, 0];

export const rangeText = (event) =>
  `${minutesText(startOf(event))} – ${minutesText(startOf(event) + event.duration)} · ${periodName(event.hour24)}`;

export const durationText = (minutes) => {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
};

/* ---------- snoozed and already-shown reminders ---------- */

export const loadSnoozes = () => {
  const list = read(SNOOZE_KEY, []);
  return Array.isArray(list) ? list.filter((item) => item.at > Date.now() - 6 * 3600 * 1000) : [];
};

export const saveSnoozes = (list) => write(SNOOZE_KEY, list);

export const loadShown = () => {
  const list = read(SHOWN_KEY, []);
  return new Set(Array.isArray(list) ? list : []);
};

export const saveShown = (set) => {
  const oldest = dateKey(new Date(Date.now() - 3 * 86400000));
  write(
    SHOWN_KEY,
    [...set].filter((item) => item.split("@")[1] >= oldest)
  );
};

export function markDone(eventId, key, done = true) {
  updateEvent(eventId, (event) => ({ done: { ...(event.done || {}), [key]: done } }));
}

export function skipDay(eventId, key) {
  updateEvent(eventId, (event) => ({ skip: { ...(event.skip || {}), [key]: true } }));
}