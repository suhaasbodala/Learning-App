import { useRobotics } from '../context/RoboticsContext.jsx';
import { images } from '../data/images.js';
import { levels } from '../data/levels.js';
import BackButton from '../components/BackButton.jsx';
import Illustration from '../illustrations/Illustration.jsx';

// Robotics landing page – same style as the EVS page (BACK, title, big cards).
export default function RoboticsHome() {
  const { navigate, onExit, assetBaseUrl } = useRobotics();

  return (
    <div className="robotics-page">
      {onExit && (
        <div className="robotics-topbar">
          <BackButton onClick={onExit} />
        </div>
      )}
      <h1 className="robotics-page-title">Robotics</h1>
      <div className="robotics-category-grid">
        {levels.map((level) => {
          const img = level.image && images[level.image];
          const soon = level.status !== 'available';
          return (
            <button
              key={level.id}
              type="button"
              className={`robotics-category-card${soon ? ' robotics-category-card--soon' : ''}`}
              onClick={() => navigate({ page: 'level', levelId: level.id })}
            >
              {img ? (
                <img className="robotics-category-card__img" src={`${assetBaseUrl}/${img.src}`} alt="" />
              ) : level.illustration ? (
                <span className="robotics-category-card__img" aria-hidden="true">
                  <Illustration name={level.illustration} />
                </span>
              ) : (
                <span className="robotics-category-card__emoji" aria-hidden="true">
                  {level.emoji}
                </span>
              )}
              <h2 className="robotics-category-card__title">{level.title}</h2>
              <p className="robotics-category-card__sub">{level.subtitle}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
