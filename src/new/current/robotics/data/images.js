// =====================================================================
// CENTRAL IMAGE LIST – every picture in Robotics is listed here only.
//
// To ADD or CHANGE a photo:
//   1. Put the file in public/robotics-assets/images/<folder>/
//   2. Set `src` below to 'images/<folder>/<file name>'
// If `src` is empty or the file is missing, the built-in drawing
// (`illustration`) is shown instead – never a broken image.
// =====================================================================

const photo = (src, alt) => ({ src, alt, illustration: null });
const drawing = (illustration, alt) => ({ src: '', alt, illustration });

export const images = {
  // ---------- Batteries ----------
  'battery-coin': photo('images/batteries/coin-cell-cr2032.jpg', 'Coin cell battery (CR2032, 3 volts)'),
  'battery-aa': photo('images/batteries/aa-batteries.jpg', 'Two AA batteries'),
  'battery-aaa': photo('images/batteries/aaa-battery.jpg', 'An AAA battery'),
  'battery-9v': photo('images/batteries/9v-battery-with-snap.jpg', 'A 9 volt battery with its snap connector'),
  'battery-9v-terminals': photo('images/batteries/9v-battery-terminals.jpg', '9 volt battery with negative and positive terminals labelled'),
  'battery-family': photo('images/batteries/battery-family.jpg', 'Different batteries: AAA, AA, C, D, 9V and coin'),
  'battery-symbol': photo('images/batteries/battery-symbol.jpg', 'Battery symbol: short line is minus, long line is plus'),

  // ---------- Polarity ----------
  'polarity-water-tank': photo('images/polarity/polarity-water-tank.jpg', 'A battery is like a water tank: plus and minus sides and a complete path light the LED'),
  'polarity-current': photo('images/polarity/current-direction.jpg', 'Current goes from plus around the circuit to minus'),

  // ---------- Wires ----------
  'wire-colour-wires': photo('images/wires/colour-wires.jpg', 'Bundles of coloured wires'),
  'copper-tape-rolls': photo('images/wires/copper-tape-rolls.jpg', 'Rolls of copper conductive tape'),
  'wire-copper-tape': photo('images/circuits/simple-paper-circuit.jpg', 'Copper conductive tape used as wires in a paper circuit'),

  // ---------- LEDs (drawings until photos are added) ----------
  'led-red': drawing('ledRed', 'A red LED'),
  'led-green': drawing('ledGreen', 'A green LED'),
  'led-blue': drawing('ledBlue', 'A blue LED'),
  'led-yellow': drawing('ledYellow', 'A yellow LED'),
  'led-legs': drawing('ledLegs', 'LED with a long leg (plus) and a short leg (minus)'),
  'led-on-9v': photo('images/leds/led-on-9v-battery.jpg', 'An LED and a resistor glowing on a 9 volt battery'),

  // ---------- Resistor ----------
  'resistor': drawing('resistor', 'A resistor with coloured bands'),

  // ---------- Switches ----------
  'switch-rocker': photo('images/switches/rocker-switches.jpg', 'Red rocker switches'),
  'switch-wall': photo('images/switches/wall-switch.jpg', 'A wall switch board'),

  // ---------- Circuits (Level 2) ----------
  'circuit-simple-paper': photo('images/circuits/simple-paper-circuit.jpg', 'A simple paper circuit with one green LED'),
  'circuit-series-paper': photo('images/circuits/series-paper-circuit.jpg', 'A series paper circuit with two LEDs in one line'),
  'circuit-parallel-paper': photo('images/circuits/parallel-paper-circuit.jpg', 'A parallel paper circuit with two glowing LEDs'),

  // ---------- Level 3 experiments ----------
  'exp-star': photo('images/experiments/paper-circuit-star.jpg', 'Paper circuit star with four LEDs and copper tape'),
  'exp-ceiling': photo('images/experiments/ceiling-light.jpg', 'Paper circuit ceiling light with a switch'),
  'exp-cake': photo('images/experiments/birthday-cake-candle.jpg', 'Make a wish card: cupcake with a glowing candle'),
  'exp-traffic': photo('images/experiments/traffic-light.jpg', 'Paper circuit traffic light: stop, wait, go'),
  'exp-holidays': photo('images/experiments/happy-holidays-card.jpg', 'Happy holidays card with glowing ornaments'),
  'exp-house': photo('images/experiments/glowing-house.jpg', 'Paper house with an LED light'),

  // Real circuits made with WIRES – drawings until your photos are added
  // (put the photo in images/circuits/ and change these to photo(...))
  'circuit-simple-wires': drawing('simpleCircuit', 'A simple LED circuit made with wires'),
  'circuit-series-wires': drawing('seriesCircuit', 'A series circuit made with wires'),
  'circuit-parallel-wires': drawing('parallelCircuit', 'A parallel circuit made with wires'),

  // Circuit diagrams drawn with symbols
  'diagram-simple': photo('images/circuits/simple-circuit-diagram.jpg', 'Circuit diagram: battery, switch and light bulb in one loop'),
  'diagram-series': photo('images/circuits/series-circuit-diagram.jpg', 'Series circuit diagram: no branches, one single loop'),
  'diagram-parallel': photo('images/circuits/parallel-circuit-diagram.jpg', 'Parallel circuit diagram: three separate branches'),
};

// Real battery cut-outs used inside the animations.
export const sceneBatteries = {
  aa: { src: 'images/scene/aa-single.png', label: 'Battery', width: 24, height: 76 },
  coin: { src: 'images/scene/coin-cell.png', label: 'Coin 3V', width: 66, height: 62 },
  nine: { src: 'images/scene/9v-battery.png', label: '9V', width: 44, height: 74 },
};
