import { useRobotics } from '../context/RoboticsContext.jsx';
import { getLevelTopics, getTopic } from '../data/levels.js';
import { getQuiz } from '../data/quizzes/index.js';
import BackButton from '../components/BackButton.jsx';
import Sidebar from '../components/Sidebar.jsx';
import TopicView from '../components/TopicView.jsx';
import VideoView from '../components/VideoView.jsx';
import Quiz from '../components/Quiz.jsx';
import ExperimentsLevel from './ExperimentsLevel.jsx';

// One level = EVS-style page: top bar, sidebar of topics/exercises, main panel.
export default function LevelPage({ level }) {
  const { route, navigate, muted, toggleMute } = useRobotics();
  const goHome = () => navigate({ page: 'home' });

  if (level.status === 'available' && level.experiments) return <ExperimentsLevel level={level} />;

  if (level.status !== 'available') {
    return (
      <div className="robotics-page">
        <div className="robotics-topbar">
          <BackButton onClick={goHome} />
          <h1 className="robotics-topbar__title">{level.title}</h1>
        </div>
        <section className="robotics-main robotics-soon">
          <div className="robotics-soon__emoji" aria-hidden="true">
            {level.emoji}
          </div>
          <h2 className="robotics-soon__title">Coming Soon</h2>
          <p className="robotics-soon__text">New lessons are on the way!</p>
        </section>
      </div>
    );
  }

  const topics = getLevelTopics(level);
  const exercise = level.exercises.find((e) => e.id === route.itemId);
  const topic = exercise ? null : getTopic(route.itemId) && level.topicIds.includes(route.itemId) ? getTopic(route.itemId) : topics[0];
  const view = route.view || 'learn';
  const open = (itemId, v = 'learn') => navigate({ page: 'level', levelId: level.id, itemId, view: v });

  let content;
  if (exercise) {
    content = (
      <>
        <h2 className="robotics-main__title">{exercise.title}</h2>
        <Quiz key={exercise.id} quiz={getQuiz(exercise.quizId)} />
      </>
    );
  } else if (view === 'video') {
    content = <VideoView topic={topic} onBack={() => open(topic.id)} />;
  } else if (view === 'quiz') {
    content = (
      <div className="robotics-detail">
        <BackButton onClick={() => open(topic.id)} label={`Back to ${topic.title}`} />
        <h2 className="robotics-detail__title">{getQuiz(topic.quizId)?.title}</h2>
        <Quiz key={topic.quizId} quiz={getQuiz(topic.quizId)} />
      </div>
    );
  } else {
    content = <TopicView topic={topic} onVideo={() => open(topic.id, 'video')} />;
  }

  return (
    <div className="robotics-page">
      <div className="robotics-topbar">
        <BackButton onClick={goHome} />
        <h1 className="robotics-topbar__title">{level.title}</h1>
        <button type="button" className="robotics-btn" onClick={toggleMute} aria-pressed={muted}>
          {muted ? 'Unmute 🔊' : 'Mute 🔇'}
        </button>
        {topic && (
          <button type="button" className="robotics-btn robotics-btn--green" onClick={() => open(topic.id, 'quiz')}>
            📝 {topic.title} Quiz
          </button>
        )}
      </div>

      <div className="robotics-layout">
        <Sidebar level={level} topics={topics} currentId={exercise ? exercise.id : topic.id} onSelect={(id) => open(id)} />
        <section className="robotics-main" aria-live="polite">
          {content}
        </section>
      </div>
    </div>
  );
}
