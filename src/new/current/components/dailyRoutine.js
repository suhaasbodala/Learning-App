/* =========================================================
   BOY'S DAILY ROUTINE
   Used by "Play with Day and Clock" (PlayDayClock.jsx).

   start / end are minutes after midnight
   (6:30 AM = 6 * 60 + 30 = 390).
   "scene" picks the cartoon in BoyDayAnimation.jsx.
   "say" is what the boy says about himself.
   "voice" is the Tenglish voice-over (shown as a subtitle);
   "voiceTe" is the same line in Telugu letters, for Telugu voices.
   "seconds" (optional) is how long the step stays on screen
   in "Play my day" (for scenes with more than one part).
========================================================= */

export const DAILY_ROUTINE = [
  {
    key: "sleeping",
    start: 0,
    end: 390,
    time: "12:00 AM – 6:30 AM",
    title: "Sleeping",
    say: "My brother and I are fast asleep. We wake up at 6:30 AM.",
    voice: "Nenu, maa tammudu baga sleep chestunnam.",
    voiceTe: "నేను, మా తమ్ముడు బాగా స్లీప్ చేస్తున్నాం.",
    icon: "😴",
    scene: "sleep",
    showInTimeline: false,
  },
  {
    key: "wake",
    start: 390,
    end: 405,
    time: "6:30 AM",
    title: "Wake up",
    say: "The alarm rings. My brother and I wake up slowly.",
    voice: "Alarm ring avutundi! Nenu, maa tammudu slow ga wake up avutunnam.",
    voiceTe: "అలారం రింగ్ అవుతుంది! నేను, మా తమ్ముడు స్లో గా వేక్ అప్ అవుతున్నాం.",
    icon: "⏰",
    scene: "wake",
    seconds: 5,
  },
  {
    key: "lemon-honey",
    start: 405,
    end: 420,
    time: "6:45 AM",
    title: "Lemon honey",
    say: "My mother brings lemon honey for us. Then I switch on the geyser.",
    voice: "Amma maa iddariki lemon honey testundi. Taruvata nenu geyser switch on chestanu.",
    voiceTe: "అమ్మ మా ఇద్దరికీ లెమన్ హనీ తెస్తుంది. తరువాత నేను గీజర్ స్విచ్ ఆన్ చేస్తాను.",
    icon: "🍋",
    scene: "lemonHoney",
    seconds: 8,
  },
  {
    key: "walk",
    start: 420,
    end: 435,
    time: "7:00 AM",
    title: "Morning walk",
    say: "I walk one round around our apartment with my mother.",
    voice: "Amma tho kalisi apartment chuttu oka round walk chestanu.",
    voiceTe: "అమ్మ తో కలిసి అపార్ట్మెంట్ చుట్టూ ఒక రౌండ్ వాక్ చేస్తాను.",
    icon: "🚶",
    scene: "walk",
    seconds: 6,
  },
  {
    key: "brush-morning",
    start: 435,
    end: 445,
    time: "7:15 AM",
    title: "Brush teeth",
    say: "I brush my teeth.",
    voice: "Ippudu nenu brush chestunnanu.",
    voiceTe: "ఇప్పుడు నేను బ్రష్ చేస్తున్నాను.",
    icon: "🪥",
    scene: "brush",
  },
  {
    key: "bath",
    start: 445,
    end: 455,
    time: "7:25 AM",
    title: "Take a bath",
    say: "I take a bath.",
    voice: "Ippudu nenu bath chestunnanu.",
    voiceTe: "ఇప్పుడు నేను బాత్ చేస్తున్నాను.",
    icon: "🚿",
    scene: "bath",
  },
  {
    key: "get-ready",
    start: 455,
    end: 465,
    time: "7:35 AM",
    title: "Get ready",
    say: "I wear my uniform and shoes.",
    voice: "Uniform, shoes vesukoni ready avutunnanu.",
    voiceTe: "యూనిఫామ్, షూస్ వేసుకొని రెడీ అవుతున్నాను.",
    icon: "👕",
    scene: "shoes",
  },
  {
    key: "breakfast",
    start: 465,
    end: 480,
    time: "7:45 AM",
    title: "Have breakfast",
    say: "I have my breakfast.",
    voice: "Ippudu breakfast chestunnanu.",
    voiceTe: "ఇప్పుడు బ్రేక్ ఫాస్ట్ చేస్తున్నాను.",
    icon: "🥣",
    scene: "breakfast",
  },
  {
    key: "bus-wait",
    start: 480,
    end: 485,
    time: "8:00 AM",
    title: "Wait for the bus",
    say: "I go down and wait for my school bus.",
    voice: "Kindaki velli school bus kosam wait chestunnanu.",
    voiceTe: "కిందకి వెళ్ళి స్కూల్ బస్ కోసం వెయిట్ చేస్తున్నాను.",
    icon: "🚏",
    scene: "busWait",
    seconds: 5,
  },
  {
    key: "board-bus",
    start: 485,
    end: 495,
    time: "8:05 AM",
    title: "Board the bus",
    say: "I get into the school bus.",
    voice: "Bus vachindi! Nenu bus ekkutunnanu.",
    voiceTe: "బస్ వచ్చింది! నేను బస్ ఎక్కుతున్నాను.",
    icon: "🚌",
    scene: "boardBus",
    seconds: 6,
  },
  {
    key: "reach-school",
    start: 495,
    end: 510,
    time: "8:15 AM",
    title: "Reach school",
    say: "The bus reaches school. I get down with my friends and walk to school.",
    voice: "Bus school ki reach ayyindi. Friends tho kalisi school loki veltunnanu.",
    voiceTe: "బస్ స్కూల్ కి రీచ్ అయ్యింది. ఫ్రెండ్స్ తో కలిసి స్కూల్ లోకి వెళ్తున్నాను.",
    icon: "🏫",
    scene: "reachSchool",
    seconds: 6,
  },
  {
    key: "assembly",
    start: 510,
    end: 540,
    time: "8:30 AM",
    title: "Assembly",
    say: "We say our prayer in the assembly.",
    voice: "Assembly lo andaram kalisi prayer chestunnam.",
    voiceTe: "అసెంబ్లీ లో అందరం కలిసి ప్రేయర్ చేస్తున్నాం.",
    icon: "🙏",
    scene: "assembly",
    seconds: 5,
  },
  {
    key: "class-1",
    start: 540,
    end: 630,
    time: "9:00 AM – 10:30 AM",
    title: "Class time",
    say: "My teacher writes on the board and teaches us. We listen to her.",
    voice: "Class time. Teacher board meeda rasi teach chestunnaru, memu listen chestunnam.",
    voiceTe: "క్లాస్ టైమ్. టీచర్ బోర్డ్ మీద రాసి టీచ్ చేస్తున్నారు, మేము లిసన్ చేస్తున్నాం.",
    icon: "📖",
    scene: "classWrite",
    seconds: 7,
  },
  {
    key: "break",
    start: 630,
    end: 645,
    time: "10:30 AM – 10:45 AM",
    title: "Break time",
    say: "I eat my snacks with my friends.",
    voice: "Break time! Friends tho kalisi snacks tintunnanu.",
    voiceTe: "బ్రేక్ టైమ్! ఫ్రెండ్స్ తో కలిసి స్నాక్స్ తింటున్నాను.",
    icon: "🍎",
    scene: "snackBreak",
  },
  {
    key: "class-2",
    start: 645,
    end: 710,
    time: "10:45 AM – 11:50 AM",
    title: "Class time",
    say: "My teacher teaches us again. We listen carefully.",
    voice: "Malli class. Teacher shapes chepthunnaru, memu listen chestunnam.",
    voiceTe: "మళ్ళీ క్లాస్. టీచర్ షేప్స్ చెప్తున్నారు, మేము లిసన్ చేస్తున్నాం.",
    icon: "✏️",
    scene: "classTeach",
    seconds: 6,
  },
  {
    key: "bike",
    start: 710,
    end: 720,
    time: "11:50 AM",
    title: "Going home",
    say: "An uncle picks me up on his bike and drops me home.",
    voice: "Uncle bike meeda vachi nannu pick up chesi intiki drop chestunnaru.",
    voiceTe: "అంకుల్ బైక్ మీద వచ్చి నన్ను పిక్ అప్ చేసి ఇంటికి డ్రాప్ చేస్తున్నారు.",
    icon: "🏍️",
    scene: "bike",
    seconds: 7,
  },
  {
    key: "lift-up",
    start: 720,
    end: 730,
    time: "12:00 PM",
    title: "Reach home",
    say: "I reach my apartment and take the lift up to our flat.",
    voice: "Apartment ki vachanu. Lift lo maa flat ki veltunnanu.",
    voiceTe: "అపార్ట్మెంట్ కి వచ్చాను. లిఫ్ట్ లో మా ఫ్లాట్ కి వెళ్తున్నాను.",
    icon: "🛗",
    scene: "liftUp",
  },
  {
    key: "quiet",
    start: 730,
    end: 735,
    time: "12:10 PM",
    title: "Parents at work",
    say: "My mother and father are in their office meetings. I do not disturb them.",
    voice: "Amma, Nanna office meetings lo busy ga unnaru. Nenu disturb cheyyanu, shh!",
    voiceTe: "అమ్మ, నాన్న ఆఫీస్ మీటింగ్స్ లో బిజీ గా ఉన్నారు. నేను డిస్టర్బ్ చెయ్యను, ష్!",
    icon: "🤫",
    scene: "quiet",
    seconds: 6,
  },
  {
    key: "freshen-noon",
    start: 735,
    end: 740,
    time: "12:15 PM",
    title: "Freshen up",
    say: "I wash my hands and face.",
    voice: "Hands, face wash chesi fresh up avutunnanu.",
    voiceTe: "హ్యాండ్స్, ఫేస్ వాష్ చేసి ఫ్రెష్ అప్ అవుతున్నాను.",
    icon: "🧼",
    scene: "washSchool",
  },
  {
    key: "lunch",
    start: 740,
    end: 760,
    time: "12:20 PM",
    title: "Have lunch",
    say: "Our caretaker gives me food. I finish all my food.",
    voice: "Caretaker aunty naku food istunnaru. Nenu full ga finish chestanu.",
    voiceTe: "కేర్ టేకర్ ఆంటీ నాకు ఫుడ్ ఇస్తున్నారు. నేను ఫుల్ గా ఫినిష్ చేస్తాను.",
    icon: "🍱",
    scene: "caretakerLunch",
  },
  {
    key: "sister",
    start: 760,
    end: 780,
    time: "12:40 PM",
    title: "Babysit my sister",
    say: "I babysit my baby sister. Then our caretaker takes her.",
    voice: "Maa baby chelli ni nenu baby sit chestunnanu. Taruvata caretaker aunty chelli ni teesukeltunnaru.",
    voiceTe: "మా బేబీ చెల్లి ని నేను బేబీ సిట్ చేస్తున్నాను. తరువాత కేర్ టేకర్ ఆంటీ చెల్లి ని తీసుకెళ్తున్నారు.",
    icon: "👶",
    scene: "sister",
    seconds: 8,
  },
  {
    key: "hug",
    start: 780,
    end: 785,
    time: "1:00 PM",
    title: "Hug from mother",
    say: "I meet my mother and she gives me a hug.",
    voice: "Amma vachindi! Amma naku oka big hug ichindi.",
    voiceTe: "అమ్మ వచ్చింది! అమ్మ నాకు ఒక బిగ్ హగ్ ఇచ్చింది.",
    icon: "🤗",
    scene: "hug",
  },
  {
    key: "online-call",
    start: 785,
    end: 810,
    time: "1:05 PM – 1:30 PM",
    title: "Online call",
    say: "I join an online call on my tablet.",
    voice: "Ippudu tablet lo online call lo unnanu.",
    voiceTe: "ఇప్పుడు టాబ్లెట్ లో ఆన్ లైన్ కాల్ లో ఉన్నాను.",
    icon: "📱",
    scene: "onlineCall",
  },
  {
    key: "tuition-money",
    start: 810,
    end: 930,
    time: "1:30 PM – 3:30 PM",
    title: "Tuition: money and order",
    say: "My tutor teaches me money notes, and ascending and descending order.",
    voice: "Tuition time. Money notes, ascending order, descending order nerchukuntunnanu.",
    voiceTe: "ట్యూషన్ టైమ్. మనీ నోట్స్, అసెండింగ్ ఆర్డర్, డిసెండింగ్ ఆర్డర్ నేర్చుకుంటున్నాను.",
    icon: "💵",
    scene: "tuitionMoney",
    seconds: 6,
  },
  {
    key: "indoor-play",
    start: 930,
    end: 1020,
    time: "3:30 PM – 5:00 PM",
    title: "Indoor play",
    say: "I take a break and play indoors.",
    voice: "Break time. Intlo happy ga indoor games aadutunnanu.",
    voiceTe: "బ్రేక్ టైమ్. ఇంట్లో హ్యాపీ గా ఇండోర్ గేమ్స్ ఆడుతున్నాను.",
    icon: "🧸",
    scene: "indoorPlay",
  },
  {
    key: "tuition-story",
    start: 1020,
    end: 1110,
    time: "5:00 PM – 6:30 PM",
    title: "Tuition: lessons",
    say: "My tutor teaches me lessons, like the Tenali Ramakrishna story.",
    voice: "Inko tuition. Ivvala Tenali Ramakrishna story vintunnanu.",
    voiceTe: "ఇంకో ట్యూషన్. ఇవ్వాళ తెనాలి రామకృష్ణ స్టోరీ వింటున్నాను.",
    icon: "📚",
    scene: "tuitionStory",
    seconds: 6,
  },
  {
    key: "sports",
    start: 1110,
    end: 1170,
    time: "6:30 PM – 7:30 PM",
    title: "Cricket and tennis",
    say: "I play cricket and tennis with my father and my brother.",
    voice: "Nanna, tammudu tho kalisi cricket, tennis aadutunnanu.",
    voiceTe: "నాన్న, తమ్ముడు తో కలిసి క్రికెట్, టెన్నిస్ ఆడుతున్నాను.",
    icon: "🏏",
    scene: "sports",
    seconds: 8,
  },
  {
    key: "freshen-evening",
    start: 1170,
    end: 1200,
    time: "7:30 PM",
    title: "Freshen up",
    say: "I freshen up after playing.",
    voice: "Games ayyaka fresh up avutunnanu.",
    voiceTe: "గేమ్స్ అయ్యాక ఫ్రెష్ అప్ అవుతున్నాను.",
    icon: "🧼",
    scene: "washHome",
  },
  {
    key: "dinner",
    start: 1200,
    end: 1230,
    time: "8:00 PM",
    title: "Dinner with family",
    say: "I have dinner with my mother, my brother and my sister.",
    voice: "Amma, tammudu, chelli tho kalisi dinner chestunnanu.",
    voiceTe: "అమ్మ, తమ్ముడు, చెల్లి తో కలిసి డిన్నర్ చేస్తున్నాను.",
    icon: "🍽️",
    scene: "familyDinner",
  },
  {
    key: "prepare",
    start: 1230,
    end: 1245,
    time: "8:30 PM",
    title: "Get ready for tomorrow",
    say: "I keep my snack box and uniform ready for tomorrow.",
    voice: "Repu school kosam snacks box, uniform ready chestunnanu.",
    voiceTe: "రేపు స్కూల్ కోసం స్నాక్స్ బాక్స్, యూనిఫామ్ రెడీ చేస్తున్నాను.",
    icon: "🎒",
    scene: "prepare",
  },
  {
    key: "brush-night",
    start: 1245,
    end: 1250,
    time: "8:45 PM",
    title: "Brush teeth",
    say: "I brush my teeth.",
    voice: "Sleep ki mundu brush chestunnanu.",
    voiceTe: "స్లీప్ కి ముందు బ్రష్ చేస్తున్నాను.",
    icon: "🪥",
    scene: "brushNight",
  },
  {
    key: "cross-date",
    start: 1250,
    end: 1255,
    time: "8:50 PM",
    title: "Cross today's date",
    say: "I cross today's date on the calendar.",
    voice: "Calendar lo today date cross chestunnanu. Ee roju aipoyindi!",
    voiceTe: "క్యాలెండర్ లో టుడే డేట్ క్రాస్ చేస్తున్నాను. ఈ రోజు అయిపోయింది!",
    icon: "📅",
    scene: "crossDate",
    seconds: 5,
  },
  {
    key: "bedtime",
    start: 1255,
    end: 1440,
    time: "8:55 PM",
    title: "Lights off, sleep",
    say: "Lights off. My brother and I talk for a while, then we fall asleep.",
    voice: "Lights off! Nenu, tammudu konchem sepu matladukuni, slow ga sleep ki veltam. Good night!",
    voiceTe: "లైట్స్ ఆఫ్! నేను, తమ్ముడు కొంచెం సేపు మాట్లాడుకుని, స్లో గా స్లీప్ కి వెళ్తాం. గుడ్ నైట్!",
    icon: "🛏️",
    scene: "bedtime",
  },
];

