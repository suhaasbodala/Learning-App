/* =====================================================
   SITA'S VOICE (Vercel server function)  →  POST /api/sita-voice

   Turns Sita's Telugu sentence into natural speech with Google
   Gemini text-to-speech and sends back a WAV sound.
   Uses the same secret key as /api/sita:
     GEMINI_API_KEY      (Vercel → Settings → Environment Variables)
   Optional settings:
     GEMINI_TTS_MODEL    a different Gemini voice model
     GEMINI_VOICE        a different voice (default "Zephyr", bright female)
===================================================== */

const MODELS = [
  process.env.GEMINI_TTS_MODEL,
  "gemini-3.1-flash-tts-preview",
  "gemini-2.5-flash-preview-tts",
].filter(Boolean);

const VOICE = process.env.GEMINI_VOICE || "Zephyr";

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

// raw 16-bit mono sound → WAV file the browser can play
function pcmToWav(pcm, sampleRate) {
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

async function speakWith(model, text, key) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        signal: controller.signal,
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text }] }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } },
          },
        }),
      }
    );
    if (!response.ok) return { status: response.status };
    const data = await response.json();
    const parts = (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
    const audio = parts.find((part) => part.inlineData && part.inlineData.data);
    if (!audio) return { status: 502 };
    const mime = String(audio.inlineData.mimeType || "");
    const bytes = Buffer.from(audio.inlineData.data, "base64");
    if (/wav/i.test(mime) || bytes.slice(0, 4).toString() === "RIFF") return { status: 200, wav: bytes };
    const rate = Number((mime.match(/rate=(\d+)/) || [])[1]) || 24000;
    return { status: 200, wav: pcmToWav(bytes, rate) };
  } catch (error) {
    return { status: error && error.name === "AbortError" ? 504 : 502 };
  } finally {
    clearTimeout(timer);
  }
}

module.exports = async function handler(req, res) {
  allowBrowser(res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "use-post" });

  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(503).json({ error: "no-key" });

  const text = String(readBody(req).text || "").trim().slice(0, 500);
  if (!text) return res.status(400).json({ error: "no-text" });

  // each voice model has its own free limit, so try the next one if needed
  let busy = false;
  for (const model of MODELS) {
    const result = await speakWith(model, text, key);
    if (result.wav) {
      res.setHeader("Content-Type", "audio/wav");
      res.setHeader("Cache-Control", "no-store");
      return res.status(200).send(result.wav);
    }
    if (result.status === 429) busy = true;
  }
  return res.status(busy ? 429 : 502).json({ error: busy ? "busy" : "voice-error" });
};