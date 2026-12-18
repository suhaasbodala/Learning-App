// Pictures for Spot the Differences, drawn in SVG (no image files).
// Each scene is 400 × 300. Every item can be changed in the right-hand picture:
//   hide  – the item is missing
//   color – the item has another colour
//   size  – the item is bigger
// To add a scene, copy one below: give it a background and a list of items.

const OL = '#3b2f4a'; // outline colour
const SW = 1.6; // outline width

/* ---------- Items: each is drawn around (0, 0), about 40 units across ---------- */
const KINDS = {
  sun: (c) => (
    <g>
      {Array.from({ length: 8 }, (_, i) => (
        <line key={i} x1="0" y1="-19" x2="0" y2="-25" stroke={c} strokeWidth="3.5" strokeLinecap="round" transform={`rotate(${i * 45})`} />
      ))}
      <circle r="15" fill={c} stroke={OL} strokeWidth={SW} />
    </g>
  ),
  cloud: (c) => (
    <path
      d="M-24 8 Q-30 -4 -16 -6 Q-14 -18 0 -16 Q10 -24 18 -12 Q30 -12 26 2 Q30 10 20 10 L-20 10 Q-26 10 -24 8 Z"
      fill={c}
      stroke="#9fb7cc"
      strokeWidth="1.2"
    />
  ),
  tree: (c) => (
    <g>
      <rect x="-5" y="0" width="10" height="32" fill="#8b5a2b" stroke={OL} strokeWidth={SW} />
      <circle cx="-11" cy="-4" r="13" fill={c} stroke={OL} strokeWidth={SW} />
      <circle cx="11" cy="-4" r="13" fill={c} stroke={OL} strokeWidth={SW} />
      <circle cx="0" cy="-15" r="16" fill={c} stroke={OL} strokeWidth={SW} />
    </g>
  ),
  apple: (c) => (
    <g>
      <line x1="0" y1="-6" x2="1" y2="-10" stroke="#5c3d1e" strokeWidth="1.6" />
      <circle r="6" fill={c} stroke={OL} strokeWidth="1.2" />
    </g>
  ),
  house: (c) => <rect x="-32" y="-26" width="64" height="52" fill={c} stroke={OL} strokeWidth={SW} />,
  roof: (c) => <polygon points="-40,0 0,-30 40,0" fill={c} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />,
  door: (c) => (
    <g>
      <rect x="-8" y="-16" width="16" height="32" rx="2" fill={c} stroke={OL} strokeWidth={SW} />
      <circle cx="4" cy="1" r="1.6" fill="#ffd43b" />
    </g>
  ),
  win: (c) => (
    <g>
      <rect x="-10" y="-10" width="20" height="20" fill="#d0ebff" stroke={c} strokeWidth="3" />
      <line x1="0" y1="-10" x2="0" y2="10" stroke={c} strokeWidth="2" />
      <line x1="-10" y1="0" x2="10" y2="0" stroke={c} strokeWidth="2" />
    </g>
  ),
  chimney: (c) => <rect x="-6" y="-12" width="12" height="24" fill={c} stroke={OL} strokeWidth={SW} />,
  flower: (c) => (
    <g>
      <line x1="0" y1="2" x2="0" y2="24" stroke="#2f9e44" strokeWidth="2.5" />
      {Array.from({ length: 5 }, (_, i) => (
        <circle key={i} cx="0" cy="-7" r="5.5" fill={c} stroke={OL} strokeWidth="1" transform={`rotate(${i * 72})`} />
      ))}
      <circle r="4" fill={c === '#fcc419' ? '#e8590c' : '#fcc419'} stroke={OL} strokeWidth="1" />
    </g>
  ),
  bird: (c) => (
    <g>
      <ellipse rx="11" ry="7.5" fill={c} stroke={OL} strokeWidth={SW} />
      <path d="M-3 -2 Q2 -12 7 -2 Z" fill={c} stroke={OL} strokeWidth="1.2" />
      <polygon points="10,-2 17,0 10,3" fill="#f08c00" stroke={OL} strokeWidth="1" />
      <circle cx="6" cy="-2" r="1.4" fill={OL} />
    </g>
  ),
  butterfly: (c) => (
    <g>
      <ellipse cx="-8" cy="-6" rx="8" ry="10" fill={c} stroke={OL} strokeWidth="1.3" transform="rotate(-25 -8 -6)" />
      <ellipse cx="8" cy="-6" rx="8" ry="10" fill={c} stroke={OL} strokeWidth="1.3" transform="rotate(25 8 -6)" />
      <ellipse cx="-6" cy="7" rx="5" ry="6" fill={c} stroke={OL} strokeWidth="1.3" />
      <ellipse cx="6" cy="7" rx="5" ry="6" fill={c} stroke={OL} strokeWidth="1.3" />
      <rect x="-1.5" y="-12" width="3" height="24" rx="1.5" fill={OL} />
    </g>
  ),
  ball: (c) => (
    <g>
      <circle r="10" fill={c} stroke={OL} strokeWidth={SW} />
      <path d="M-10 0 Q0 -7 10 0" fill="none" stroke="#fff" strokeWidth="2.5" />
    </g>
  ),
  kite: (c) => (
    <g>
      <polyline points="0,16 -5,24 4,30 -3,38" fill="none" stroke={OL} strokeWidth="1.3" />
      <polygon points="0,-16 12,0 0,16 -12,0" fill={c} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
      <line x1="0" y1="-16" x2="0" y2="16" stroke={OL} strokeWidth="1" />
      <line x1="-12" y1="0" x2="12" y2="0" stroke={OL} strokeWidth="1" />
    </g>
  ),
  mushroom: (c) => (
    <g>
      <rect x="-5" y="0" width="10" height="12" rx="3" fill="#fff4e6" stroke={OL} strokeWidth="1.3" />
      <path d="M-15 1 Q-14 -14 0 -14 Q14 -14 15 1 Z" fill={c} stroke={OL} strokeWidth={SW} />
      <circle cx="-6" cy="-7" r="2.4" fill="#fff" />
      <circle cx="5" cy="-9" r="2" fill="#fff" />
    </g>
  ),
  cat: (c) => (
    <g>
      <path d="M12 6 Q24 2 20 -10" fill="none" stroke={OL} strokeWidth="4" strokeLinecap="round" />
      <path d="M12 6 Q24 2 20 -10" fill="none" stroke={c} strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="2" cy="6" rx="13" ry="9" fill={c} stroke={OL} strokeWidth={SW} />
      <polygon points="-16,-14 -13,-24 -7,-16" fill={c} stroke={OL} strokeWidth="1.3" />
      <polygon points="-3,-16 1,-24 4,-13" fill={c} stroke={OL} strokeWidth="1.3" />
      <circle cx="-7" cy="-8" r="10" fill={c} stroke={OL} strokeWidth={SW} />
      <circle cx="-10" cy="-9" r="1.4" fill={OL} />
      <circle cx="-4" cy="-9" r="1.4" fill={OL} />
    </g>
  ),
  fish: (c) => (
    <g>
      <polygon points="10,0 20,-8 20,8" fill={c} stroke={OL} strokeWidth="1.3" strokeLinejoin="round" />
      <ellipse rx="13" ry="8" fill={c} stroke={OL} strokeWidth={SW} />
      <circle cx="-6" cy="-2" r="1.6" fill={OL} />
    </g>
  ),
  boat: (c) => (
    <g>
      <line x1="0" y1="0" x2="0" y2="-30" stroke={OL} strokeWidth="2" />
      <polygon points="2,-28 2,-3 20,-3" fill={c} stroke={OL} strokeWidth="1.3" strokeLinejoin="round" />
      <polygon points="-2,-24 -2,-3 -15,-3" fill="#fff" stroke={OL} strokeWidth="1.3" strokeLinejoin="round" />
      <polygon points="-24,0 24,0 16,11 -16,11" fill="#a0522d" stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
    </g>
  ),
  crab: (c) => (
    <g>
      {[-1, 1].map((d) => (
        <g key={d}>
          <line x1={9 * d} y1="4" x2={16 * d} y2="10" stroke={OL} strokeWidth="1.6" />
          <line x1={6 * d} y1="6" x2={11 * d} y2="13" stroke={OL} strokeWidth="1.6" />
          <line x1={9 * d} y1="-3" x2={14 * d} y2="-10" stroke={OL} strokeWidth="1.6" />
          <circle cx={15 * d} cy="-13" r="4.5" fill={c} stroke={OL} strokeWidth="1.2" />
        </g>
      ))}
      <ellipse rx="12" ry="8" fill={c} stroke={OL} strokeWidth={SW} />
      <circle cx="-4" cy="-3" r="1.4" fill={OL} />
      <circle cx="4" cy="-3" r="1.4" fill={OL} />
    </g>
  ),
  star: (c) => (
    <polygon
      points={Array.from({ length: 10 }, (_, i) => {
        const r = i % 2 ? 5.5 : 13;
        const a = (Math.PI / 5) * i - Math.PI / 2;
        return `${(r * Math.cos(a)).toFixed(1)},${(r * Math.sin(a)).toFixed(1)}`;
      }).join(' ')}
      fill={c}
      stroke={OL}
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  ),
  shell: (c) => (
    <g>
      <path d="M0 9 L-12 -4 Q0 -14 12 -4 Z" fill={c} stroke={OL} strokeWidth="1.3" strokeLinejoin="round" />
      <line x1="0" y1="9" x2="0" y2="-10" stroke={OL} strokeWidth="0.9" />
      <line x1="0" y1="9" x2="-7" y2="-8" stroke={OL} strokeWidth="0.9" />
      <line x1="0" y1="9" x2="7" y2="-8" stroke={OL} strokeWidth="0.9" />
    </g>
  ),
  palm: (c) => (
    <g>
      <path d="M2 40 Q-4 15 4 -10" fill="none" stroke="#8b5a2b" strokeWidth="7" strokeLinecap="round" />
      {[-150, -110, -70, -30, 10].map((a) => (
        <path
          key={a}
          d="M0 0 Q14 -10 30 0 Q14 -3 0 0 Z"
          fill={c}
          stroke={OL}
          strokeWidth="1.2"
          transform={`translate(4 -10) rotate(${a})`}
        />
      ))}
    </g>
  ),
  umbrella: (c) => (
    <g>
      <line x1="0" y1="-12" x2="3" y2="30" stroke={OL} strokeWidth="2" />
      <path d="M-26 -10 Q0 -40 26 -10 Q19 -15 13 -10 Q6 -15 0 -10 Q-6 -15 -13 -10 Q-19 -15 -26 -10 Z" fill={c} stroke={OL} strokeWidth={SW} />
    </g>
  ),
  bucket: (c) => (
    <g>
      <path d="M-9 -8 Q0 -20 9 -8" fill="none" stroke={OL} strokeWidth="1.4" />
      <polygon points="-10,-8 10,-8 7,10 -7,10" fill={c} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
    </g>
  ),
  moon: (c) => <path d="M2 -16 A16 16 0 0 0 2 16 A9 16 0 0 1 2 -16 Z" fill={c} stroke={OL} strokeWidth="1.3" strokeLinejoin="round" />,
  planet: (c) => (
    <g>
      <circle r="14" fill={c} stroke={OL} strokeWidth={SW} />
      <ellipse rx="24" ry="6" fill="none" stroke="#ffd8a8" strokeWidth="3" transform="rotate(-18)" />
    </g>
  ),
  rocket: (c) => (
    <g>
      <path d="M-6 18 L0 30 L6 18 Z" fill="#ffa94d" />
      <polygon points="-9,8 -17,20 -9,18" fill="#e03131" stroke={OL} strokeWidth="1.2" />
      <polygon points="9,8 17,20 9,18" fill="#e03131" stroke={OL} strokeWidth="1.2" />
      <path d="M-9 18 L-9 -8 Q0 -30 9 -8 L9 18 Z" fill={c} stroke={OL} strokeWidth={SW} />
      <circle cx="0" cy="-3" r="4.5" fill="#a5d8ff" stroke={OL} strokeWidth="1.3" />
    </g>
  ),
  lamp: (c) => (
    <g>
      <line x1="0" y1="-6" x2="0" y2="26" stroke={OL} strokeWidth="2.5" />
      <ellipse cx="0" cy="27" rx="10" ry="3" fill={OL} />
      <polygon points="-13,-4 13,-4 8,-22 -8,-22" fill={c} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
    </g>
  ),
  clock: (c) => (
    <g>
      <circle r="14" fill={c} stroke={OL} strokeWidth={SW} />
      <circle r="10.5" fill="#fff" />
      <line x1="0" y1="0" x2="0" y2="-7" stroke={OL} strokeWidth="1.8" strokeLinecap="round" />
      <line x1="0" y1="0" x2="5" y2="2" stroke={OL} strokeWidth="1.8" strokeLinecap="round" />
    </g>
  ),
  frame: (c) => (
    <g>
      <rect x="-20" y="-15" width="40" height="30" fill={c} stroke={OL} strokeWidth={SW} />
      <rect x="-15" y="-10" width="30" height="20" fill="#e7f5ff" />
      <polygon points="-15,10 -5,-3 3,5 8,0 15,10" fill="#69db7c" />
      <circle cx="9" cy="-5" r="2.5" fill="#fcc419" />
    </g>
  ),
  bed: (c) => (
    <g>
      <rect x="-50" y="-26" width="8" height="40" rx="2" fill="#a0522d" stroke={OL} strokeWidth={SW} />
      <rect x="-44" y="-4" width="92" height="14" rx="3" fill="#fff" stroke={OL} strokeWidth={SW} />
      <rect x="-40" y="-12" width="22" height="10" rx="5" fill="#fff" stroke={OL} strokeWidth="1.3" />
      <rect x="-14" y="-8" width="62" height="18" rx="4" fill={c} stroke={OL} strokeWidth={SW} />
      <rect x="-44" y="10" width="6" height="10" fill="#a0522d" stroke={OL} strokeWidth="1.3" />
      <rect x="42" y="10" width="6" height="10" fill="#a0522d" stroke={OL} strokeWidth="1.3" />
    </g>
  ),
  teddy: (c) => (
    <g>
      <circle cx="-8" cy="-16" r="5" fill={c} stroke={OL} strokeWidth="1.3" />
      <circle cx="8" cy="-16" r="5" fill={c} stroke={OL} strokeWidth="1.3" />
      <ellipse cx="0" cy="8" rx="11" ry="12" fill={c} stroke={OL} strokeWidth={SW} />
      <circle cx="0" cy="-9" r="10" fill={c} stroke={OL} strokeWidth={SW} />
      <ellipse cx="0" cy="-5" rx="4.5" ry="3.5" fill="#fff4e6" />
      <circle cx="0" cy="-6" r="1.3" fill={OL} />
      <circle cx="-4" cy="-11" r="1.3" fill={OL} />
      <circle cx="4" cy="-11" r="1.3" fill={OL} />
    </g>
  ),
  books: (c) => (
    <g>
      <rect x="-15" y="-16" width="9" height="32" fill="#e03131" stroke={OL} strokeWidth="1.3" />
      <rect x="-5" y="-20" width="10" height="36" fill={c} stroke={OL} strokeWidth="1.3" />
      <rect x="6" y="-14" width="9" height="30" fill="#1c7ed6" stroke={OL} strokeWidth="1.3" />
    </g>
  ),
  plant: (c) => (
    <g>
      <ellipse cx="-7" cy="-14" rx="5" ry="11" fill="#40c057" stroke={OL} strokeWidth="1.2" transform="rotate(-25 -7 -14)" />
      <ellipse cx="7" cy="-14" rx="5" ry="11" fill="#40c057" stroke={OL} strokeWidth="1.2" transform="rotate(25 7 -14)" />
      <ellipse cx="0" cy="-18" rx="5" ry="12" fill="#2f9e44" stroke={OL} strokeWidth="1.2" />
      <polygon points="-11,-4 11,-4 8,14 -8,14" fill={c} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
    </g>
  ),
  rug: (c) => (
    <g>
      <ellipse rx="46" ry="11" fill={c} stroke={OL} strokeWidth={SW} />
      <ellipse rx="32" ry="6" fill="none" stroke="#fff" strokeWidth="2" opacity="0.8" />
    </g>
  ),
  balloon: (c) => (
    <g>
      <path d="M0 13 Q-4 22 2 30 Q6 36 0 42" fill="none" stroke={OL} strokeWidth="1.1" />
      <ellipse rx="10" ry="13" fill={c} stroke={OL} strokeWidth={SW} />
      <polygon points="-2,13 2,13 0,16" fill={c} stroke={OL} strokeWidth="1" />
    </g>
  ),
  car: (c) => (
    <g>
      <path d="M-26 4 L-26 -6 L-14 -8 L-8 -18 L10 -18 L18 -8 L26 -6 L26 4 Z" fill={c} stroke={OL} strokeWidth={SW} strokeLinejoin="round" />
      <polygon points="-6,-15 0,-15 0,-8 -11,-8" fill="#d0ebff" />
      <polygon points="3,-15 9,-15 14,-8 3,-8" fill="#d0ebff" />
      <circle cx="-14" cy="5" r="6" fill={OL} />
      <circle cx="14" cy="5" r="6" fill={OL} />
      <circle cx="-14" cy="5" r="2.5" fill="#ced4da" />
      <circle cx="14" cy="5" r="2.5" fill="#ced4da" />
    </g>
  ),
};

