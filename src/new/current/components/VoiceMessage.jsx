import React, { useCallback, useEffect, useRef, useState } from "react";

/* =====================================================
   VOICE MESSAGE for a Scheduler event: record, listen,
   record again, remove. Used in "Add event" and on every
   event of the day.

   seconds   length of the saved message, or null (none yet)
   getBlob   () => Promise<Blob>, called when it is played
   onRecord  (blob, seconds) => void
   onRemove  () => void
   canRecord false for events that are over
===================================================== */

export const MAX_VOICE_SECONDS = 60;
const STARTED = "planner-voice-started"; // only one message at a time

const TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];

const clock = (seconds) => {
  const safe = Math.max(0, Math.round(seconds || 0));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
};

const SHAPES = {
  mic: (
    <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" />
    </g>
  ),
  play: <path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8A.8.8 0 0 0 8 5.2Z" fill="currentColor" />,
  pause: (
    <g fill="currentColor">
      <rect x="6" y="5" width="4.4" height="14" rx="1.4" />
      <rect x="13.6" y="5" width="4.4" height="14" rx="1.4" />
    </g>
  ),
  stop: <rect x="6" y="6" width="12" height="12" rx="2.4" fill="currentColor" />,
  bin: (
    <path
      d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10.3 11v5.5M13.7 11v5.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ),
};

export function Shape({ name, size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ display: "block", flex: "none" }}>
      {SHAPES[name]}
    </svg>
  );
}

export default function VoiceMessage({ seconds, getBlob, onRecord, onRemove, canRecord = true, onBusy }) {
  const [recording, setRecording] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [problem, setProblem] = useState("");

  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const audioRef = useRef(null);
  const urlRef = useRef("");
  const startedRef = useRef(0);
  const mountedRef = useRef(true);
  const meRef = useRef({});
  const onRecordRef = useRef(onRecord);
  onRecordRef.current = onRecord;

  const stopPlaying = useCallback(() => {
    if (audioRef.current) audioRef.current.pause();
    audioRef.current = null;
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = "";
    if (mountedRef.current) {
      setPlaying(false);
      setTime(0);
    }
  }, []);

  const closeMicrophone = () => {
    if (streamRef.current) streamRef.current.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopPlaying();
      const recorder = recorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        recorder.onstop = null;
        recorder.stop();
      }
      closeMicrophone();
    };
  }, [stopPlaying]);

  // another message started: stop this one
  useEffect(() => {
    const onOther = (event) => {
      if (event.detail !== meRef.current) stopPlaying();
    };
    window.addEventListener(STARTED, onOther);
    return () => window.removeEventListener(STARTED, onOther);
  }, [stopPlaying]);

  useEffect(() => {
    if (onBusy) onBusy(recording);
  }, [recording, onBusy]);

  // time of the recording; it stops by itself after a minute
  useEffect(() => {
    if (!recording) return undefined;
    const timer = setInterval(() => {
      const passed = (Date.now() - startedRef.current) / 1000;
      setTime(Math.min(passed, MAX_VOICE_SECONDS));
      if (passed >= MAX_VOICE_SECONDS && recorderRef.current.state === "recording") recorderRef.current.stop();
    }, 200);
    return () => clearInterval(timer);
  }, [recording]);

  const tellOthers = () => window.dispatchEvent(new CustomEvent(STARTED, { detail: meRef.current }));

  const record = async () => {
    setProblem("");
    stopPlaying();
    tellOthers();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === "undefined") {
      setProblem("Recording is not possible in this browser.");
      return;
    }

    let stream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (error) {
      setProblem(
        error && error.name === "NotFoundError"
          ? "No microphone was found."
          : "Please allow the microphone, then try again."
      );
      return;
    }
    if (!mountedRef.current) {
      stream.getTracks().forEach((track) => track.stop());
      return;
    }

    const type = TYPES.find((item) => MediaRecorder.isTypeSupported(item));
    const recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
    const pieces = [];
    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size) pieces.push(event.data);
    };
    recorder.onstop = () => {
      const length = Math.min((Date.now() - startedRef.current) / 1000, MAX_VOICE_SECONDS);
      closeMicrophone();
      setRecording(false);
      setTime(0);
      const blob = new Blob(pieces, { type: recorder.mimeType || type || "audio/webm" });
      if (blob.size && length >= 0.5) onRecordRef.current(blob, length);
      else setProblem("That was too short. Please record again.");
    };

    streamRef.current = stream;
    recorderRef.current = recorder;
    startedRef.current = Date.now();
    setTime(0);
    recorder.start();
    setRecording(true);
  };

  const play = async () => {
    if (playing) {
      stopPlaying();
      return;
    }
    setProblem("");
    tellOthers();
    try {
      const blob = await getBlob();
      if (!blob) throw new Error("missing");
      if (!mountedRef.current) return;
      stopPlaying();
      urlRef.current = URL.createObjectURL(blob);
      const audio = new Audio(urlRef.current);
      audioRef.current = audio;
      audio.ontimeupdate = () => mountedRef.current && setTime(audio.currentTime);
      audio.onended = stopPlaying;
      await audio.play();
      setPlaying(true);
    } catch (error) {
      if (!mountedRef.current) return;
      stopPlaying();
      setProblem("The voice message cannot be played on this device.");
    }
  };

  let content = null;

  if (recording) {
    content = (
      <div className="vm vm-live">
        <span className="vm-dot" />
        <span className="vm-time">{clock(time)}</span>
        <span className="vm-text">Recording…</span>
        <button type="button" className="vm-stop" onClick={() => recorderRef.current.stop()}>
          <Shape name="stop" size={18} /> Stop
        </button>
      </div>
    );
  } else if (seconds) {
    content = (
      <div className="vm">
        <button
          type="button"
          className="vm-play"
          onClick={play}
          aria-label={playing ? "Stop the voice message" : "Play the voice message"}
        >
          <Shape name={playing ? "pause" : "play"} />
        </button>
        <span className="vm-line">
          <span style={{ width: `${Math.min(100, (time / seconds) * 100)}%` }} />
        </span>
        <span className="vm-time">{clock(playing ? time : seconds)}</span>
        {canRecord && (
          <button type="button" className="vm-small" onClick={record} title="Record again" aria-label="Record again">
            <Shape name="mic" />
          </button>
        )}
        <button
          type="button"
          className="vm-small"
          onClick={() => {
            stopPlaying();
            onRemove();
          }}
          title="Remove the voice message"
          aria-label="Remove the voice message"
        >
          <Shape name="bin" />
        </button>
      </div>
    );
  } else if (canRecord) {
    content = (
      <button type="button" className="vm-add" onClick={record}>
        <Shape name="mic" /> Add voice message
      </button>
    );
  }

  if (!content && !problem) return null;
  return (
    <div className="vm-box">
      {content}
      {problem && (
        <p className="sx-problem" role="alert">
          {problem}
        </p>
      )}
    </div>
  );
}