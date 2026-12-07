import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import './robotics.css';
import { RoboticsContext } from './context/RoboticsContext.jsx';
import { HOME, hashToRoute, routeToHash, sameRoute } from './utils/routes.js';
import { loadJSON, saveJSON } from './utils/storage.js';
import { playTone, speak, stopSpeaking } from './utils/sound.js';
import { getLevel } from './data/levels.js';
import RoboticsHome from './pages/RoboticsHome.jsx';
import LevelPage from './pages/LevelPage.jsx';

/**
 * Entry component of the Robotics category.
 *
 * Props (all optional):
 * - onExit:          called by the BACK button on the Robotics page (return to the app's categories)
 * - assetBaseUrl:    URL of the robotics-assets folder (default "/robotics-assets")
 * - useHashRouting:  keep the page in the URL hash (#/robotics/...) – leave off inside a host router
 * - hashPrefix:      default "#/robotics"
 * - initialRoute:    e.g. { page: 'level', levelId: 'level-1', itemId: 'battery' }
 * - persistProgress: remember quiz results in localStorage (default true)
 * - storageKey:      default "robotics-progress"
 * - onNavigate:      called with every new route
 * - embedsBlocked:   set true where Instagram can't load (e.g. a preview page)
 */
export default function RoboticsApp({
  onExit = null,
  assetBaseUrl = '/robotics-assets',
  useHashRouting = false,
  hashPrefix = '#/robotics',
  initialRoute = HOME,
  persistProgress = true,
  storageKey = 'robotics-progress',
  showPlaceholderLabels = false,
  embedsBlocked = false,
  onNavigate,
}) {
  const rootRef = useRef(null);
  const [route, setRoute] = useState(() => {
    if (useHashRouting && typeof window !== 'undefined') return hashToRoute(window.location.hash, hashPrefix) || initialRoute;
    return initialRoute;
  });
  const [progress, setProgress] = useState(() => (persistProgress ? loadJSON(storageKey, {}) : {}));
  const [muted, setMuted] = useState(() => loadJSON(`${storageKey}-muted`, false));

  useEffect(() => {
    if (!useHashRouting) return undefined;
    const onHash = () => {
      const next = hashToRoute(window.location.hash, hashPrefix);
      if (next) setRoute((cur) => (sameRoute(cur, next) ? cur : next));
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [useHashRouting, hashPrefix]);

  const navigate = useCallback(
    (next) => {
      setRoute(next);
      if (useHashRouting) {
        const hash = routeToHash(next, hashPrefix);
        if (window.location.hash !== hash) window.location.hash = hash;
      }
      if (onNavigate) onNavigate(next);
    },
    [useHashRouting, hashPrefix, onNavigate],
  );

  // Keep the module in view after a page change.
  useEffect(() => {
    const el = rootRef.current;
    if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' });
  }, [route.page, route.levelId, route.itemId, route.view]);

  // Stop talking when leaving the module.
  useEffect(() => () => stopSpeaking(), []);

  const saveQuizResult = useCallback(
    (quizId, score, total) => {
      setProgress((prev) => {
        const next = { ...prev, [quizId]: { score, total, best: Math.max(prev[quizId]?.best ?? 0, score), done: true } };
        if (persistProgress) saveJSON(storageKey, next);
        return next;
      });
    },
    [persistProgress, storageKey],
  );

  const clearProgress = useCallback(() => {
    setProgress({});
    if (persistProgress) saveJSON(storageKey, {});
  }, [persistProgress, storageKey]);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      if (!m) stopSpeaking();
      saveJSON(`${storageKey}-muted`, !m);
      return !m;
    });
  }, [storageKey]);

  const say = useCallback((text) => !muted && speak(text), [muted]);
  const tone = useCallback((kind) => !muted && playTone(kind), [muted]);

  const value = useMemo(
    () => ({
      route,
      navigate,
      assetBaseUrl: assetBaseUrl.replace(/\/$/, ''),
      showPlaceholderLabels,
      progress,
      saveQuizResult,
      clearProgress,
      onExit,
      embedsBlocked,
      muted,
      toggleMute,
      say,
      tone,
    }),
    [route, navigate, assetBaseUrl, showPlaceholderLabels, progress, saveQuizResult, clearProgress, onExit, embedsBlocked, muted, toggleMute, say, tone],
  );

  const level = route.page === 'level' ? getLevel(route.levelId) : null;

  return (
    <RoboticsContext.Provider value={value}>
      <div className="robotics-root" ref={rootRef}>
        {level ? <LevelPage level={level} /> : <RoboticsHome />}
      </div>
    </RoboticsContext.Provider>
  );
}
