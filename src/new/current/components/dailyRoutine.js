/* =========================================================
   BOY'S DAILY ROUTINE
   Used by "Play with Day and Clock" (PlayDayClock.jsx).

   start / end are minutes after midnight
   (6:30 AM = 6 * 60 + 30 = 390).
   "scene" picks the cartoon in BoyDayAnimation.jsx.
   "say" is what the boy says about himself.
========================================================= */

export const DAILY_ROUTINE = [
  {
    key: "sleeping",
    start: 0,
    end: 390,
    time: "12:00 AM – 6:30 AM",
    title: "Sleeping",
    say: "I am fast asleep. I wake up at 6:30 AM.",
    icon: "😴",
    scene: "sleep",
    showInTimeline: false,
  },
  {
    key: "wake",
    start: 390,
    end: 420,
    time: "6:30 AM",
    title: "Wake up",
    say: "I wake up.",
    icon: "⏰",
    scene: "wake",
  },
  {
    key: "brush-morning",
    start: 420,
    end: 435,
    time: "7:00 AM",
    title: "Brush teeth",
    say: "I brush my teeth.",
    icon: "🪥",
    scene: "brush",
  },
  {
    key: "bath",
    start: 435,
    end: 450,
    time: "7:15 AM",
    title: "Take a bath",
    say: "I take a bath.",
    icon: "🚿",
    scene: "bath",
  },
  {
    key: "breakfast",
    start: 450,
    end: 465,
    time: "7:30 AM",
    title: "Have breakfast",
    say: "I have my breakfast.",
    icon: "🥣",
    scene: "breakfast",
  },
  {
    key: "shoes",
    start: 465,
    end: 480,
    time: "7:45 AM",
    title: "Wear shoes",
    say: "I wear my shoes.",
    icon: "👟",
    scene: "shoes",
  },
  {
    key: "lift",
    start: 480,
    end: 495,
    time: "8:00 AM",
    title: "Get into the lift",
    say: "I get into the lift and go down.",
    icon: "🛗",
    scene: "lift",
  },
  {
    key: "school-bus",
    start: 495,
    end: 540,
    time: "8:15 AM",
    title: "Board the school bus",
    say: "I board the school bus.",
    icon: "🚌",
    scene: "bus",
  },
  {
    key: "school",
    start: 540,
    end: 720,
    time: "9:00 AM – 12:00 PM",
    title: "School",
    say: "I learn at school.",
    icon: "🏫",
    scene: "school",
  },
  {
    key: "lunch",
    start: 720,
    end: 780,
    time: "12:00 PM",
    title: "Have lunch",
    say: "I have my lunch.",
    icon: "🍱",
    scene: "lunch",
  },
  {
    key: "pickup",
    start: 780,
    end: 810,
    time: "1:00 PM",
    title: "Mother picks me up",
    say: "My mother picks me up by car.",
    icon: "🚗",
    scene: "pickup",
  },
  {
    key: "home-tuition",
    start: 810,
    end: 930,
    time: "1:30 PM – 3:30 PM",
    title: "Home tuition",
    say: "I study with my home tutor.",
    icon: "📚",
    scene: "homeTuition",
  },
  {
    key: "indoor-play",
    start: 930,
    end: 1020,
    time: "3:30 PM – 5:00 PM",
    title: "Indoor play",
    say: "I play indoors at home.",
    icon: "🧸",
    scene: "indoorPlay",
  },
  {
    key: "tuition",
    start: 1020,
    end: 1110,
    time: "5:00 PM – 6:30 PM",
    title: "Tuition",
    say: "I go to tuition.",
    icon: "✏️",
    scene: "tuition",
  },
  {
    key: "park",
    start: 1110,
    end: 1200,
    time: "6:30 PM – 8:00 PM",
    title: "Play in the park",
    say: "I play in the park.",
    icon: "🌳",
    scene: "park",
  },
  {
    key: "dinner",
    start: 1200,
    end: 1230,
    time: "8:00 PM",
    title: "Have dinner",
    say: "I have my dinner.",
    icon: "🍽️",
    scene: "dinner",
  },
  {
    key: "prepare",
    start: 1230,
    end: 1260,
    time: "8:30 PM",
    title: "Get ready for tomorrow",
    say: "I keep my snacks and uniform ready for tomorrow.",
    icon: "🎒",
    scene: "prepare",
  },
  {
    key: "brush-night",
    start: 1260,
    end: 1275,
    time: "9:00 PM",
    title: "Brush teeth",
    say: "I brush my teeth.",
    icon: "🪥",
    scene: "brush",
  },
  {
    key: "bedtime",
    start: 1275,
    end: 1440,
    time: "9:15 PM",
    title: "Go to bed",
    say: "I go to bed and sleep.",
    icon: "🛏️",
    scene: "bed",
  },
];

// Steps shown in the timeline (6:30 AM to 9:15 PM)
export const TIMELINE_STEPS = DAILY_ROUTINE.filter(
  (step) => step.showInTimeline !== false
);

export const DAY_START = 390; // 6:30 AM
export const DAY_END = 1275; // 9:15 PM

export function minuteOfDay(totalMinutes) {
  return ((totalMinutes % 1440) + 1440) % 1440;
}

export function getRoutineStep(minutes) {
  const value = minuteOfDay(minutes);
  return (
    DAILY_ROUTINE.find((step) => value >= step.start && value < step.end) ||
    DAILY_ROUTINE[0]
  );
}

export function getNextStep(minutes) {
  const value = minuteOfDay(minutes);
  return (
    TIMELINE_STEPS.find((step) => step.start > value) || TIMELINE_STEPS[0]
  );
}

export function formatMinutes(minutes) {
  const value = minuteOfDay(Math.floor(minutes));
  const hours = Math.floor(value / 60);
  const mins = value % 60;
  const period = hours >= 12 ? "PM" : "AM";
  return `${hours % 12 || 12}:${String(mins).padStart(2, "0")} ${period}`;
}

// "in 1 hour 15 minutes"
export function describeWait(fromMinutes, toMinutes) {
  let wait = Math.round(toMinutes - minuteOfDay(fromMinutes));
  if (wait <= 0) wait += 1440;
  const hours = Math.floor(wait / 60);
  const mins = wait % 60;
  const parts = [];
  if (hours) parts.push(`${hours} ${hours === 1 ? "hour" : "hours"}`);
  if (mins) parts.push(`${mins} ${mins === 1 ? "minute" : "minutes"}`);
  return `in ${parts.join(" ")}`;
}

// sentence that links the time with the activity
export function routineSentence(step) {
  if (step.key === "sleeping") return step.say;
  if (step.time.includes("–")) {
    const [from, to] = step.time.split("–").map((part) => part.trim());
    return `From ${from} to ${to}, ${lowerFirst(step.say)}`;
  }
  return `At ${step.time}, ${lowerFirst(step.say)}`;
}

function lowerFirst(text) {
  // keep "I" and "My ..." readable
  if (text.startsWith("I ")) return text;
  return text.charAt(0).toLowerCase() + text.slice(1);
}