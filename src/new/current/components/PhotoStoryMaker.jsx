import React, { useEffect, useRef, useState } from "react";
import SEQUENCING_IDEAS from "./sequencingIdeas";
import { deletePhotoStory, savePhotoStory, smallerPhoto } from "./sequencePhotoStore";
import "./Sequencing.css";

/* =========================================================
   SEQUENCING – make a story with your own photos

   1. choose an idea (or "My own story")
   2. add a photo for every step, in the right order
   3. Save – the story appears in Sequencing
========================================================= */

const FEWEST = 3;
const MOST = 8;

const TEXT = {
  en: {
    choose: "Which story do you want to make?",
    photos: "photos",
    own: "My own story",
    ownHelp: "3 to 8 photos",
    name: "Story name",
    help: "Add the photos in the correct order. The game will mix them.",
    many: "Choose many photos together",
    camera: "Camera",
    gallery: "Gallery",
    sentence: "What is happening?",
    removePhoto: "Remove photo",
    removeStep: "Remove step",
    addStep: "Add one more step",
    save: "Save story",
    saving: "Saving…",
    remove: "Delete story",
    removeSure: "Yes, delete this story",
    left: "Steps without a photo will be left out.",
    needName: "Please write the story name.",
    needPhotos: "Please add at least 3 photos.",
    badPhoto: "That file could not be opened as a photo. Please try another one.",
    badSave: "The story could not be saved. This device may be low on space.",
    device: "The photos stay only on this device.",
  },
  te: {
    choose: "Ye story cheddam?",
    photos: "photos",
    own: "Naa own story",
    ownHelp: "3 nunchi 8 photos",
    name: "Story name",
    help: "Photos ni correct order lo add cheyyandi. Game lo avi mix avutayi.",
    many: "Chala photos okesari select cheyyandi",
    camera: "Camera",
    gallery: "Gallery",
    sentence: "Em jarugutundi?",
    removePhoto: "Photo remove cheyyandi",
    removeStep: "Step remove cheyyandi",
    addStep: "Inko step add cheyyandi",
    save: "Story save cheyyandi",
    saving: "Saving…",
    remove: "Story delete cheyyandi",
    removeSure: "Avunu, story delete cheyyandi",
    left: "Photo leni steps story lo undavu.",
    needName: "Story name rayandi.",
    needPhotos: "Kaneesam 3 photos add cheyyandi.",
    badPhoto: "Photo open avvaledu. Inko photo try cheyyandi.",
    badSave: "Story save avvaledu. Device lo space takkuva undemo chudandi.",
    device: "Photos this device lo matrame untayi.",
  },
};

let nextKey = 1;
const newStep = (step = {}) => {
  nextKey += 1;
  const photo = step.photo || null;
  return {
    key: nextKey,
    en: step.en || "",
    te: step.te || "",
    photo,
    url: photo ? URL.createObjectURL(photo) : "",
  };
};

