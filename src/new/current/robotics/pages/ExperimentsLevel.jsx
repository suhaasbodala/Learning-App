import { useEffect } from 'react';
import { useRobotics } from '../context/RoboticsContext.jsx';
import { images } from '../data/images.js';
import { getInstagramEmbed } from '../utils/instagram.js';
import BackButton from '../components/BackButton.jsx';
import Icon from '../components/Icon.jsx';
import Illustration from '../illustrations/Illustration.jsx';

/**
 * Level 3 – experiments.
 * Sidebar: "Exp 1: …". Main: front picture + "What you need".
 * Click the picture → that experiment's Instagram reel only.
 */
export default function ExperimentsLevel({ level }) {
  const { route, navigate, muted, toggleMute, assetBaseUrl, say } = useRobotics();
  const list = level.experiments;
  const exp = list.find((e) => e.id === route.itemId) || list[0];
  const index = list.indexOf(exp);
  const view = route.view || 'learn';
  const open = (id, v = 'learn') => navigate({ page: 'level', levelId: level.id, itemId: id, view: v });
  const img = images[exp.image];
  const label = `Exp ${index + 1}: ${exp.title}`;

  useEffect(() => {
    if (view === 'learn') say(`Experiment ${index + 1}. ${exp.title}.`);
  }, [exp.id, view]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="robotics-page">
      <div className="robotics-topbar">
        <BackButton onClick={() => navigate({ page: 'home' })} />
        <h1 className="robotics-topbar__title">{level.title}</h1>
        <button type="button" className="robotics-btn" onClick={toggleMute} aria-pressed={muted}>
          {muted ? 'Unmute 🔊' : 'Mute 🔇'}
        </button>
      </div>

      <div className="robotics-layout">
        <aside className="robotics-sidebar" aria-label="Experiments">
          <div className="robotics-group">
            <div className="robotics-group__head" aria-expanded="true">
              Experiments
            </div>
            <ul className="robotics-group__list">
              {list.map((e, i) => (
                <li key={e.id}>
                  <button
                    type="button"
                    className="robotics-item"
                    aria-current={e.id === exp.id ? 'page' : undefined}
                    onClick={() => open(e.id)}
                  >
                    Exp {i + 1}: {e.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <section className="robotics-main">
          {view === 'video' ? (
            <>
              <h2 className="robotics-main__title">{label}</h2>
              <div className="robotics-detail">
                <BackButton onClick={() => open(exp.id)} label={`Back to Exp ${index + 1}`} />
                <div className="robotics-reel">
                  <ReelPlayer url={exp.instagram} title={exp.title} />
                </div>
              </div>
            </>
          ) : (
            <>
              <h2 className="robotics-main__title">{label}</h2>
              <div className="robotics-exp">
                <button type="button" className="robotics-exp__front" onClick={() => open(exp.id, 'video')} aria-label={`Watch video: ${exp.title}`}>
                  {img?.src ? (
                    <img src={`${assetBaseUrl}/${img.src}`} alt={img.alt} />
                  ) : (
                    img && (
                      <span className="robotics-exp__art" role="img" aria-label={img.alt}>
                        <Illustration name={img.illustration} />
                      </span>
                    )
                  )}
                  <span className="robotics-exp__play">
                    <Icon name="play" />
                  </span>
                  <span className="robotics-exp__watch">▶ Watch Video</span>
                </button>
                <div className="robotics-exp__materials">
                  <h3 className="robotics-subhead">What you need</h3>
                  <ul className="robotics-materials">
                    {exp.materials.map((m) => (
                      <li key={m.name}>
                        <span className="robotics-materials__icon" aria-hidden="true">
                          {m.icon}
                        </span>
                        {m.name}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

/**
 * Shows one Instagram reel through Instagram's official embed – the video only.
 * Instagram's embed is: a 54px header (profile, "View profile"), then the video
 * in a 4:5 box, then "View more on Instagram", likes and comments.
 * The frame sits inside a 4:5 window shifted up by 54px, so only the video shows.
 * It is also sandboxed without popups or top-level navigation, so no link
 * inside it can open Instagram or other reels.
 */
function ReelPlayer({ url, title }) {
  const { embedsBlocked } = useRobotics();
  const src = getInstagramEmbed(url);
  if (src && embedsBlocked) {
    return (
      <div className="robotics-player__soon robotics-reel__soon">
        <Icon name="video" />
        <span style={{ padding: '0 24px', textAlign: 'center' }}>Instagram videos play in the Learning App, not in this preview.</span>
      </div>
    );
  }
  if (!src) {
    return (
      <div className="robotics-player__soon robotics-reel__soon">
        <Icon name="video" />
        Video coming soon!
      </div>
    );
  }
  return (
    <iframe
      src={src}
      title={title}
      sandbox="allow-scripts allow-same-origin allow-presentation"
      allow="autoplay; encrypted-media; picture-in-picture"
      referrerPolicy="strict-origin-when-cross-origin"
      loading="lazy"
      scrolling="no"
      tabIndex={-1}
    />
  );
}
