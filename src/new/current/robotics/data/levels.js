// =====================================================================
// ROBOTICS CONTENT – levels, topics and exercises.
// Keep it short: one simple line per topic for an 8-year-old.
//
// Topic fields:
//   title, line (one-line meaning), hero (big picture, optional),
//   analogy (one line, optional), picturesTitle, pictures [{ image, title, text }],
//   realCircuits [{ image, title }] (big pictures), diagram (image key),
//   animation (key in animations/index.js), video (key in videos.js), quizId
//
// Level 3 uses `experiments` instead of topics (see below).
// =====================================================================

export const topics = {
  // ---------------- Level 1 ----------------
  battery: {
    id: 'battery',
    title: 'Battery',
    line: 'A battery is the power house of a circuit.',
    picturesTitle: 'Types of Batteries',
    pictures: [
      { image: 'battery-coin', title: 'Coin Cell', text: 'Watches and toys' },
      { image: 'battery-aa', title: 'AA', text: 'TV remotes and clocks' },
      { image: 'battery-aaa', title: 'AAA', text: 'Small remotes' },
      { image: 'battery-9v', title: '9V', text: 'Smoke alarms and projects' },
    ],
    animation: 'battery-tank',
    video: 'battery',
    quizId: 'battery',
  },
  polarity: {
    id: 'polarity',
    title: 'Polarity',
    line: 'Polarity means knowing the positive (+) and negative (−) sides of a battery. Both sides are important to connect a circuit correctly.',
    hero: 'polarity-water-tank',
    analogy: 'Think of a battery like a water tank that helps water flow through a pipe. A circuit also needs a complete path.',
    picturesTitle: 'Find + and −',
    pictures: [
      { image: 'battery-9v-terminals', title: '9V Battery', text: 'Two terminals: + and −' },
      { image: 'battery-aa', title: 'AA Battery', text: 'Bump end is +' },
      { image: 'polarity-current', title: 'Current', text: 'Goes from + to −' },
      { image: 'battery-symbol', title: 'Battery Symbol', text: 'Long line is +' },
    ],
    animation: 'polarity',
    video: 'polarity',
    quizId: 'polarity',
  },
  wire: {
    id: 'wire',
    title: 'Wire',
    line: 'A wire is the road that electricity travels on.',
    picturesTitle: 'Wires We Use',
    pictures: [
      { image: 'wire-colour-wires', title: 'Wires', text: 'Metal inside, plastic outside' },
      { image: 'wire-copper-tape', title: 'Conductive Tape', text: 'Sticky copper tape works like a wire' },
      { image: 'battery-9v', title: 'Red and Black Wires', text: 'Red to +, black to −' },
    ],
    animation: 'wire-flow',
    video: 'wire',
    quizId: 'wire',
  },
  led: {
    id: 'led',
    title: 'LED',
    line: 'An LED is a tiny light that glows when current flows the right way.',
    picturesTitle: 'Types of LEDs',
    pictures: [
      { image: 'led-red', title: 'Red LED' },
      { image: 'led-green', title: 'Green LED' },
      { image: 'led-blue', title: 'Blue LED' },
      { image: 'led-yellow', title: 'Yellow LED' },
      { image: 'led-legs', title: 'Long Leg and Short Leg', text: 'Long leg is +, short leg is −' },
      { image: 'led-on-9v', title: 'LED on a Battery', text: 'It glows!' },
    ],
    animation: 'led',
    video: 'led',
    quizId: 'led',
  },
  resistor: {
    id: 'resistor',
    title: 'Resistor',
    line: 'A resistor slows down the current so the LED does not break.',
    picturesTitle: 'Resistor',
    pictures: [
      { image: 'resistor', title: 'Resistor', text: 'Coloured bands, two legs' },
      { image: 'led-on-9v', title: 'Resistor with an LED', text: 'Battery → resistor → LED' },
    ],
    animation: 'resistor',
    video: 'resistor',
    quizId: 'resistor',
  },
  switch: {
    id: 'switch',
    title: 'Switch',
    line: 'A switch turns the circuit ON and OFF.',
    picturesTitle: 'Switches Around Us',
    pictures: [
      { image: 'switch-rocker', title: 'Rocker Switch', text: 'Press to turn ON or OFF' },
      { image: 'switch-wall', title: 'Wall Switch', text: 'Lights and fans at home' },
    ],
    animation: 'switch',
    video: 'switch',
    quizId: 'switch',
  },

  // ---------------- Level 2 ----------------
  'simple-led': {
    id: 'simple-led',
    title: 'Simple LED Connection',
    line: 'One battery, one LED and one closed path.',
    realCircuits: [
      { image: 'circuit-simple-paper', title: 'Real Circuit – Conductive Tape' },
      { image: 'circuit-simple-wires', title: 'Real Circuit – Wires' },
    ],
    diagram: 'diagram-simple',
    animation: 'simple-led-build',
    video: 'simple-led',
    quizId: 'simple-led',
  },
  series: {
    id: 'series',
    title: 'Series Connection',
    line: 'Series: LEDs are connected one after another in one single path.',
    realCircuits: [
      { image: 'circuit-series-paper', title: 'Real Circuit – Conductive Tape' },
      { image: 'circuit-series-wires', title: 'Real Circuit – Wires' },
    ],
    diagram: 'diagram-series',
    animation: 'series',
    video: 'series',
    quizId: 'series',
  },
  parallel: {
    id: 'parallel',
    title: 'Parallel Connection',
    line: 'Parallel: each LED has its own separate path.',
    realCircuits: [
      { image: 'circuit-parallel-paper', title: 'Real Circuit – Conductive Tape' },
      { image: 'circuit-parallel-wires', title: 'Real Circuit – Wires' },
    ],
    diagram: 'diagram-parallel',
    animation: 'parallel',
    video: 'parallel',
    quizId: 'parallel',
  },
};

