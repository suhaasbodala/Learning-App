import { useState } from 'react';
import { useRobotics } from '../context/RoboticsContext.jsx';
import { images } from '../data/images.js';
import Illustration from '../illustrations/Illustration.jsx';
import Icon from './Icon.jsx';

/**
 * Shows an image from the central registry (data/images.js).
 * - If `src` is set and loads: shows the real photo.
 * - If `src` is empty or fails to load: shows the built-in SVG drawing
 *   (or a clean "photo coming soon" box) with a small placeholder tag,
 *   so there is never a broken image.
 */
export default function SmartImage({ imageKey, wide = false, tall = false, className = '', hideTag = false }) {
  const { assetBaseUrl, showPlaceholderLabels } = useRobotics();
  const entry = images[imageKey];
  const [failed, setFailed] = useState(false);

  if (!entry) {
    return (
      <div className={`robotics-image ${className}`}>
        <div className="robotics-image__placeholder">
          <Icon name="image" />
          Image not found: {imageKey}
        </div>
      </div>
    );
  }

  const useReal = entry.src && !failed;
  const classes = `robotics-image${wide ? ' robotics-image--wide' : ''}${tall ? ' robotics-image--tall' : ''} ${className}`;

  if (useReal) {
    const src = /^(https?:)?\/\//.test(entry.src) ? entry.src : `${assetBaseUrl}/${entry.src}`;
    return (
      <div className={classes}>
        <img className="robotics-image__img" src={src} alt={entry.alt} loading="lazy" onError={() => setFailed(true)} />
      </div>
    );
  }

  return (
    <div className={classes} role="img" aria-label={entry.alt}>
      {entry.illustration ? (
        <div className="robotics-image__art" aria-hidden="true">
          <Illustration name={entry.illustration} />
        </div>
      ) : (
        <div className="robotics-image__placeholder" aria-hidden="true">
          <Icon name="image" />
          Photo coming soon
        </div>
      )}
      {showPlaceholderLabels && !hideTag && (
        <span className="robotics-image__tag" title={`Placeholder – add your photo at robotics-assets/${entry.suggested}`}>
          Placeholder · {entry.suggested}
        </span>
      )}
    </div>
  );
}
