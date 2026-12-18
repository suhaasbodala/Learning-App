import { COMMON_LINES, COMMON_WORDS, RECIPES, findRecipe } from "./cookingRecipes";

/* =====================================================
   COOKING ASSISTANT – UNDERSTANDING WHAT HE SAYS

   Chrome hears Telugu and gives back Telugu letters (sometimes
   English words in English letters). Everything is turned into
   simple English letters first, so "కెటిల్ తీసుకున్నా" and
   "kettle teesukunna" both become "ketil tisukuna", and then
   compared with the words in cookingRecipes.js.

   decide() never talks or listens itself: it only says what the
   assistant should do next, so it is easy to test.
===================================================== */

/* ---------- Telugu letters → English letters ---------- */

const VOWELS = {
  "అ": "a", "ఆ": "aa", "ఇ": "i", "ఈ": "ee", "ఉ": "u", "ఊ": "oo", "ఋ": "ru",
  "ఎ": "e", "ఏ": "e", "ఐ": "ai", "ఒ": "o", "ఓ": "o", "ఔ": "au",
};

const SIGNS = {
  "ా": "aa", "ి": "i", "ీ": "ee", "ు": "u", "ూ": "oo", "ృ": "ru",
  "ె": "e", "ే": "e", "ై": "ai", "ొ": "o", "ో": "o", "ౌ": "au",
};

const CONSONANTS = {
  "క": "k", "ఖ": "kh", "గ": "g", "ఘ": "gh", "ఙ": "n",
  "చ": "ch", "ఛ": "ch", "జ": "j", "ఝ": "jh", "ఞ": "n",
  "ట": "t", "ఠ": "th", "డ": "d", "ఢ": "dh", "ణ": "n",
  "త": "t", "థ": "th", "ద": "d", "ధ": "dh", "న": "n",
  "ప": "p", "ఫ": "ph", "బ": "b", "భ": "bh", "మ": "m",
  "య": "y", "ర": "r", "ఱ": "r", "ల": "l", "ళ": "l", "వ": "v",
  "శ": "sh", "ష": "sh", "స": "s", "హ": "h",
};

const VIRAMA = "్";

export function teluguToEnglishLetters(text) {
  let out = "";
  let pendingA = false;
  for (const char of String(text)) {
    if (SIGNS[char] !== undefined) {
      out += SIGNS[char];
      pendingA = false;
      continue;
    }
    if (char === VIRAMA) {
      pendingA = false;
      continue;
    }
    if (pendingA) {
      out += "a";
      pendingA = false;
    }
    if (CONSONANTS[char] !== undefined) {
      out += CONSONANTS[char];
      pendingA = true;
    } else if (VOWELS[char] !== undefined) {
      out += VOWELS[char];
    } else if (char === "ం") {
      out += "n";
    } else if (char === "ః") {
      out += "h";
    } else {
      out += char;
    }
  }
  if (pendingA) out += "a";
  return out;
}

/* ---------- make spellings comparable ---------- */

export function normalize(text) {
  let s = teluguToEnglishLetters(text).toLowerCase();
  s = s.replace(/[^a-z\s]/g, " ");
  s = s
    .replace(/tch/g, "c")
    .replace(/ch/g, "c")
    .replace(/sh/g, "s")
    .replace(/th/g, "t")
    .replace(/dh/g, "d")
    .replace(/kh/g, "k")
    .replace(/gh/g, "g")
    .replace(/bh/g, "b")
    .replace(/jh/g, "j")
    .replace(/ph/g, "p")
    .replace(/w/g, "v")
    .replace(/f/g, "p")
    .replace(/z/g, "j")
    .replace(/q/g, "k")
    .replace(/x/g, "ks")
    .replace(/ee/g, "i")
    .replace(/oo/g, "u")
    .replace(/([a-z])\1+/g, "$1");
  return s.replace(/\s+/g, " ").trim();
}

const normalizedCache = new Map();
const norm = (word) => {
  if (!normalizedCache.has(word)) normalizedCache.set(word, normalize(word));
  return normalizedCache.get(word);
};

// a word counts when it starts a word in what was heard
// ("ketil" matches "ketilni" but "apu" does not match "kapu")
export function hasAny(heard, words) {
  const text = ` ${heard} `;
  return words.some((word) => {
    const w = norm(word);
    return w && text.includes(` ${w}`);
  });
}