export const levels = [
  {
    id: 'level-1',
    number: 1,
    title: 'Level 1',
    subtitle: 'Parts of a Circuit',
    image: 'led-on-9v',
    status: 'available',
    topicIds: ['battery', 'polarity', 'wire', 'led', 'resistor', 'switch'],
    exercises: [{ id: 'level1-quiz', title: 'Identify the Problem Quiz', quizId: 'level1-final' }],
  },
  {
    id: 'level-2',
    number: 2,
    title: 'Level 2',
    subtitle: 'Build Circuits',
    image: 'circuit-simple-paper',
    status: 'available',
    topicIds: ['simple-led', 'series', 'parallel'],
    exercises: [{ id: 'level2-quiz', title: 'Circuit Quiz', quizId: 'level2-circuit' }],
  },
  {
    id: 'level-3',
    number: 3,
    title: 'Level 3',
    subtitle: 'Conductive Tape Experiments',
    image: 'copper-tape-rolls',
    status: 'available',
    topicIds: [],
    exercises: [],
    // Each experiment: front picture, materials list and one Instagram reel.
    // To add one, copy an entry, give it a new id and fill in the reel link.
    experiments: [
      {
        id: 'exp-1',
        title: 'Ceiling Light',
        image: 'exp-ceiling',
        materials: [
          { icon: '📄', name: 'Template printed on paper' },
          { icon: '🟫', name: 'Conductive copper tape' },
          { icon: '💡', name: 'LED' },
          { icon: '🔋', name: '1 coin cell battery (3V)' },
          { icon: '✂️', name: 'Scissors' },
          { icon: '🩹', name: 'Clear sticky tape' },
        ],
        instagram: 'https://www.instagram.com/reel/DafkiG_umbz/',
      },
      {
        id: 'exp-2',
        title: 'Paper Circuit Star',
        image: 'exp-star',
        materials: [
          { icon: '📄', name: 'Template printed on paper' },
          { icon: '🟫', name: 'Conductive copper tape' },
          { icon: '💡', name: '4 LEDs' },
          { icon: '🔋', name: '1 coin cell battery (3V)' },
          { icon: '✂️', name: 'Scissors' },
          { icon: '🩹', name: 'Clear sticky tape' },
        ],
        instagram: 'https://www.instagram.com/reel/DOa-UNEjqxQ/',
      },
      {
        id: 'exp-3',
        title: 'Birthday Cake Candle',
        image: 'exp-cake',
        materials: [
          { icon: '📄', name: 'Template printed on paper' },
          { icon: '🟫', name: 'Conductive copper tape' },
          { icon: '💡', name: 'LED' },
          { icon: '🔋', name: '1 coin cell battery (3V)' },
          { icon: '✂️', name: 'Scissors' },
          { icon: '🩹', name: 'Clear sticky tape' },
        ],
        instagram: 'https://www.instagram.com/reel/DZM-Tweu0B5/',
      },
      {
        id: 'exp-4',
        title: 'Traffic Light',
        image: 'exp-traffic',
        materials: [
          { icon: '📄', name: 'Template printed on paper' },
          { icon: '🟫', name: 'Conductive copper tape' },
          { icon: '💡', name: 'Red, yellow and green LEDs' },
          { icon: '🔋', name: '1 coin cell battery (3V)' },
          { icon: '✂️', name: 'Scissors' },
          { icon: '🩹', name: 'Clear sticky tape' },
        ],
        instagram: 'https://www.instagram.com/reel/C-XtIIfx4-s/',
      },
      {
        id: 'exp-5',
        title: 'Happy Holidays Card',
        image: 'exp-holidays',
        materials: [
          { icon: '📄', name: 'Template printed on paper' },
          { icon: '🟫', name: 'Conductive copper tape' },
          { icon: '💡', name: 'LEDs' },
          { icon: '🔋', name: '1 coin cell battery (3V)' },
          { icon: '✂️', name: 'Scissors' },
          { icon: '🩹', name: 'Clear sticky tape' },
        ],
        instagram: 'https://www.instagram.com/reel/DSm_S4NjmKs/',
      },
      {
        id: 'exp-6',
        title: 'Glowing House',
        image: 'exp-house',
        materials: [
          { icon: '📄', name: 'Template printed on paper' },
          { icon: '🟫', name: 'Conductive copper tape' },
          { icon: '💡', name: 'LED' },
          { icon: '🔋', name: '1 coin cell battery (3V)' },
          { icon: '✂️', name: 'Scissors' },
          { icon: '🩹', name: 'Clear sticky tape' },
        ],
        instagram: 'https://www.instagram.com/reel/DdogLKfycTh/',
      },
    ],
  },
];

export function getLevel(levelId) {
  return levels.find((l) => l.id === levelId) || null;
}

export function getTopic(topicId) {
  return topics[topicId] || null;
}

export function getLevelTopics(level) {
  return level.topicIds.map((id) => topics[id]).filter(Boolean);
}
