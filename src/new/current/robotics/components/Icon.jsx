// Small inline icon set (no icon library needed).
const STROKE = {
  home: 'M3 11.5 12 4l9 7.5M5.5 10v10h5v-6h3v6h5V10',
  back: 'M15 18l-6-6 6-6',
  next: 'M9 6l6 6-6 6',
  restart: 'M4 12a8 8 0 1 0 2.4-5.7M4 4.5V9h4.5',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  x: 'M6.5 6.5l11 11M17.5 6.5l-11 11',
  bolt: 'M13 2.5 4.5 14H11l-1 7.5 8.5-11.5H12z',
  shield: 'M12 3l8 3v6c0 4.8-3.4 8-8 9-4.6-1-8-4.2-8-9V6z M12 8v5 M12 16.2v.3',
  idea: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.8 10.6c.6.5.8 1.3.8 2.4h6c0-1.1.2-1.9.8-2.4A6 6 0 0 0 12 3z',
  question: 'M12 21.5a9.5 9.5 0 1 0 0-19 9.5 9.5 0 0 0 0 19zM9.4 9.2a2.7 2.7 0 1 1 3.8 2.5c-.7.3-1.2 1-1.2 1.8v.6M12 17.2v.2',
  image: 'M3.5 5h17v14h-17zM3.5 16l5-5 4 4 3-3 5 5M15.5 9.2v.1',
  video: 'M3 6.5h12.5v11H3zM15.5 10.5l5.5-3.2v9.4l-5.5-3.2',
  lock: 'M6.5 11h11v9.5h-11zM8.5 11V8a3.5 3.5 0 0 1 7 0v3',
  book: 'M4 5.5c3-1 5.5-.6 8 1 2.5-1.6 5-2 8-1V19c-3-1-5.5-.6-8 1-2.5-1.6-5-2-8-1zM12 6.5V20',
  play2: 'M12 21.5a9.5 9.5 0 1 0 0-19 9.5 9.5 0 0 0 0 19zM10 8.5v7l5.5-3.5z',
  cards: 'M4 7h11v13H4zM8 4h12v13',
  spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8',
  steps: 'M4 19h5v-5h5V9h6',
  flag: 'M5 21V4M5 4h11l-2 4 2 4H5',
  exit: 'M10 17l-5-5 5-5M5 12h11M14 4h5v16h-5',
  target: 'M12 21.5a9.5 9.5 0 1 0 0-19 9.5 9.5 0 0 0 0 19zM12 16.5a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zM12 12.2v-.4',
  scissors: 'M6 7.5a2.5 2.5 0 1 0 0-.1zM6 19a2.5 2.5 0 1 0 0-.1zM8.2 8.8 20 17M8.2 17.7 20 9',
};

const FILLED = {
  play: 'M8 5.5v13l10.5-6.5z',
  pause: 'M6.5 5h4v14h-4zM13.5 5h4v14h-4z',
  star: 'M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z',
};

export default function Icon({ name, className = '', title }) {
  const filled = FILLED[name];
  const d = filled || STROKE[name];
  if (!d) return null;
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke={filled ? 'none' : 'currentColor'}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={title ? undefined : 'true'}
      role={title ? 'img' : undefined}
      focusable="false"
    >
      {title && <title>{title}</title>}
      <path d={d} />
    </svg>
  );
}