export default function PhotoStoryMaker({ story, language, onChanged, onSaved, onDeleted }) {
  const words = TEXT[language];
  const [draft, setDraft] = useState(() =>
    story ? { id: story.id, title: story.title, steps: story.steps.map(newStep) } : null
  );
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);
  const [askDelete, setAskDelete] = useState(false);

  // photo previews are freed when the page closes
  const steps = useRef([]);
  steps.current = draft ? draft.steps : [];
  useEffect(
    () => () => steps.current.forEach((step) => step.url && URL.revokeObjectURL(step.url)),
    []
  );

  const start = (idea) => {
    setDraft({
      id: Date.now(),
      title: idea ? idea.title : { en: "", te: "" },
      steps: (idea ? idea.steps : [{}, {}, {}, {}]).map(newStep),
    });
    window.scrollTo(0, 0);
  };

  const change = (update) => {
    setProblem("");
    setDraft(update);
    onChanged(true);
  };

  const changeStep = (key, values) =>
    change((old) => ({
      ...old,
      steps: old.steps.map((step) => (step.key === key ? { ...step, ...values } : step)),
    }));

  const makePhotos = async (files) => {
    setBusy(true);
    setProblem("");
    const photos = [];
    let failed = false;
    for (const file of files) {
      try {
        photos.push(await smallerPhoto(file));
      } catch (error) {
        failed = true;
      }
    }
    setBusy(false);
    return { photos, failed };
  };

  // one photo for one step
  const addPhoto = async (key, fileList) => {
    const { photos, failed } = await makePhotos([...fileList].slice(0, 1));
    if (photos.length) {
      const before = steps.current.find((step) => step.key === key);
      if (before && before.url) URL.revokeObjectURL(before.url);
      changeStep(key, { photo: photos[0], url: URL.createObjectURL(photos[0]) });
    }
    if (failed) setProblem(words.badPhoto);
  };

  // many photos: they fill the empty steps one after the other
  const addMany = async (fileList) => {
    const { photos, failed } = await makePhotos([...fileList].slice(0, MOST));
    if (photos.length) {
      change((old) => {
        const waiting = [...photos];
        const filled = old.steps.map((step) => {
          if (step.photo || !waiting.length) return step;
          const photo = waiting.shift();
          return { ...step, photo, url: URL.createObjectURL(photo) };
        });
        while (waiting.length && filled.length < MOST) {
          filled.push(newStep({ photo: waiting.shift() }));
        }
        return { ...old, steps: filled };
      });
    }
    if (failed) setProblem(words.badPhoto);
  };

  const removePhoto = (step) => {
    URL.revokeObjectURL(step.url);
    changeStep(step.key, { photo: null, url: "" });
  };

  const removeStep = (step) => {
    if (step.url) URL.revokeObjectURL(step.url);
    change((old) => ({ ...old, steps: old.steps.filter((item) => item.key !== step.key) }));
  };

  const save = async () => {
    const title = {
      en: (draft.title.en || draft.title.te).trim(),
      te: (draft.title.te || draft.title.en).trim(),
    };
    const ready = draft.steps.filter((step) => step.photo);
    if (!title.en) {
      setProblem(words.needName);
      return;
    }
    if (ready.length < FEWEST) {
      setProblem(words.needPhotos);
      return;
    }
    setBusy(true);
    try {
      await savePhotoStory({
        id: draft.id,
        title,
        savedAt: story ? story.savedAt : Date.now(),
        steps: ready.map(({ en, te, photo }) => ({
          en: (en || te).trim(),
          te: (te || en).trim(),
          photo,
        })),
      });
      onSaved();
    } catch (error) {
      setBusy(false);
      setProblem(words.badSave);
    }
  };

  const remove = async () => {
    if (!askDelete) {
      setAskDelete(true);
      return;
    }
    try {
      await deletePhotoStory(story.id);
      onDeleted();
    } catch (error) {
      setProblem(words.badSave);
    }
  };

  /* ---------- 1. choose an idea ---------- */
  if (!draft) {
    return (
      <section className="sq-panel sq-library">
        <p className="sq-intro">{words.choose}</p>
        <div className="sq-ideas">
          {SEQUENCING_IDEAS.map((idea) => (
            <button key={idea.id} type="button" className="sq-idea" onClick={() => start(idea)}>
              <span className="sq-idea-icon" aria-hidden="true">{idea.icon}</span>
              <strong>{idea.title[language]}</strong>
              <small>
                {idea.steps.length} {words.photos}
              </small>
            </button>
          ))}
          <button type="button" className="sq-idea sq-idea-own" onClick={() => start(null)}>
            <span className="sq-idea-icon" aria-hidden="true">＋</span>
            <strong>{words.own}</strong>
            <small>{words.ownHelp}</small>
          </button>
        </div>
      </section>
    );
  }

  /* ---------- 2. add the photos ---------- */
  const missing = draft.steps.some((step) => !step.photo);

  return (
    <section className="sq-panel sq-library sq-maker" aria-busy={busy}>
      <div className="sq-maker-top">
        <label className="sq-field">
          <span>{words.name}</span>
          <input
            type="text"
            maxLength={40}
            value={draft.title[language]}
            onChange={(event) => {
              const value = event.target.value;
              change((old) => ({ ...old, title: { ...old.title, [language]: value } }));
            }}
          />
        </label>
        <label className="sq-action sq-file">
          {words.many}
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={busy}
            data-many="yes"
            onChange={(event) => {
              addMany(event.target.files);
              event.target.value = "";
            }}
          />
        </label>
      </div>

      <p className="sq-intro sq-maker-help">{words.help}</p>

      <ol className="sq-steps">
        {draft.steps.map((step, i) => (
          <li key={step.key} className="sq-step">
            <div className="sq-step-photo">
              {step.url ? (
                <>
                  <img src={step.url} alt="" />
                  <button
                    type="button"
                    className="sq-step-x"
                    onClick={() => removePhoto(step)}
                    aria-label={`${words.removePhoto} ${i + 1}`}
                  >
                    ✕
                  </button>
                </>
              ) : (
                <div className="sq-step-add">
                  <label className="sq-file">
                    📷 {words.camera}
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      disabled={busy}
                      onChange={(event) => {
                        addPhoto(step.key, event.target.files);
                        event.target.value = "";
                      }}
                    />
                  </label>
                  <label className="sq-file">
                    🖼️ {words.gallery}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={busy}
                      onChange={(event) => {
                        addPhoto(step.key, event.target.files);
                        event.target.value = "";
                      }}
                    />
                  </label>
                </div>
              )}
              <span className="sq-number">{i + 1}</span>
            </div>
            <textarea
              rows={2}
              maxLength={80}
              placeholder={words.sentence}
              aria-label={`${words.sentence} ${i + 1}`}
              value={step[language]}
              onChange={(event) => changeStep(step.key, { [language]: event.target.value })}
            />
            {draft.steps.length > FEWEST && (
              <button type="button" className="sq-step-remove" onClick={() => removeStep(step)}>
                {words.removeStep}
              </button>
            )}
          </li>
        ))}
        {draft.steps.length < MOST && (
          <li className="sq-step-more">
            <button
              type="button"
              onClick={() => change((old) => ({ ...old, steps: [...old.steps, newStep()] }))}
            >
              <span aria-hidden="true">＋</span>
              {words.addStep}
            </button>
          </li>
        )}
      </ol>

      <div className="sq-maker-end">
        <p className={problem ? "sq-problem" : ""} role={problem ? "alert" : undefined}>
          {problem || `${missing ? `${words.left} ` : ""}${words.device}`}
        </p>
        <div className="sq-actions">
          {story && (
            <button type="button" className="sq-action sq-action-delete" onClick={remove}>
              {askDelete ? words.removeSure : words.remove}
            </button>
          )}
          <button
            type="button"
            className="sq-action sq-action-main"
            onClick={save}
            disabled={busy}
          >
            {busy ? words.saving : words.save}
          </button>
        </div>
      </div>
    </section>
  );
}