function closeEnough(a, b) {
  // at most one letter different (for names of 4 or more letters)
  if (a === b) return true;
  if (b.length < 4 || Math.abs(a.length - b.length) > 1) return false;
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j += 1) rows[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      rows[i][j] = Math.min(
        rows[i - 1][j] + 1,
        rows[i][j - 1] + 1,
        rows[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  return rows[a.length][b.length] <= 1;
}

// did he call the assistant? ("hey sita", "సీతా", "sita cheppu")
export function heardName(heard, name) {
  const target = norm(name).replace(/\s/g, "");
  if (!target) return false;
  const words = heard.split(" ");
  // also try two words joined ("si ta")
  const joined = words.map((word, i) => word + (words[i + 1] || ""));
  return [...words, ...joined].some((word) => {
    // "hesita" (hey + sita written together) also counts
    if (word.startsWith(target) || (target.length >= 4 && word.includes(target))) return true;
    const start = word.slice(0, target.length);
    return closeEnough(start, target) || closeEnough(word, target);
  });
}

/* ---------- what to say ---------- */

const pick = (list) => list[Math.floor(Math.random() * list.length)];

export const stepLines = (recipe, index) => [recipe.steps[index].do, recipe.steps[index].careful];

export const ASLEEP = { mode: "asleep", recipeId: null, step: 0 };

export function startRecipe(recipe) {
  return {
    state: { mode: "cooking", recipeId: recipe.id, step: 0 },
    say: [recipe.intro, ...stepLines(recipe, 0)],
    action: "start",
  };
}

export function nextStep(state) {
  const recipe = findRecipe(state.recipeId);
  if (!recipe) return { state, say: [], action: "none" };
  if (state.step >= recipe.steps.length - 1) {
    return {
      state: { mode: "finished", recipeId: recipe.id, step: recipe.steps.length - 1 },
      say: [pick(COMMON_LINES.praise), recipe.finish],
      action: "finish",
    };
  }
  const step = state.step + 1;
  return {
    state: { ...state, mode: "cooking", step },
    say: [pick(COMMON_LINES.praise), ...stepLines(recipe, step)],
    action: "next",
  };
}

export function previousStep(state) {
  const recipe = findRecipe(state.recipeId);
  if (!recipe) return { state, say: [], action: "none" };
  const step = Math.max(0, state.step - 1);
  return {
    state: { ...state, mode: "cooking", step },
    say: [COMMON_LINES.goBack, ...stepLines(recipe, step)],
    action: "back",
  };
}

export function repeatStep(state) {
  const recipe = findRecipe(state.recipeId);
  if (!recipe) return { state, say: [], action: "none" };
  return { state, say: stepLines(recipe, state.step), action: "repeat" };
}

const MAKE_WORDS = ["ceddam", "cedam", "cestam", "ceyali", "cey", "make", "cook", "vandudam", "vanta"];

function decideOne(state, heard, name) {
  const called = heardName(heard, name);

  if (state.mode === "asleep" || state.mode === "finished") {
    if (!called) return null;
    const recipe = RECIPES.find((item) => hasAny(heard, item.names));
    // cooking was paused with "bye": carry on from the same step
    if (state.mode === "asleep" && state.recipeId && (!recipe || recipe.id === state.recipeId)) {
      const paused = findRecipe(state.recipeId);
      if (paused) {
        return {
          state: { ...state, mode: "cooking" },
          say: stepLines(paused, state.step),
          action: "resume",
        };
      }
    }
    if (recipe) return startRecipe(recipe);
    return { state: { ...ASLEEP, mode: "awake" }, say: [COMMON_LINES.wake], action: "wake" };
  }

  if (state.mode === "awake") {
    if (hasAny(heard, COMMON_WORDS.stop)) return { state: ASLEEP, say: [COMMON_LINES.bye], action: "sleep" };
    const recipe = RECIPES.find((item) => hasAny(heard, item.names));
    if (recipe) return startRecipe(recipe);
    if (hasAny(heard, MAKE_WORDS)) return { state, say: [COMMON_LINES.unknownRecipe], action: "unknown-recipe" };
    if (called) return { state, say: [COMMON_LINES.wake], action: "wake" };
    return { state, say: [COMMON_LINES.notUnderstood], action: "not-understood" };
  }

  // cooking
  const recipe = findRecipe(state.recipeId);
  if (!recipe) return null;
  const current = recipe.steps[state.step];

  if (hasAny(heard, COMMON_WORDS.stop)) {
    return { state: { ...state, mode: "asleep" }, say: [COMMON_LINES.bye], action: "sleep" };
  }
  if (hasAny(heard, COMMON_WORDS.back)) return previousStep(state);
  if (hasAny(heard, COMMON_WORDS.repeat)) return repeatStep(state);
  if (hasAny(heard, current.heard) || hasAny(heard, COMMON_WORDS.done)) return nextStep(state);

  const later = recipe.steps.slice(state.step + 1).some((step) => hasAny(heard, step.heard));
  if (later) return { state, say: [COMMON_LINES.notYet, current.do], action: "not-yet" };

  // just called by name in the middle of cooking: say the step again
  if (called) return repeatStep(state);

  // anything else (other talk in the kitchen) is ignored
  return null;
}

/*
  state:        { mode: "asleep" | "awake" | "cooking" | "finished", recipeId, step }
  alternatives: what Chrome heard (it gives a few guesses, best first)
  name:         the assistant's name ("Sita")
  returns null (do nothing) or { state, say: [lines], action, heard }
*/
export function decide(state, alternatives, name) {
  const list = (Array.isArray(alternatives) ? alternatives : [alternatives]).filter(Boolean);
  for (const raw of list) {
    const heard = normalize(raw);
    if (!heard) continue;
    const result = decideOne(state, heard, name);
    if (result) return { ...result, heard: raw };
  }
  return null;
}