// Steps shown in the timeline (6:30 AM to 8:55 PM)
export const TIMELINE_STEPS = DAILY_ROUTINE.filter(
  (step) => step.showInTimeline !== false
);

export const DAY_START = 390; // 6:30 AM
export const DAY_END = 1255; // 8:55 PM (lights off)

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
/* ---------- voice-over helpers ---------- */

const NUMBER_WORDS = {
  1: ["one", "వన్"], 2: ["two", "టూ"], 3: ["three", "త్రీ"], 4: ["four", "ఫోర్"],
  5: ["five", "ఫైవ్"], 6: ["six", "సిక్స్"], 7: ["seven", "సెవెన్"], 8: ["eight", "ఎయిట్"],
  9: ["nine", "నైన్"], 10: ["ten", "టెన్"], 11: ["eleven", "ఎలెవెన్"], 12: ["twelve", "ట్వెల్వ్"],
  15: ["fifteen", "ఫిఫ్టీన్"], 20: ["twenty", "ట్వెంటీ"], 25: ["twenty five", "ట్వెంటీ ఫైవ్"],
  30: ["thirty", "థర్టీ"], 35: ["thirty five", "థర్టీ ఫైవ్"], 40: ["forty", "ఫార్టీ"],
  45: ["forty five", "ఫార్టీ ఫైవ్"], 50: ["fifty", "ఫిఫ్టీ"], 55: ["fifty five", "ఫిఫ్టీ ఫైవ్"],
};

// "Time six thirty AM." in English letters [0] and Telugu letters [1]
export function spokenTime(minutes) {
  const value = minuteOfDay(Math.round(minutes / 5) * 5);
  const hours = Math.floor(value / 60);
  const mins = value % 60;
  const hour = NUMBER_WORDS[hours % 12 || 12];
  const am = hours < 12;
  if (mins === 0) {
    return [`Time ${hour[0]} o'clock ${am ? "A M" : "P M"}.`, `టైం ${hour[1]} ఓ క్లాక్ ${am ? "ఏ ఎమ్" : "పి ఎమ్"}.`];
  }
  const minute = mins === 5 ? ["o five", "ఓ ఫైవ్"] : mins === 10 ? NUMBER_WORDS[10] : NUMBER_WORDS[mins];
  return [
    `Time ${hour[0]} ${minute[0]} ${am ? "A M" : "P M"}.`,
    `టైం ${hour[1]} ${minute[1]} ${am ? "ఏ ఎమ్" : "పి ఎమ్"}.`,
  ];
}