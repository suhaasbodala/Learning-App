/* =====================================================
   SITA'S BRAIN (Vercel server function)  →  POST /api/sita

   The app sends what the child said, the recipe and the step he
   is on. Google Gemini answers like an assistant in everyday
   Tenglish and says what the app should do next (start a recipe,
   go to the next step, ...).

   The secret Gemini key lives ONLY in Vercel:
     Vercel → Project → Settings → Environment Variables
       GEMINI_API_KEY = (key from aistudio.google.com)
   Optional:
       GEMINI_MODEL   = a different Gemini model name
===================================================== */

const MODEL = process.env.GEMINI_MODEL || "gemini-flash-lite-latest";
const ACTIONS = ["none", "start_recipe", "next_step", "previous_step", "go_to_step", "finish", "sleep"];

const clip = (value, max) => String(value == null ? "" : value).slice(0, max);

function allowBrowser(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  try {
    return JSON.parse(req.body || "{}");
  } catch (error) {
    return {};
  }
}

function buildInstructions({ assistantName, childName, recipes, state }) {
  const recipeText = recipes
    .map(
      (recipe) =>
        `Recipe id "${recipe.id}" – ${recipe.title}\n` +
        recipe.steps
          .map((step) => `  Step ${step.number}: ${step.do}  (Precaution: ${step.careful})`)
          .join("\n")
    )
    .join("\n\n");

  const where =
    state.recipeId && state.mode !== "awake"
      ? `The child is now making "${state.recipeId}", on Step ${state.step + 1}.` +
        (state.mode === "finished" ? " The recipe is already finished." : "")
      : "No recipe has started yet.";

  return `You are ${assistantName}, a warm, cheerful voice assistant in a kids' learning app, helping a young child${
    childName ? ` named ${childName}` : ""
  } cook in the kitchen, step by step. The child talks to you in Telugu (speech turned into text, so words may be misheard or misspelled). Guess what he means.

HOW TO TALK
- Reply in everyday spoken Tenglish: Telugu words written in English letters mixed with simple English words, the way Hyderabad families talk ("Super! Ippudu kettle teesko", "happy ga undi"). Never formal or bookish Telugu.
- Very short: 1 or 2 short sentences, at most 30 words. Friendly and encouraging.
- Also give the SAME reply in Telugu script (for the voice to read).
- Never ask personal questions (no questions about his family, school, address, feelings about people, etc.).

SAFETY COMES FIRST
- Hot water, kettle, stove, steam, knife, electric switch and plug: always with amma or nanna. Never tell the child to do these alone.
- When moving to a step, say what to do AND its precaution.
- If he wants to do something unsafe, kindly say no and tell him to ask amma or nanna.

STEPS
- Only these recipes exist:
${recipeText}
- ${where}
- If he says he finished the current step (in any words, e.g. "kettle teesukunna", "aipoyindi", "ready"), use action "next_step" and in the reply praise him, then tell the NEXT step and its precaution. If it was the last step, use "finish" and celebrate.
- If he talks about a later step before finishing the current one, keep action "none" and kindly tell him to do the current step first.
- If he wants to start a recipe, use "start_recipe" with its recipe_id; the reply says to call amma/nanna, then gives Step 1 and its precaution.
- If he asks for a recipe that is not in the list, say you know only the listed recipes for now.
- "malli cheppu" or similar: repeat the current step (action "none"). "venakki"/"back": "previous_step". Going to a step by number: "go_to_step" with step_number (1 = first step).
- He may ask questions about cooking, food or safety ("water enduku boil cheyali?"): answer simply and correctly, then remind him of the current step.
- Other topics: answer in one gentle sentence and bring him back to cooking.
- If he says bye / stop / aapu: action "sleep", say a short bye.
- If the words are clearly not meant for you (people talking in the kitchen, noise, half sentences), reply with empty strings and action "none".

ANSWER FORMAT – only this JSON, nothing else:
{"reply": "<Tenglish reply or empty>", "reply_telugu": "<same reply in Telugu script or empty>", "action": "${ACTIONS.join(
    '" | "'
  )}", "recipe_id": "<recipe id or empty>", "step_number": <number or 0>}`;
}

