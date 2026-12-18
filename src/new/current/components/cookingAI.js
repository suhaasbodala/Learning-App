import { RECIPES } from "./cookingRecipes";

/* =====================================================
   COOKING – TALKING TO SITA'S AI (Google Gemini)
   The app never holds the secret key. It calls the two server
   functions in the project's "api" folder on Vercel:
     /api/sita        → Sita's answer + what to do next
     /api/sita-voice  → Sita's answer as natural Telugu speech

   When the app runs with "npm start" on the laptop there are no
   server functions; then set REACT_APP_SITA_API in the .env file
   to the Vercel address (e.g. https://my-app.vercel.app) to use
   the AI from the laptop too. Without it, Sita uses simple mode.
===================================================== */

const BASE = (process.env.REACT_APP_SITA_API || "").replace(/\/$/, "");

// why the AI could not answer
export class SitaError extends Error {
  constructor(kind, detail = "") {
    super(kind);
    this.kind = kind; // "not-set-up" | "no-key" | "busy" | "offline" | "slow" | "ai-error"
    this.detail = detail; // extra words from Google, shown small on screen
  }
}

const recipeSummary = RECIPES.map((recipe) => ({
  id: recipe.id,
  title: recipe.title,
  steps: recipe.steps.map((step) => ({ do: step.do.say, careful: step.careful.say })),
}));

async function post(path, body, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(`${BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (error) {
    throw new SitaError(error && error.name === "AbortError" ? "slow" : "offline");
  } finally {
    clearTimeout(timer);
  }
}

async function failure(response) {
  if (response.status === 404) return new SitaError("not-set-up");
  if (response.status === 429) return new SitaError("busy");
  let kind = "ai-error";
  let detail = `${response.status}`;
  try {
    const data = await response.json();
    if (data.error === "no-key") kind = "no-key";
    if (data.error === "slow") kind = "slow";
    if (data.status) detail = `${data.status} ${String(data.detail || "").slice(0, 120)}`;
  } catch (error) {
    // the page that answered was not our function (not set up)
    kind = "not-set-up";
  }
  return new SitaError(kind, detail);
}

/*
  heard:   what Chrome heard (a few guesses)
  history: [{ who: "child" | "sita", text }]
  state:   { mode, recipeId, step }
  returns { reply, replyTelugu, action, recipeId, stepNumber }
*/
export async function askSita({ heard, history, state, assistantName, childName }) {
  const response = await post(
    "/api/sita",
    { heard, history, state, assistantName, childName, recipes: recipeSummary },
    22000
  );
  if (!response.ok) throw await failure(response);
  const type = response.headers.get("content-type") || "";
  if (!type.includes("json")) throw new SitaError("not-set-up");
  return response.json();
}

/* ---------- natural voice ---------- */

const voiceCache = new Map(); // same sentence → same sound, no new request

// the screen can listen for why the natural voice is not working
const voiceListeners = new Set();
export const onVoiceProblem = (listener) => {
  voiceListeners.add(listener);
  return () => voiceListeners.delete(listener);
};
const tellVoiceProblem = (text) => voiceListeners.forEach((listener) => listener(text));
let voiceRestUntil = 0; // after "busy", use the device voice for a minute

export async function sitaVoice(text) {
  const key = String(text || "").trim();
  if (!key) throw new SitaError("ai-error");
  if (voiceCache.has(key)) return voiceCache.get(key);
  if (Date.now() < voiceRestUntil) throw new SitaError("busy");

  let response;
  try {
    response = await post("/api/sita-voice", { text: key }, 30000);
  } catch (error) {
    tellVoiceProblem(`Natural voice: ${error.kind}. Using the device voice.`);
    throw error;
  }
  if (!response.ok) {
    const error = await failure(response);
    if (error.kind === "busy") voiceRestUntil = Date.now() + 60000;
    if (error.kind === "not-set-up" || error.kind === "no-key") voiceRestUntil = Date.now() + 10 * 60000;
    tellVoiceProblem(
      `Natural voice not working (${error.kind}${error.detail ? ` ${error.detail}` : ""}). Using the device voice.`
    );
    throw error;
  }
  const blob = await response.blob();
  if (!blob.size || !(blob.type || "").includes("audio")) {
    tellVoiceProblem("Natural voice not working (no sound came back). Using the device voice.");
    throw new SitaError("not-set-up");
  }
  tellVoiceProblem("");
  voiceCache.set(key, blob);
  if (voiceCache.size > 60) voiceCache.delete(voiceCache.keys().next().value);
  return blob;
}

export const SITA_ERROR_TEXT = {
  "not-set-up": "AI is not connected yet (it works on the Vercel website after the key is added). Using simple mode.",
  "no-key": "AI key is missing in Vercel settings. Using simple mode.",
  busy: "AI is busy (free limit). Using simple mode for a moment.",
  offline: "No internet. Using simple mode.",
  slow: "AI is slow right now. Using simple mode.",
  "ai-error": "AI had a problem. Using simple mode.",
};