/* ---------- Scenes ---------- */
const sky = (top, bottom) => (
  <defs>
    <linearGradient id={`sky-${top.slice(1)}`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={top} />
      <stop offset="1" stopColor={bottom} />
    </linearGradient>
  </defs>
);

export const SCENES = [
  {
    id: 'garden',
    name: 'Garden',
    emoji: '🏡',
    background: (
      <>
        {sky('#8fd3ff', '#dff4ff')}
        <rect width="400" height="300" fill="url(#sky-8fd3ff)" />
        <path d="M0 200 Q100 180 200 196 Q300 210 400 192 L400 300 L0 300 Z" fill="#8fd16b" />
        <path d="M0 250 Q200 240 400 256 L400 300 L0 300 Z" fill="#79c257" />
      </>
    ),
    items: [
      { id: 'sun', kind: 'sun', x: 52, y: 48, s: 1.05, color: '#fcc419', types: ['color', 'hide', 'size'] },
      { id: 'cloud1', kind: 'cloud', x: 160, y: 46, s: 1.1, color: '#ffffff', types: ['hide', 'size'] },
      { id: 'cloud2', kind: 'cloud', x: 290, y: 62, s: 0.9, color: '#ffffff', types: ['hide', 'size'] },
      { id: 'bird', kind: 'bird', x: 226, y: 98, s: 1, color: '#4dabf7', types: ['hide', 'color'] },
      { id: 'house', kind: 'house', x: 140, y: 172, s: 1.25, color: '#ffe8a3', types: ['color'] },
      { id: 'chimney', kind: 'chimney', x: 162, y: 125, s: 1, color: '#c0504d', types: ['hide', 'color'] },
      { id: 'roof', kind: 'roof', x: 140, y: 140, s: 1.25, color: '#e8590c', types: ['color'] },
      { id: 'door', kind: 'door', x: 126, y: 184, s: 1.1, color: '#7048e8', types: ['color', 'hide'] },
      { id: 'window', kind: 'win', x: 158, y: 168, s: 1, color: '#e03131', types: ['color', 'hide'] },
      { id: 'tree', kind: 'tree', x: 326, y: 168, s: 1.45, color: '#40c057', types: ['color', 'size'] },
      { id: 'apple1', kind: 'apple', x: 312, y: 150, s: 1, color: '#e03131', types: ['hide', 'color'] },
      { id: 'apple2', kind: 'apple', x: 340, y: 140, s: 1, color: '#e03131', types: ['hide', 'color'] },
      { id: 'flower1', kind: 'flower', x: 40, y: 222, s: 1, color: '#e64980', types: ['hide', 'color'] },
      { id: 'flower2', kind: 'flower', x: 70, y: 236, s: 1, color: '#fcc419', types: ['hide', 'color'] },
      { id: 'flower3', kind: 'flower', x: 250, y: 238, s: 1, color: '#7048e8', types: ['hide', 'color'] },
      { id: 'butterfly', kind: 'butterfly', x: 88, y: 132, s: 0.9, color: '#ff922b', types: ['hide', 'color'] },
      { id: 'ball', kind: 'ball', x: 214, y: 262, s: 1.1, color: '#1c7ed6', types: ['hide', 'color', 'size'] },
      { id: 'mushroom', kind: 'mushroom', x: 372, y: 262, s: 1, color: '#e03131', types: ['hide', 'color'] },
      { id: 'cat', kind: 'cat', x: 300, y: 262, s: 1, color: '#ff922b', types: ['hide', 'color'] },
      { id: 'kite', kind: 'kite', x: 370, y: 40, s: 1, color: '#e64980', types: ['hide', 'color'] },
    ],
  },
  {
    id: 'beach',
    name: 'Beach',
    emoji: '🏖️',
    background: (
      <>
        {sky('#74c0fc', '#d0ebff')}
        <rect width="400" height="300" fill="url(#sky-74c0fc)" />
        <rect y="128" width="400" height="70" fill="#3d8bd9" />
        <path d="M0 140 Q25 134 50 140 T100 140 T150 140 T200 140 T250 140 T300 140 T350 140 T400 140" fill="none" stroke="#a5d8ff" strokeWidth="2" />
        <path d="M0 196 Q100 184 200 194 Q300 204 400 190 L400 300 L0 300 Z" fill="#f6d98b" />
      </>
    ),
    items: [
      { id: 'sun', kind: 'sun', x: 340, y: 46, s: 1.05, color: '#fcc419', types: ['color', 'hide', 'size'] },
      { id: 'cloud', kind: 'cloud', x: 110, y: 44, s: 1.1, color: '#ffffff', types: ['hide', 'size'] },
      { id: 'bird1', kind: 'bird', x: 210, y: 60, s: 0.9, color: '#f8f9fa', types: ['hide', 'color'] },
      { id: 'bird2', kind: 'bird', x: 240, y: 84, s: 0.8, color: '#f8f9fa', types: ['hide', 'color'] },
      { id: 'boat', kind: 'boat', x: 250, y: 136, s: 1.15, color: '#e03131', types: ['hide', 'color'] },
      { id: 'fish1', kind: 'fish', x: 90, y: 166, s: 0.95, color: '#ff922b', types: ['hide', 'color'] },
      { id: 'fish2', kind: 'fish', x: 330, y: 176, s: 0.85, color: '#fcc419', types: ['hide', 'color'] },
      { id: 'palm', kind: 'palm', x: 46, y: 206, s: 1.2, color: '#40c057', types: ['color', 'size'] },
      { id: 'umbrella', kind: 'umbrella', x: 300, y: 228, s: 1.25, color: '#e64980', types: ['color', 'hide'] },
      { id: 'ball', kind: 'ball', x: 180, y: 236, s: 1.15, color: '#7048e8', types: ['hide', 'color', 'size'] },
      { id: 'crab', kind: 'crab', x: 116, y: 262, s: 1, color: '#fa5252', types: ['hide', 'color'] },
      { id: 'starfish', kind: 'star', x: 230, y: 274, s: 1, color: '#ff922b', types: ['hide', 'color'] },
      { id: 'shell', kind: 'shell', x: 365, y: 270, s: 1, color: '#ffc9c9', types: ['hide', 'color'] },
      { id: 'bucket', kind: 'bucket', x: 352, y: 220, s: 1.1, color: '#1c7ed6', types: ['hide', 'color'] },
      { id: 'kite', kind: 'kite', x: 165, y: 92, s: 0.9, color: '#40c057', types: ['hide', 'color'] },
    ],
  },
  {
    id: 'bedroom',
    name: 'Bedroom',
    emoji: '🛏️',
    background: (
      <>
        <rect width="400" height="300" fill="#fff0d6" />
        <rect y="214" width="400" height="86" fill="#d9a066" />
        <line x1="0" y1="214" x2="400" y2="214" stroke="#a0522d" strokeWidth="3" />
      </>
    ),
    items: [
      { id: 'window', kind: 'win', x: 70, y: 70, s: 2.4, color: '#1c7ed6', types: ['color'] },
      { id: 'moon', kind: 'moon', x: 60, y: 60, s: 0.5, color: '#fcc419', types: ['hide'] },
      { id: 'frame', kind: 'frame', x: 210, y: 70, s: 1.2, color: '#e8590c', types: ['color', 'hide'] },
      { id: 'clock', kind: 'clock', x: 310, y: 60, s: 1.1, color: '#e64980', types: ['color', 'hide'] },
      { id: 'bed', kind: 'bed', x: 236, y: 186, s: 1.35, color: '#4dabf7', types: ['color'] },
      { id: 'teddy', kind: 'teddy', x: 214, y: 156, s: 0.9, color: '#c58a5a', types: ['hide', 'color'] },
      { id: 'lamp', kind: 'lamp', x: 70, y: 186, s: 1.2, color: '#fcc419', types: ['color', 'hide'] },
      { id: 'books', kind: 'books', x: 130, y: 196, s: 0.85, color: '#40c057', types: ['color', 'hide'] },
      { id: 'plant', kind: 'plant', x: 370, y: 196, s: 1.15, color: '#e8590c', types: ['color', 'hide'] },
      { id: 'rug', kind: 'rug', x: 150, y: 264, s: 1.2, color: '#7048e8', types: ['color'] },
      { id: 'ball', kind: 'ball', x: 88, y: 268, s: 1.1, color: '#e03131', types: ['hide', 'color', 'size'] },
      { id: 'cat', kind: 'cat', x: 330, y: 262, s: 1.05, color: '#868e96', types: ['hide', 'color'] },
      { id: 'balloon', kind: 'balloon', x: 360, y: 108, s: 1, color: '#fa5252', types: ['hide', 'color'] },
      { id: 'car', kind: 'car', x: 250, y: 270, s: 0.9, color: '#fcc419', types: ['hide', 'color'] },
    ],
  },
  {
    id: 'space',
    name: 'Space',
    emoji: '🚀',
    background: (
      <>
        <rect width="400" height="300" fill="#1b1f4b" />
        {[
          [20, 30], [90, 20], [150, 80], [230, 26], [300, 140], [380, 30], [40, 160], [120, 250], [210, 200], [350, 270], [270, 90], [10, 280],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="1.4" fill="#fff" opacity="0.8" />
        ))}
      </>
    ),
    items: [
      { id: 'moon', kind: 'moon', x: 70, y: 70, s: 1.6, color: '#ffe066', types: ['color', 'size'] },
      { id: 'planet1', kind: 'planet', x: 300, y: 70, s: 1.3, color: '#ff922b', types: ['color', 'hide'] },
      { id: 'planet2', kind: 'planet', x: 90, y: 220, s: 0.9, color: '#63e6be', types: ['color', 'hide'] },
      { id: 'rocket', kind: 'rocket', x: 200, y: 150, s: 1.5, color: '#f1f3f5', types: ['color'] },
      { id: 'star1', kind: 'star', x: 170, y: 50, s: 0.8, color: '#fcc419', types: ['hide', 'color'] },
      { id: 'star2', kind: 'star', x: 250, y: 220, s: 0.9, color: '#fcc419', types: ['hide', 'color'] },
      { id: 'star3', kind: 'star', x: 355, y: 180, s: 0.7, color: '#fcc419', types: ['hide', 'color'] },
      { id: 'star4', kind: 'star', x: 130, y: 140, s: 0.6, color: '#fcc419', types: ['hide', 'color'] },
      { id: 'star5', kind: 'star', x: 320, y: 250, s: 0.8, color: '#fcc419', types: ['hide', 'color'] },
      { id: 'star6', kind: 'star', x: 40, y: 130, s: 0.7, color: '#fcc419', types: ['hide', 'color'] },
      { id: 'planet3', kind: 'planet', x: 360, y: 120, s: 0.6, color: '#da77f2', types: ['color', 'hide'] },
      { id: 'star7', kind: 'star', x: 175, y: 262, s: 0.75, color: '#fcc419', types: ['hide', 'color'] },
    ],
  },
];