function parseJson(text) {
  const cleaned = String(text || "")
    .replace(/^```(json)?/i, "")
    .replace(/```$/, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch (error) {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) return JSON.parse(cleaned.slice(start, end + 1));
    throw error;
  }
}

module.exports = async function handler(req, res) {
  allowBrowser(res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "use-post" });

  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({ error: "no-key" });

  const body = readBody(req);
  const heard = (Array.isArray(body.heard) ? body.heard : [body.heard])
    .filter(Boolean)
    .slice(0, 3)
    .map((item) => clip(item, 300));
  if (!heard.length) return res.status(400).json({ error: "nothing-heard" });

  const recipes = (Array.isArray(body.recipes) ? body.recipes : []).slice(0, 10).map((recipe) => ({
    id: clip(recipe.id, 40),
    title: clip(recipe.title, 60),
    steps: (Array.isArray(recipe.steps) ? recipe.steps : []).slice(0, 30).map((step, index) => ({
      number: index + 1,
      do: clip(step.do, 200),
      careful: clip(step.careful, 200),
    })),
  }));

  const state = {
    mode: clip(body.state && body.state.mode, 20),
    recipeId: clip(body.state && body.state.recipeId, 40),
    step: Math.max(0, Number(body.state && body.state.step) || 0),
  };

  const history = (Array.isArray(body.history) ? body.history : []).slice(-10).map((turn) => ({
    role: turn.who === "sita" ? "model" : "user",
    parts: [{ text: clip(turn.text, 300) }],
  }));

  const contents = [
    ...history,
    {
      role: "user",
      parts: [
        {
          text:
            heard.length > 1
              ? `Child said (speech guesses, best first): ${heard.map((item) => `"${item}"`).join(" or ")}`
              : `Child said: "${heard[0]}"`,
        },
      ],
    },
  ];

  // Gemini wants turns that start with the child and take turns:
  // join turns from the same side and drop a leading answer
  const turns = [];
  contents.forEach((turn) => {
    const last = turns[turns.length - 1];
    if (last && last.role === turn.role) last.parts[0].text += `\n${turn.parts[0].text}`;
    else turns.push({ role: turn.role, parts: [{ text: turn.parts[0].text }] });
  });
  while (turns.length && turns[0].role !== "user") turns.shift();

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(MODEL)}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        signal: controller.signal,
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: buildInstructions({
                  assistantName: clip(body.assistantName, 20) || "Sita",
                  childName: clip(body.childName, 20),
                  recipes,
                  state,
                }),
              },
            ],
          },
          contents: turns,
          generationConfig: { responseMimeType: "application/json", temperature: 0.6, maxOutputTokens: 400 },
        }),
      }
    );

    if (response.status === 429) return res.status(429).json({ error: "busy" });
    if (!response.ok) {
      const detail = clip(await response.text(), 300);
      return res.status(502).json({ error: "ai-error", status: response.status, detail });
    }

    const data = await response.json();
    const parts = (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
    const answer = parseJson(parts.map((part) => part.text || "").join(""));

    const action = ACTIONS.includes(answer.action) ? answer.action : "none";
    return res.status(200).json({
      reply: clip(answer.reply, 400),
      replyTelugu: clip(answer.reply_telugu, 600),
      action,
      recipeId: clip(answer.recipe_id, 40),
      stepNumber: Number(answer.step_number) || 0,
    });
  } catch (error) {
    const timedOut = error && error.name === "AbortError";
    return res.status(timedOut ? 504 : 502).json({ error: timedOut ? "slow" : "ai-error" });
  } finally {
    clearTimeout(timer);
  }
};