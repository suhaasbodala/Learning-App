import React, { useCallback, useEffect, useRef, useState } from "react";
import "./Cooking.css";
import { RECIPES, findRecipe } from "./cookingRecipes";
import {
  ASLEEP,
  decide,
  heardName,
  nextStep,
  normalize,
  previousStep,
  repeatStep,
  startRecipe,
} from "./cookingBrain";
import { askSita, onVoiceProblem, SITA_ERROR_TEXT } from "./cookingAI";
import { Listener, canListen, speakLines, stopSpeaking } from "./cookingVoice";
import CookingStepArt from "./CookingStepArt";

/* =====================================================
   COOKING WITH SITA
   Opened from the Cooking button on the Home page.

   • Sita starts listening as soon as Cooking opens.
   • He wakes her with her name ("Hey Sita"). After that she hears
     everything he says and answers like an AI (Google Gemini),
     in everyday Tenglish, with her natural Telugu voice.
   • While a recipe is going on she keeps listening without the
     name, and moves the steps when he says what he finished.
     "Bye" puts her to sleep; her name wakes her again.
   • If the AI cannot be reached (not set up yet, free limit,
     no internet) she uses simple mode: fixed sentences and
     key words (cookingBrain.js), so cooking never gets stuck.
   • Every step also has Done ✓ / Back / Say again buttons.

   Recipes and sentences:  cookingRecipes.js
   Simple mode:            cookingBrain.js
   AI and natural voice:   cookingAI.js  (+ api/sita.js, api/sita-voice.js)
   Listening / talking:    cookingVoice.js
   Animations:             CookingStepArt.jsx
===================================================== */

const NAME_KEY = "cooking-assistant-name";
const SLEEP_AFTER_MS = 45000; // goes back to sleep when nobody talks to her (not while cooking)

const savedName = () => {
  try {
    return window.localStorage.getItem(NAME_KEY) || "Sita";
  } catch (error) {
    return "Sita";
  }
};

const childName = () => {
  try {
    const saved = JSON.parse(window.localStorage.getItem("kid-name") || "null");
    return (saved && saved.name) || "";
  } catch (error) {
    return "";
  }
};

const STATUS_TEXT = {
  off: "",
  listening: "🎤 Microphone is on",
  paused: "🔈 Talking…",
  blocked: "Microphone is not allowed. In Chrome tap the lock icon next to the address → Microphone → Allow, then tap Listen.",
  offline: "Voice needs internet. Check the internet connection.",
  "no-mic": "No microphone found. Check that the microphone is connected and not used by another app.",
  "no-telugu": "This browser cannot listen in Telugu, so Sita listens in English. Use Google Chrome for Telugu.",
  unsupported: "This browser cannot listen. Please open the app in Google Chrome. You can still use the buttons.",
};

const statusText = (status) =>
  STATUS_TEXT[status] !== undefined
    ? STATUS_TEXT[status]
    : status.startsWith("error:")
    ? `Microphone problem (${status.slice(6)}). Tap Pause, then Listen.`
    : "";

