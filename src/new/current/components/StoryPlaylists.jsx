import React, { useState } from "react";
import StoryCover from "./StoryCover";
import { ALARM_PLAYLIST, addPlaylist, addSongs, deletePlaylist, moveSong, removeSong, renamePlaylist } from "./playlistStore";
import "./StoryPlaylists.css";

/* =====================================================
   BEDTIME STORIES → PLAYLISTS
   - Playlists     all playlists, or the one that is open
   - AddToPlaylist "Add to playlist" of one song
   The playlists are saved in playlistStore.js.
===================================================== */

const clock = (seconds) => {
  const safe = Math.max(0, Math.floor(seconds || 0));
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, "0")}`;
};

export const songCount = (count) => `${count} ${count === 1 ? "song" : "songs"}`;

const songsIn = (playlist, list) => playlist.songs.map((id) => list.find((song) => song.id === id)).filter(Boolean);

function Sheet({ label, children }) {
  return (
    <div className="bs-backdrop" role="dialog" aria-modal="true" aria-label={label}>
      <div className="bs-sheet sl-sheet">{children}</div>
    </div>
  );
}

// type a name: a new playlist, or a new name
function NameSheet({ title, name = "", button, taken, onSave, onClose }) {
  const [text, setText] = useState(name);
  const [message, setMessage] = useState("");

  const save = (event) => {
    event.preventDefault();
    const next = text.trim();
    if (!next) setMessage("Please type the name.");
    else if (next !== name && taken.some((other) => other.toLowerCase() === next.toLowerCase())) setMessage("There is already a playlist with this name.");
    else onSave(next);
  };

  return (
    <Sheet label={title}>
      <form className="bs-form" onSubmit={save}>
        <h2>{title}</h2>
        <label htmlFor="sl-name">Playlist name</label>
        <input
          id="sl-name"
          className="bs-title-input"
          type="text"
          maxLength={40}
          value={text}
          placeholder="Morning songs"
          autoComplete="off"
          autoFocus
          onChange={(event) => {
            setText(event.target.value);
            setMessage("");
          }}
        />
        {message && (
          <p className="bs-problem" role="alert">
            {message}
          </p>
        )}
        <div className="bs-record-buttons">
          <button type="button" className="bs-button" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="bs-button bs-button-main">
            {button}
          </button>
        </div>
      </form>
    </Sheet>
  );
}

// a list with ticks: the songs of a playlist, or the playlists of a song
function TickSheet({ title, items, empty, onTick, onClose, children }) {
  return (
    <Sheet label={title}>
      <h2>{title}</h2>
      {items.length ? (
        <ul className="sl-ticks">
          {items.map((item) => (
            <li key={item.id}>
              <label>
                <input type="checkbox" checked={item.on} onChange={(event) => onTick(item.id, event.target.checked)} />
                {item.cover ? <StoryCover id={item.id} /> : null}
                <span>{item.name}</span>
                <small>{item.note}</small>
              </label>
            </li>
          ))}
        </ul>
      ) : (
        <p>{empty}</p>
      )}
      {children}
      <div className="bs-record-buttons">
        <button type="button" className="bs-button bs-button-main" onClick={onClose}>
          Done
        </button>
      </div>
    </Sheet>
  );
}

export function AddToPlaylist({ story, playlists, onClose }) {
  const [naming, setNaming] = useState(false);

  if (naming) {
    return (
      <NameSheet
        title="New playlist"
        button="Create"
        taken={playlists.map((item) => item.name)}
        onClose={() => setNaming(false)}
        onSave={(name) => {
          addSongs(addPlaylist(name).id, [story.id]);
          setNaming(false);
        }}
      />
    );
  }
  return (
    <TickSheet
      title={`Add “${story.title}” to`}
      items={playlists.map((item) => ({
        id: item.id,
        name: `${item.id === ALARM_PLAYLIST ? "⏰ " : ""}${item.name}`,
        note: songCount(item.songs.length),
        on: item.songs.includes(story.id),
      }))}
      onTick={(id, on) => (on ? addSongs(id, [story.id]) : removeSong(id, story.id))}
      onClose={onClose}
    >
      <button type="button" className="bs-button sl-new-line" onClick={() => setNaming(true)}>
        ＋ New playlist
      </button>
    </TickSheet>
  );
}

/* ---------- the playlists ---------- */

// up to four covers of the songs
function Cover({ songs, isAlarm }) {
  if (!songs.length) return <span className="sl-cover sl-cover-empty">{isAlarm ? "⏰" : "♪"}</span>;
  const shown = songs.length < 4 ? songs.slice(0, 1) : songs.slice(0, 4);
  return (
    <span className={shown.length === 4 ? "sl-cover sl-cover-four" : "sl-cover"}>
      {shown.map((song) => (
        <StoryCover key={song.id} id={song.id} />
      ))}
    </span>
  );
}

export function Playlists({ playlists, list, openId, onOpen, playingId, playing, onPlay, Icon, addButtons }) {
  const [sheet, setSheet] = useState(null); // "new" | "name" | "songs" | "delete"
  const open = playlists.find((item) => item.id === openId);
  const names = playlists.map((item) => item.name);

  if (!open) {
    return (
      <>
        <div className="bs-grid">
          <article className="bs-story">
            <button type="button" className="bs-story-play sl-new" onClick={() => setSheet("new")}>
              <span className="sl-cover sl-cover-empty">＋</span>
            </button>
            <div className="bs-story-info">
              <div>
                <h3>New playlist</h3>
              </div>
            </div>
          </article>
          {playlists.map((item) => {
            const songs = songsIn(item, list);
            const isAlarm = item.id === ALARM_PLAYLIST;
            return (
              <article className="bs-story" key={item.id}>
                <button type="button" className="bs-story-play" onClick={() => onOpen(item.id)} aria-label={`Open ${item.name}`}>
                  <Cover songs={songs} isAlarm={isAlarm} />
                </button>
                <div className="bs-story-info">
                  <div>
                    <h3>
                      {isAlarm && songs.length > 0 ? "⏰ " : ""}
                      {item.name}
                    </h3>
                    <small>{songCount(songs.length)}</small>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        {sheet === "new" && (
          <NameSheet
            title="New playlist"
            button="Create"
            taken={names}
            onClose={() => setSheet(null)}
            onSave={(name) => {
              setSheet(null);
              onOpen(addPlaylist(name).id);
            }}
          />
        )}
      </>
    );
  }

  const songs = songsIn(open, list);
  const isAlarm = open.id === ALARM_PLAYLIST;
  const total = songs.reduce((sum, song) => sum + song.seconds, 0);

  return (
    <section className="sl-page" aria-label={open.name}>
      <button type="button" className="sl-out" onClick={() => onOpen(null)}>
        <Icon name="back" size={20} /> All playlists
      </button>

      <div className="sl-head">
        <Cover songs={songs} isAlarm={isAlarm} />
        <div>
          <h2>{open.name}</h2>
          <p>
            {songCount(songs.length)}
            {songs.length > 0 && ` · ${clock(total)}`}
          </p>
          {isAlarm && <p>These songs open first when you choose a song for an alarm.</p>}
          <div className="sl-buttons">
            {songs.length > 0 && (
              <button type="button" className="bs-button bs-button-main" onClick={() => onPlay(songs[0], open.id, true)}>
                <Icon name="play" /> Play all
              </button>
            )}
            <button type="button" className={songs.length ? "bs-button" : "bs-button bs-button-main"} onClick={() => setSheet("songs")}>
              <Icon name="add" /> Add songs
            </button>
            {addButtons}
          </div>
          {!isAlarm && (
            <div className="sl-links">
              <button type="button" onClick={() => setSheet("name")}>
                Change name
              </button>
              <button type="button" onClick={() => setSheet("delete")}>
                Delete playlist
              </button>
            </div>
          )}
        </div>
      </div>

      {songs.length === 0 ? (
        <p className="sl-empty">No songs here yet. Press “Add songs” to choose from your songs, or add audio files from this device.</p>
      ) : (
        <ol className="sl-songs">
          {songs.map((song, index) => {
            const now = playingId === song.id;
            return (
              <li key={song.id} className={now ? "sl-now" : undefined}>
                <button type="button" className="sl-song" onClick={() => onPlay(song, open.id)} aria-label={`${now && playing ? "Pause" : "Play"} ${song.title}`}>
                  <span className="sl-number">{now ? <Icon name={playing ? "pause" : "play"} size={20} /> : index + 1}</span>
                  <StoryCover id={song.id} />
                  <span className="sl-title">{song.title}</span>
                  <span className="sl-length">{clock(song.seconds)}</span>
                </button>
                <button type="button" className="bs-round" disabled={index === 0} onClick={() => moveSong(open.id, song.id, -1)} aria-label={`Move ${song.title} up`}>
                  <Icon name="up" size={20} />
                </button>
                <button type="button" className="bs-round" disabled={index === songs.length - 1} onClick={() => moveSong(open.id, song.id, 1)} aria-label={`Move ${song.title} down`}>
                  <Icon name="down" size={20} />
                </button>
                <button type="button" className="bs-round" onClick={() => removeSong(open.id, song.id)} aria-label={`Take ${song.title} out of this playlist`} title="Take out of this playlist">
                  <Icon name="close" size={20} />
                </button>
              </li>
            );
          })}
        </ol>
      )}

      {sheet === "songs" && (
        <TickSheet
          title={`Songs for “${open.name}”`}
          items={list.map((song) => ({ id: song.id, name: song.title, note: clock(song.seconds), on: open.songs.includes(song.id), cover: true }))}
          empty="There are no songs yet. Record one or add audio files first."
          onTick={(id, on) => (on ? addSongs(open.id, [id]) : removeSong(open.id, id))}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === "name" && (
        <NameSheet
          title="Change name"
          name={open.name}
          button="Save"
          taken={names}
          onClose={() => setSheet(null)}
          onSave={(name) => {
            renamePlaylist(open.id, name);
            setSheet(null);
          }}
        />
      )}
      {sheet === "delete" && (
        <Sheet label="Delete playlist">
          <h2>Delete “{open.name}”?</h2>
          <p>Only the playlist is deleted. The songs stay in Songs.</p>
          <div className="bs-record-buttons">
            <button type="button" className="bs-button" onClick={() => setSheet(null)}>
              Keep it
            </button>
            <button
              type="button"
              className="bs-button bs-button-danger"
              onClick={() => {
                setSheet(null);
                onOpen(null);
                deletePlaylist(open.id);
              }}
            >
              Delete
            </button>
          </div>
        </Sheet>
      )}
    </section>
  );
}