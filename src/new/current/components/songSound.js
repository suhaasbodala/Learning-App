import { loadPlaylists } from "./playlistStore";
import { loadStory } from "./storyStore";

/* =====================================================
   Plays the song that was chosen for an alarm or an event
===================================================== */

// sent when an alarm or a reminder starts: the story player gets quiet
export const SONG_RINGS = "song-rings";
export const quietOthers = () => window.dispatchEvent(new Event(SONG_RINGS));

const mix = (list) => {
  const mixed = [...list];
  for (let i = mixed.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
  }
  return mixed;
};

const songsOf = (sound) => {
  if (sound.kind !== "playlist") return [sound.id];
  const playlist = loadPlaylists().find((item) => item.id === sound.id);
  return playlist ? mix(playlist.songs) : [];
};

/* play(sound, { loop, onEnd }) → true when it plays. false: the song was
     deleted, is not on this device or the browser does not allow sound.
     loop: again and again; a playlist goes on with its next song */
export function createSongPlayer() {
  let audio = null;
  let url = "";
  let ticket = 0; // goes up with every play and stop, so late answers are ignored

  const clean = () => {
    if (audio) {
      audio.onended = null;
      audio.pause();
      audio.removeAttribute("src");
    }
    if (url) URL.revokeObjectURL(url);
    audio = null;
    url = "";
  };

  const stop = () => {
    ticket += 1;
    clean();
  };

  // the first song from "place" on that can be played
  const playFrom = async (songs, place, options, mine) => {
    for (let i = 0; i < songs.length; i += 1) {
      const at = (place + i) % songs.length;
      try {
        // eslint-disable-next-line no-await-in-loop
        const story = await loadStory(songs[at]);
        if (mine !== ticket) return true; // stopped meanwhile
        if (story && story.blob) {
          clean();
          url = URL.createObjectURL(story.blob);
          audio = new Audio(url);
          audio.loop = Boolean(options.loop) && songs.length === 1;
          audio.onended = () => {
            const end = () => {
              clean();
              if (options.onEnd) options.onEnd();
            };
            if (!options.loop) end();
            else playFrom(songs, at + 1, options, mine).then((ok) => !ok && end());
          };
          // eslint-disable-next-line no-await-in-loop
          await audio.play();
          return true;
        }
      } catch (error) {
        if (mine !== ticket) return true;
      }
    }
    clean();
    return false;
  };

  const play = (sound, options = {}) => {
    stop();
    return playFrom(songsOf(sound), 0, options, ticket);
  };

  return { play, stop };
}