export default function Cooking({ onBack }) {
  const [screen, setScreen] = useState("home"); // home | recipe
  const [openRecipeId, setOpenRecipeId] = useState(RECIPES[0].id);
  const [talk, setTalk] = useState(ASLEEP);
  const [awake, setAwake] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [name, setName] = useState(savedName);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(name);
  const [voiceOn, setVoiceOn] = useState(false);
  const [status, setStatus] = useState("off");
  const [saying, setSaying] = useState(null);
  const [lastHeard, setLastHeard] = useState("");
  const [hearing, setHearing] = useState("");
  const [notice, setNotice] = useState("");
  const [voiceNotice, setVoiceNotice] = useState("");

  // shows why Google's natural voice is not working (if it is not)
  useEffect(() => onVoiceProblem(setVoiceNotice), []);

  const talkRef = useRef(talk);
  const awakeRef = useRef(false);
  const thinkingRef = useRef(false);
  const nameRef = useRef(name);
  const historyRef = useRef([]);
  const listenerRef = useRef(null);
  const speakIdRef = useRef(0);
  const wakeLockRef = useRef(null);
  const lastTalkAtRef = useRef(Date.now());

  nameRef.current = name;

  const setTalkState = (state) => {
    talkRef.current = state;
    setTalk(state);
  };

  const setAwakeState = (value) => {
    awakeRef.current = value;
    setAwake(value);
  };

  const remember = (who, text) => {
    if (!text) return;
    historyRef.current = [...historyRef.current, { who, text }].slice(-12);
  };

  /* ---------- talking ---------- */

  const speak = useCallback(async (lines) => {
    const list = (lines || []).filter((line) => line && (line.say || line.te));
    if (!list.length) return;
    stopSpeaking();
    const myTurn = speakIdRef.current + 1;
    speakIdRef.current = myTurn;
    const listener = listenerRef.current;
    if (listener) listener.pause();
    await speakLines(list, (line) => {
      if (speakIdRef.current === myTurn) setSaying(line);
    });
    if (speakIdRef.current !== myTurn) return;
    if (listener) listener.resume();
  }, []);

  const showRecipeOf = (state) => {
    if (state.recipeId && state.mode !== "awake") {
      setOpenRecipeId(state.recipeId);
      setScreen("recipe");
    }
  };

  // a result from simple mode or from the buttons
  const respond = useCallback(
    (result) => {
      if (!result) return;
      setTalkState(result.state);
      showRecipeOf(result.state);
      if (result.state.mode === "asleep") setAwakeState(false);
      if (result.state.mode === "awake") setAwakeState(true);
      remember("sita", (result.say || []).map((line) => line.say).join(" "));
      speak(result.say);
    },
    [speak]
  );

  /* ---------- the AI's answer → steps on screen ---------- */

  const applyAi = useCallback(
    (answer) => {
      const now = talkRef.current;
      let state = now;
      const recipe = findRecipe(now.recipeId);

      switch (answer.action) {
        case "start_recipe": {
          const chosen = findRecipe(answer.recipeId) || (RECIPES.length === 1 ? RECIPES[0] : null);
          if (chosen) state = { mode: "cooking", recipeId: chosen.id, step: 0 };
          break;
        }
        case "next_step":
          if (recipe) {
            state =
              now.step >= recipe.steps.length - 1
                ? { ...now, mode: "finished", step: recipe.steps.length - 1 }
                : { ...now, mode: "cooking", step: now.step + 1 };
          }
          break;
        case "previous_step":
          if (recipe) state = { ...now, mode: "cooking", step: Math.max(0, now.step - 1) };
          break;
        case "go_to_step":
          if (recipe) {
            const step = Math.min(recipe.steps.length - 1, Math.max(0, (answer.stepNumber || 1) - 1));
            state = { ...now, mode: "cooking", step };
          }
          break;
        case "finish":
          if (recipe) state = { ...now, mode: "finished", step: recipe.steps.length - 1 };
          break;
        case "sleep":
          state = now.recipeId && now.mode === "cooking" ? { ...now, mode: "asleep" } : ASLEEP;
          setAwakeState(false);
          break;
        default:
          break;
      }

      if (state !== now) {
        setTalkState(state);
        showRecipeOf(state);
      }
      if (answer.reply) {
        remember("sita", answer.reply);
        speak([{ say: answer.reply, te: answer.replyTelugu || "" }]);
      }
    },
    [speak]
  );

  /* ---------- what he said ---------- */

  const onHeard = useCallback(
    async (alternatives) => {
      const best = alternatives[0] || "";
      setLastHeard(best);
      if (thinkingRef.current) return; // still answering the last sentence

      const called = alternatives.some((item) => heardName(normalize(item), nameRef.current));
      const now = talkRef.current;
      const cooking = now.mode === "cooking";

      // asleep: only her name wakes her up
      if (!awakeRef.current && !cooking && !called) return;

      lastTalkAtRef.current = Date.now();
      let state = now;
      if (!awakeRef.current) {
        setAwakeState(true);
        // cooking paused with "bye": carry on from the same step
        if (now.mode === "asleep" && now.recipeId) state = { ...now, mode: "cooking" };
        else if (now.mode === "asleep" || now.mode === "finished") state = { ...ASLEEP, mode: "awake" };
        setTalkState(state);
      }

      thinkingRef.current = true;
      setThinking(true);
      try {
        const answer = await askSita({
          heard: alternatives,
          history: historyRef.current,
          state,
          assistantName: nameRef.current,
          childName: childName(),
        });
        setNotice("");
        remember("child", best);
        // she was called by name but the AI kept quiet: answer anyway
        if (called && !answer.reply && (!answer.action || answer.action === "none")) {
          const result = decide(state, alternatives, nameRef.current);
          if (result) {
            respond(result);
            return;
          }
        }
        applyAi(answer);
      } catch (error) {
        // simple mode: fixed sentences and key words
        setNotice(
          `${SITA_ERROR_TEXT[error.kind] || SITA_ERROR_TEXT["ai-error"]}${error.detail ? ` (${error.detail})` : ""}`
        );
        const result = decide(state, alternatives, nameRef.current);
        remember("child", best);
        if (result) respond(result);
      } finally {
        thinkingRef.current = false;
        setThinking(false);
      }
    },
    [applyAi, respond]
  );

  /* ---------- microphone ---------- */

  const keepScreenOn = async (on) => {
    try {
      if (on && navigator.wakeLock && !wakeLockRef.current) {
        wakeLockRef.current = await navigator.wakeLock.request("screen");
        wakeLockRef.current.addEventListener("release", () => {
          wakeLockRef.current = null;
        });
      }
      if (!on && wakeLockRef.current) {
        await wakeLockRef.current.release();
        wakeLockRef.current = null;
      }
    } catch (error) {
      // keeping the screen on is optional
    }
  };

  const onHeardRef = useRef(onHeard);
  onHeardRef.current = onHeard;

  const startVoice = useCallback(() => {
    if (!canListen()) {
      setStatus("unsupported");
      return;
    }
    if (!listenerRef.current) {
      listenerRef.current = new Listener({
        onHeard: (alternatives) => onHeardRef.current(alternatives),
        onHearing: setHearing,
        onStatus: setStatus,
      });
    }
    listenerRef.current.start();
    setVoiceOn(true);
    keepScreenOn(true);
  }, []);

  const stopVoice = () => {
    if (listenerRef.current) listenerRef.current.stop();
    stopSpeaking();
    setVoiceOn(false);
    setSaying(null);
    setAwakeState(false);
    keepScreenOn(false);
  };

  // Sita starts listening as soon as Cooking opens; everything stops on leaving
  useEffect(() => {
    startVoice();
    return () => {
      if (listenerRef.current) listenerRef.current.stop();
      stopSpeaking();
      if (wakeLockRef.current) wakeLockRef.current.release().catch(() => {});
    };
  }, [startVoice]);

  // the screen lock is dropped when the app is hidden; take it again
  useEffect(() => {
    const again = () => {
      if (document.visibilityState === "visible" && voiceOn) keepScreenOn(true);
    };
    document.addEventListener("visibilitychange", again);
    return () => document.removeEventListener("visibilitychange", again);
  }, [voiceOn]);

  // back to sleep when nobody talks to her for a while (not while cooking)
  useEffect(() => {
    if (!awake) return undefined;
    const timer = setInterval(() => {
      if (talkRef.current.mode === "cooking") return;
      if (Date.now() - lastTalkAtRef.current > SLEEP_AFTER_MS && !thinkingRef.current) {
        setAwakeState(false);
        if (talkRef.current.mode === "awake") setTalkState(ASLEEP);
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [awake]);

  /* ---------- buttons ---------- */

  const recipe = findRecipe(openRecipeId) || RECIPES[0];
  const startedThis = talk.recipeId === recipe.id && talk.mode !== "awake";
  const finishedThis = talk.recipeId === recipe.id && talk.mode === "finished";

  const button = (result, note) => {
    remember("child", note);
    lastTalkAtRef.current = Date.now();
    respond(result);
    setAwakeState(true);
  };

  const startCooking = () => button(startRecipe(recipe), `(pressed Start cooking: ${recipe.title})`);
  const doneStep = () => button(nextStep({ ...talkRef.current, mode: "cooking" }), "(pressed Done)");
  const backStep = () => button(previousStep({ ...talkRef.current, mode: "cooking" }), "(pressed Back)");
  const sayAgain = () => button(repeatStep({ ...talkRef.current, mode: "cooking" }), "(pressed Say again)");

  const leaveRecipe = () => {
    stopSpeaking();
    setSaying(null);
    setTalkState(ASLEEP);
    setAwakeState(false);
    historyRef.current = [];
    setScreen("home");
  };

  const saveName = () => {
    const clean = draftName.trim().slice(0, 20);
    if (!clean) return;
    setName(clean);
    try {
      window.localStorage.setItem(NAME_KEY, clean);
    } catch (error) {
      // remembering is optional
    }
    setEditingName(false);
  };

  /* ---------- Sita's bar (on every Cooking screen) ---------- */

  const hint = !voiceOn ? (
    <>
      {name} is not listening. Tap <b>Listen</b>.
    </>
  ) : thinking ? (
    <>{name} is thinking…</>
  ) : awake || talk.mode === "cooking" ? (
    <>{name} is listening – talk to her</>
  ) : (
    <>
      Say <b>"Hey {name}"</b>
    </>
  );

  const voiceBar = (
    <section
      className={`ck-voice-bar ${voiceOn ? "ck-voice-on" : ""} ${awake ? "ck-awake" : ""} ${
        thinking ? "ck-thinking" : ""
      } ck-status-${status}`}
    >
      <div className="ck-sita-face" aria-hidden="true">
        <span className="ck-sita-icon">{thinking ? "💭" : awake || talk.mode === "cooking" ? "👂" : "😴"}</span>
      </div>
      <div className="ck-voice-info">
        <p className="ck-voice-hint">{hint}</p>
        {statusText(status) && <p className="ck-voice-status">{statusText(status)}</p>}
        {notice && <p className="ck-voice-notice">{notice}</p>}
        {voiceNotice && <p className="ck-voice-notice">{voiceNotice}</p>}
        {voiceOn && hearing && <p className="ck-voice-heard">Hearing: "{hearing}"…</p>}
        {voiceOn && !hearing && lastHeard && <p className="ck-voice-heard">Heard: "{lastHeard}"</p>}
      </div>
      <button type="button" className="ck-voice-button" onClick={voiceOn ? stopVoice : startVoice}>
        {voiceOn ? "⏸ Pause" : "🎤 Listen"}
      </button>
    </section>
  );

  const bubble = saying && (
    <div className="ck-bubble" aria-live="polite">
      <span className="ck-bubble-name">{name}:</span> {saying.say}
    </div>
  );

  /* ---------- screens ---------- */

  if (screen === "recipe") {
    const step = recipe.steps[Math.min(talk.step || 0, recipe.steps.length - 1)];

    return (
      <div className="new-page ck-page">
        <button className="top-back-button" onClick={leaveRecipe} type="button">
          ← BACK
        </button>

        <h1>
          {recipe.icon} {recipe.title}
        </h1>

        {voiceBar}
        {bubble}

        {!startedThis && (
          <section className="ck-recipe-start">
            <div className="ck-art-wrap">
              <CookingStepArt art="intro" />
            </div>
            <div className="ck-start-info">
              <div className="ck-card">
                <h2>🧺 What we need</h2>
                <ul>
                  {recipe.ingredients.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <h3>Things</h3>
                <ul>
                  {recipe.tools.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="ck-card ck-careful">
                <h2>⚠️ Before you start</h2>
                <ul>
                  {recipe.beforeStart.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <button type="button" className="ck-big-button" onClick={startCooking}>
                ▶ Start cooking
              </button>
            </div>
          </section>
        )}

        {startedThis && !finishedThis && (
          <section className="ck-cooking">
            <div className="ck-progress" aria-label={`Step ${talk.step + 1} of ${recipe.steps.length}`}>
              {recipe.steps.map((item, index) => (
                <span
                  key={item.id}
                  className={index < talk.step ? "ck-dot ck-dot-done" : index === talk.step ? "ck-dot ck-dot-now" : "ck-dot"}
                />
              ))}
              <b>
                Step {talk.step + 1} of {recipe.steps.length}
              </b>
            </div>

            <div className="ck-step-layout">
              <div className="ck-art-wrap">
                <CookingStepArt art={step.art} />
              </div>

              <div className="ck-step-text">
                <p className="ck-step-title">{step.title}</p>
                <p className="ck-step-do">{step.do.say}</p>
                <div className="ck-card ck-careful">
                  <span className="ck-careful-icon">⚠️</span>
                  <p>{step.careful.say}</p>
                </div>

                <div className="ck-step-buttons">
                  <button type="button" className="ck-btn" onClick={backStep} disabled={talk.step === 0}>
                    ◀ Back
                  </button>
                  <button type="button" className="ck-btn" onClick={sayAgain}>
                    🔁 Say again
                  </button>
                  <button type="button" className="ck-done-button" onClick={doneStep}>
                    Done ✓
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {finishedThis && (
          <section className="ck-finished">
            <div className="ck-art-wrap">
              <CookingStepArt art="serve" />
            </div>
            <div className="ck-step-text">
              <p className="ck-finished-title">🎉 {recipe.title} ready!</p>
              <p className="ck-step-do">{recipe.finish.say}</p>
              <div className="ck-step-buttons">
                <button type="button" className="ck-btn" onClick={startCooking}>
                  🔁 Make again
                </button>
                <button type="button" className="ck-done-button" onClick={leaveRecipe}>
                  Back to recipes
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    );
  }

  /* home */
  return (
    <div className="new-page ck-page">
      <button
        className="top-back-button"
        onClick={() => {
          stopVoice();
          onBack();
        }}
        type="button"
      >
        ← BACK
      </button>

      <h1>Cooking</h1>
      <p className="number-sense-subtitle">Let's cook with {name}!</p>

      {voiceBar}
      {bubble}

      <section className="ck-card ck-name-card">
        {editingName ? (
          <div className="ck-name-edit">
            <label htmlFor="ck-name-input">Assistant name</label>
            <input
              id="ck-name-input"
              value={draftName}
              maxLength={20}
              onChange={(event) => setDraftName(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && saveName()}
              placeholder="Sita"
            />
            <button type="button" className="ck-btn ck-btn-primary" onClick={saveName}>
              Save
            </button>
            <button
              type="button"
              className="ck-btn ck-btn-light"
              onClick={() => {
                setDraftName(name);
                setEditingName(false);
              }}
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="ck-name-show">
            <span>
              Assistant name: <b>{name}</b>
            </span>
            <button
              type="button"
              className="ck-btn ck-btn-light"
              onClick={() => {
                setDraftName(name);
                setEditingName(true);
              }}
            >
              ✏️ Change
            </button>
          </div>
        )}
      </section>

      <h2 className="ck-section-title">Recipes</h2>
      <div className="game-tabs">
        {RECIPES.map((item) => (
          <button
            key={item.id}
            className="game-card"
            onClick={() => {
              setOpenRecipeId(item.id);
              setScreen("recipe");
            }}
            type="button"
          >
            <div className="game-icon">{item.icon}</div>
            <span>{item.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
}