export const LEVELS = { easy: 5, medium: 7, hard: 9 }; // number of differences

const PALETTE = ['#e03131', '#f08c00', '#fcc419', '#40c057', '#1c7ed6', '#7048e8', '#e64980', '#ffffff', '#212529', '#20c997'];
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const far = (a, b) => {
  const [r1, g1, b1] = rgb(a);
  const [r2, g2, b2] = rgb(b);
  return Math.abs(r1 - r2) + Math.abs(g1 - g2) + Math.abs(b1 - b2) > 220;
};
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const shuffle = (a) => {
  const out = a.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

/** A new game: a scene (not the same as last time) and its random differences. */
export function newGame(level = 'easy', avoidScene) {
  const pool = SCENES.filter((s) => s.id !== avoidScene);
  const scene = pick(pool.length ? pool : SCENES);
  const count = Math.min(LEVELS[level], scene.items.length);
  const changed = shuffle(scene.items).slice(0, count);
  const diffs = changed.map((it) => {
    const type = pick(it.types);
    const diff = { id: it.id, type, x: it.x, y: it.y, r: Math.max(18, 24 * it.s) };
    if (type === 'color') diff.color = pick(PALETTE.filter((c) => far(c, it.color)));
    return diff;
  });
  return { scene, diffs };
}

/** Draws one picture. `diffs` are applied when `changed` is true. */
export function Picture({ scene, diffs, changed }) {
  const byId = changed ? Object.fromEntries(diffs.map((d) => [d.id, d])) : {};
  return (
    <>
      {scene.background}
      {scene.items.map((it) => {
        const d = byId[it.id];
        if (d?.type === 'hide') return null;
        const color = d?.type === 'color' ? d.color : it.color;
        const s = d?.type === 'size' ? it.s * 1.4 : it.s;
        return (
          <g key={it.id} transform={`translate(${it.x} ${it.y}) scale(${s})`}>
            {KINDS[it.kind](color)}
          </g>
        );
      })}
    </>
  );
}
