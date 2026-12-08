import { useEffect } from 'react';
import { useRobotics } from '../context/RoboticsContext.jsx';
import { images } from '../data/images.js';
import { videos } from '../data/videos.js';
import { animations } from '../animations/index.js';
import { Playback } from '../animations/AnimationFrame.jsx';
import { getYouTubeId } from '../utils/youtube.js';
import SmartImage from './SmartImage.jsx';
import Icon from './Icon.jsx';

// Main panel for one topic: one line, pictures, "Watch how it works", Watch Video.
export default function TopicView({ topic, onVideo }) {
  const { say, assetBaseUrl } = useRobotics();
  const Anim = animations[topic.animation];
  const video = videos[topic.video];
  const ytId = video && getYouTubeId(video.url);
  const thumb = video?.poster ? `${assetBaseUrl}/${video.poster}` : ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : null;

  // Read the one-line meaning aloud when the topic opens (Mute turns this off).
  useEffect(() => {
    say(`${topic.title}. ${topic.line}`);
  }, [topic.id]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <h2 className="robotics-main__title">{topic.title}</h2>
      <p className="robotics-line">
        <span className="robotics-line__text">{topic.line}</span>
        <button type="button" className="robotics-speak" onClick={() => say(topic.line)} aria-label="Read aloud">
          🔊
        </button>
      </p>

      {topic.hero && images[topic.hero] && (
        <div className="robotics-hero-img">
          <img src={`${assetBaseUrl}/${images[topic.hero].src}`} alt={images[topic.hero].alt} />
        </div>
      )}
      {topic.analogy && <p className="robotics-analogy">💧 {topic.analogy}</p>}

      {topic.pictures?.length > 0 && (
        <>
          <h3 className="robotics-subhead">{topic.picturesTitle}</h3>
          <div className="robotics-card-grid">
            {topic.pictures.map((p) => (
              <button
                key={p.image + p.title}
                type="button"
                className="robotics-pic-card"
                onClick={() => say(p.text ? `${p.title}. ${p.text}` : p.title)}
              >
                <SmartImage imageKey={p.image} />
                <p className="robotics-pic-card__title">{p.title}</p>
                {p.text && <p className="robotics-pic-card__text">{p.text}</p>}
              </button>
            ))}
          </div>
        </>
      )}

      {topic.realCircuits?.length > 0 && (
        <>
          <h3 className="robotics-subhead">Real Circuit</h3>
          <div className="robotics-card-grid robotics-card-grid--big">
            {topic.realCircuits.map((p) => (
              <button key={p.image} type="button" className="robotics-pic-card" onClick={() => say(p.title)}>
                <SmartImage imageKey={p.image} tall />
                <p className="robotics-pic-card__title">{p.title}</p>
              </button>
            ))}
          </div>
        </>
      )}

      {topic.diagram && images[topic.diagram] && (
        <>
          <h3 className="robotics-subhead">Circuit Diagram</h3>
          <div className="robotics-diagram-box">
            <img src={`${assetBaseUrl}/${images[topic.diagram].src}`} alt={images[topic.diagram].alt} />
          </div>
        </>
      )}

      {Anim && (
        <>
          <h3 className="robotics-subhead">
            <span className="robotics-subhead__play">▶</span> Watch how it works
          </h3>
          <Playback key={topic.id} component={Anim} />
        </>
      )}

      {video && (
        <>
          <h3 className="robotics-subhead">Watch Video</h3>
          <div className="robotics-card-grid">
            <button type="button" className="robotics-pic-card" onClick={onVideo}>
              <span
                className="robotics-video-thumb"
                style={thumb ? { backgroundImage: `url(${thumb})` } : undefined}
              >
                <span className="robotics-video-thumb__play">
                  <Icon name="play" />
                </span>
              </span>
              <p className="robotics-pic-card__title">{video.title}</p>
              <span className="robotics-pic-card__link">▶ Watch Video</span>
            </button>
          </div>
        </>
      )}
    </>
  );
}
