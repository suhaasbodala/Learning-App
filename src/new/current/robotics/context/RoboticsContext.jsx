import { createContext, useContext } from 'react';

// Shared settings and helpers for every Robotics component.
export const RoboticsContext = createContext({
  route: { page: 'home' },
  navigate: () => {},
  assetBaseUrl: '/robotics-assets',
  showPlaceholderLabels: false,
  progress: {},
  saveQuizResult: () => {},
  clearProgress: () => {},
  onExit: null,
  muted: false,
  toggleMute: () => {},
  say: () => {},
  tone: () => {},
});

export function useRobotics() {
  return useContext(RoboticsContext);
}
