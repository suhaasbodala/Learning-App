import { useRobotics } from '../context/RoboticsContext.jsx';
import { videos } from '../data/videos.js';
import { getYouTubeId } from '../utils/youtube.js';
import BackButton from './BackButton.jsx';
import Icon from './Icon.jsx';

// Video detail page – like the EVS "Farm Animals → Buffalo" page.
export default function VideoView({ topic, onBack }) {
  const { assetBaseUrl } = useRobotics();
  const video = videos[topic.video];
  const id = getYouTubeId(video?.url);
  const file = video?.file ? `${assetBaseUrl}/${video.file}` : '';

  return (
    <>
      <h2 className="robotics-main__title">{topic.title}</h2>
      <div className="robotics-detail">
        <BackButton onClick={onBack} label={`Back to ${topic.title}`} />
        <h3 className="robotics-detail__title">{video?.title}</h3>
        <div className="robotics-player">
          {file ? (
            <video src={file} poster={video.poster ? `${assetBaseUrl}/${video.poster}` : undefined} controls autoPlay playsInline>
              Your browser cannot play this video.
            </video>
          ) : id ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="robotics-player__soon">
              <Icon name="video" />
              Video coming soon!
            </div>
          )}
        </div>
      </div>
    </>
  );
}
