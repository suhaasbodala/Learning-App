// =====================================================================
// ALL QUIZZES – mostly picture questions, short words.
// Topic quizzes: 10 questions. Exercises: 15 questions.
//
// Question:
//   question: short text
//   visual:   picture shown with the question (optional)
//   options:  ['text', …]  or  [{ label?, visual }, …] for picture answers
//   answer:   index of the right option (0 = first)
//   explain:  one short line shown after answering
//   type 'truefalse' uses answer: true / false
//
// Pictures: { kind: 'image', key: 'battery-aa' }        (data/images.js)
//           { kind: 'circuit', props: { led: 'reversed' } }
//           { kind: 'series' | 'parallel', props: {…} }
//           { kind: 'diagram', name: 'resistor' }
// =====================================================================

const img = (key) => ({ visual: { kind: 'image', key } });
const pic = (key) => ({ kind: 'image', key });
const circuit = (props = {}) => ({ kind: 'circuit', props });
const series = (props = {}) => ({ kind: 'series', props });
const parallel = (props = {}) => ({ kind: 'parallel', props });
const diagram = (name) => ({ kind: 'diagram', name });
const opt = (visual) => ({ visual });
const tf = (question, answer, explain) => ({ type: 'truefalse', question, answer, explain });

const ON = { switchState: 'on' };

export const quizzes = {
  // =================== Level 1 topics ===================
  battery: {
    id: 'battery',
    title: 'Battery Quiz',
    questions: [
      { question: 'Which one is a coin cell?', options: [img('battery-aa'), img('battery-coin'), img('battery-9v'), img('battery-aaa')], answer: 1, explain: 'A coin cell is small, flat and round.' },
      { question: 'Which one is a 9V battery?', options: [img('battery-aaa'), img('battery-coin'), img('battery-9v')], answer: 2, explain: 'A 9V battery is a box with two snaps.' },
      { question: 'Which one is an AA battery?', options: [img('battery-9v'), img('battery-aa'), img('battery-coin')], answer: 1, explain: 'AA batteries are long and round.' },
      { question: 'Which one is an AAA battery?', options: [img('battery-coin'), img('battery-9v'), img('battery-aaa')], answer: 2, explain: 'AAA is thinner than AA.' },
      tf('A battery is the power house of a circuit.', true, 'Yes! It gives the energy.'),
      { question: 'Which battery is used in paper circuits?', options: [img('battery-9v'), img('battery-coin'), img('battery-aa')], answer: 1, explain: 'The flat coin cell.' },
      { question: 'Which battery has two snaps on top?', options: ['9V battery', 'AA battery', 'Coin cell'], answer: 0, explain: 'The 9V battery.' },
      { question: 'Which picture is the battery symbol?', options: [opt(pic('battery-symbol')), opt(diagram('resistor')), opt(diagram('led'))], answer: 0, explain: 'A long line and a short line.' },
      { question: 'A battery gives…', options: ['Energy', 'Water', 'Paper'], answer: 0, explain: 'Energy to make the circuit work.' },
      tf('A battery has a + side and a − side.', true, 'Yes! Every battery has both.'),
    ],
  },

  polarity: {
    id: 'polarity',
    title: 'Polarity Quiz',
    questions: [
      { question: 'Which circuit is connected the right way?', options: [opt(circuit({ battery: 'reversed' })), opt(circuit())], answer: 1, explain: 'Battery + goes to the LED’s long leg.' },
      { question: 'Which end of this battery is + ?', visual: pic('battery-aa'), options: ['The top (bump) end', 'The flat bottom end'], answer: 0, explain: 'The bump end is +.' },
      { question: 'In the battery symbol, the LONG line is…', visual: pic('battery-symbol'), options: ['+ positive', '− negative'], answer: 0, explain: 'Long line +, short line −.' },
      { question: 'Which wire colour goes to − ?', visual: pic('battery-9v'), options: ['Red', 'Black'], answer: 1, explain: 'Red to +, black to −.' },
      { question: 'Which picture shows + and − on a 9V battery?', options: [img('battery-9v-terminals'), img('wire-colour-wires'), img('switch-rocker')], answer: 0, explain: 'The 9V battery has two terminals.' },
      { question: 'Current flows from…', visual: pic('polarity-current'), options: ['+ to −', '− to +'], answer: 0, explain: 'From + around to −.' },
      { question: 'The LED’s long leg goes to…', options: ['+', '−'], answer: 0, explain: 'Long leg to +.' },
      { question: 'Which circuit is WRONG?', options: [opt(circuit()), opt(circuit({ led: 'reversed' }))], answer: 1, explain: 'In B the LED is the wrong way.' },
      tf('If the battery is turned around, the LED still glows.', false, 'No. + and − must be the right way.'),
      { question: 'Red wire goes to…', visual: pic('battery-9v'), options: ['+', '−'], answer: 0, explain: 'Red is +.' },
    ],
  },

  wire: {
    id: 'wire',
    title: 'Wire Quiz',
    questions: [
      { question: 'Which one is conductive tape?', options: [img('battery-coin'), img('wire-copper-tape'), img('switch-rocker')], answer: 1, explain: 'Shiny copper tape works like a wire.' },
      { question: 'Which one shows wires?', options: [img('wire-colour-wires'), img('battery-aaa'), img('led-red')], answer: 0, explain: 'These are bundles of wires.' },
      { question: 'What is wrong in this circuit?', visual: circuit({ missingWire: 'right' }), options: ['A wire is missing', 'The LED is upside down', 'Nothing is wrong'], answer: 0, explain: 'There is a gap.' },
      tf('Electricity needs a complete path to flow.', true, 'Yes! No gaps allowed.'),
      { question: 'What is inside a wire?', options: ['Metal', 'Water', 'Paper'], answer: 0, explain: 'Copper metal.' },
      { question: 'The plastic outside a wire keeps us…', options: ['Safe', 'Wet', 'Hot'], answer: 0, explain: 'Plastic keeps us safe.' },
      { question: 'Find the circuit with a missing wire.', options: [opt(circuit()), opt(circuit({ missingWire: 'top' }))], answer: 1, explain: 'B has a gap at the top.' },
      { question: 'A wire is like a…', options: ['Water pipe', 'Water tank', 'Gate'], answer: 0, explain: 'Current flows like water in a pipe.' },
      { question: 'Which one can carry electricity?', options: ['Copper tape', 'Paper', 'Plastic'], answer: 0, explain: 'Copper is a metal.' },
      { question: 'Where is the gap?', visual: circuit({ missingWire: 'bottom' }), options: ['Bottom wire', 'Top wire', 'No gap'], answer: 0, explain: 'The bottom wire is broken.' },
    ],
  },

  led: {
    id: 'led',
    title: 'LED Quiz',
    questions: [
      { question: 'Which one is the green LED?', options: [img('led-red'), img('led-blue'), img('led-green'), img('led-yellow')], answer: 2, explain: 'That is green.' },
      { question: 'Which leg of the LED is + ?', visual: { kind: 'illustration', name: 'ledLegsPlain' }, options: ['Long leg', 'Short leg'], answer: 0, explain: 'Long leg is +.' },
      { question: 'Which LED will glow?', options: [opt(circuit({ led: 'reversed' })), opt(circuit())], answer: 1, explain: 'The long leg must face +.' },
      tf('An LED glows even when it is turned the wrong way.', false, 'No. It works only one way.'),
      { question: 'Which one is the red LED?', options: [img('led-blue'), img('led-red'), img('led-yellow')], answer: 1, explain: 'That is red.' },
      { question: 'Which one is the yellow LED?', options: [img('led-green'), img('led-red'), img('led-yellow')], answer: 2, explain: 'That is yellow.' },
      { question: 'The LED’s short leg is…', options: ['−', '+'], answer: 0, explain: 'Short leg is −.' },
      { question: 'What is wrong?', visual: circuit({ led: 'reversed' }), options: ['LED is the wrong way', 'No battery', 'Too many wires'], answer: 0, explain: 'Turn the LED around.' },
      { question: 'Which picture shows an LED glowing on a battery?', options: [img('led-on-9v'), img('battery-aa'), img('switch-wall')], answer: 0, explain: 'The LED is lit!' },
      { question: 'An LED gives us…', options: ['Light', 'Water', 'Wind'], answer: 0, explain: 'LEDs make light.' },
    ],
  },

  resistor: {
    id: 'resistor',
    title: 'Resistor Quiz',
    questions: [
      { question: 'Which one is a resistor?', options: [img('led-red'), img('resistor'), img('battery-coin'), img('switch-rocker')], answer: 1, explain: 'It has coloured bands.' },
      { question: 'Which circuit has NO resistor?', options: [opt(circuit()), opt(circuit({ resistor: false }))], answer: 1, explain: 'B has no resistor.' },
      { question: 'A resistor makes the current…', options: ['Slower', 'Faster'], answer: 0, explain: 'It slows the current.' },
      tf('A resistor protects the LED.', true, 'Yes! It stops too much current.'),
      { question: 'Which symbol is the resistor?', options: [opt(diagram('led')), opt(diagram('resistor')), opt(diagram('cell'))], answer: 1, explain: 'The zig-zag line.' },
      { question: 'Without a resistor, the LED can…', options: ['Break', 'Sing', 'Grow'], answer: 0, explain: 'Too much current breaks it.' },
      { question: 'What is missing?', visual: circuit({ resistor: false }), options: ['Resistor', 'LED', 'Battery'], answer: 0, explain: 'There is no resistor.' },
      { question: 'A resistor is like a…', options: ['Narrow pipe', 'Water tank', 'Gate'], answer: 0, explain: 'A narrow pipe slows water.' },
      { question: 'Which circuit is safe for the LED?', options: [opt(circuit({ resistor: false })), opt(circuit())], answer: 1, explain: 'B has a resistor.' },
      { question: 'A resistor has coloured…', options: ['Bands', 'Wheels', 'Lights'], answer: 0, explain: 'The bands show its value.' },
    ],
  },

  switch: {
    id: 'switch',
    title: 'Switch Quiz',
    questions: [
      { question: 'Which one is a switch?', options: [img('battery-aa'), img('switch-rocker'), img('wire-colour-wires')], answer: 1, explain: 'Rocker switches turn things ON and OFF.' },
      { question: 'In which picture is the switch ON?', options: [opt(circuit({ switchState: 'off' })), opt(circuit(ON))], answer: 1, explain: 'ON = no gap, the LED glows.', livePictures: true },
      { question: 'The switch is OFF. The LED will be…', visual: circuit({ switchState: 'off' }), options: ['ON', 'OFF'], answer: 1, explain: 'OFF makes a gap.' },
      tf('A switch turns a circuit ON and OFF.', true, 'Yes!'),
      { question: 'Which one is a wall switch?', options: [img('switch-wall'), img('battery-9v'), img('led-red')], answer: 0, explain: 'Wall switches control lights and fans.' },
      { question: 'Which symbol shows the switch OFF?', options: [opt(diagram('switch-closed')), opt(diagram('switch-open'))], answer: 1, explain: 'The lifted line makes a gap.' },
      { question: 'Switch ON means the path is…', options: ['Closed (no gap)', 'Open (a gap)'], answer: 0, explain: 'Closed path = current flows.' },
      { question: 'What is the problem?', visual: circuit({ switchState: 'off' }), options: ['Switch is OFF', 'LED is broken', 'No wires'], answer: 0, explain: 'Turn the switch ON.' },
      { question: 'Why switch OFF when not using?', options: ['To save the battery', 'To make it hot', 'To break the LED'], answer: 0, explain: 'It saves energy.' },
      tf('When the switch is OFF, the LED glows.', false, 'No. OFF means no light.'),
    ],
  },

  // =================== Level 2 topics ===================
  'simple-led': {
    id: 'simple-led',
    title: 'Simple LED Quiz',
    questions: [
      { question: 'Which circuit is correct?', options: [opt(circuit({ ...ON, led: 'reversed' })), opt(circuit(ON)), opt(circuit({ ...ON, resistor: false }))], answer: 1, explain: 'B is fully correct.' },
      { question: 'What happens if the LED is turned around?', options: ['It does not glow', 'It glows brighter'], answer: 0, explain: 'Wrong way = no light.' },
      { question: 'The switch is OFF. What happens?', visual: circuit({ switchState: 'off' }), options: ['LED is OFF', 'LED is ON'], answer: 0, explain: 'OFF breaks the path.' },
      { question: 'Which photo is a simple circuit with one LED?', options: [img('circuit-simple-paper'), img('circuit-series-paper')], answer: 0, explain: 'One battery, one LED.' },
      { question: 'How many LEDs are in this circuit?', visual: pic('circuit-simple-paper'), options: ['1', '2', '3'], answer: 0, explain: 'Just one LED.' },
      { question: 'Battery + goes first to the…', options: ['Resistor', 'Switch'], answer: 0, explain: 'Battery + → resistor → LED.' },
      { question: 'What is wrong?', visual: circuit({ ...ON, missingWire: 'top' }), options: ['A wire is missing', 'Switch is ON', 'Nothing'], answer: 0, explain: 'There is a gap at the top.' },
      { question: 'Which circuit is missing the resistor?', options: [opt(circuit(ON)), opt(circuit({ ...ON, resistor: false }))], answer: 1, explain: 'B has no resistor.' },
      tf('The LED glows only when the path is closed.', true, 'Yes! No gaps.'),
      { question: 'What do we need for the LED to glow?', options: ['Battery, wires and LED', 'Only an LED', 'Only wires'], answer: 0, explain: 'All parts together.' },
    ],
  },

  series: {
    id: 'series',
    title: 'Series Quiz',
    questions: [
      { question: 'Which is a SERIES circuit?', options: [img('circuit-parallel-paper'), img('circuit-series-paper')], answer: 1, explain: 'Both LEDs on one path.' },
      { question: 'Which drawing is SERIES?', options: [opt(series()), opt(parallel())], answer: 0, explain: 'One after another.' },
      { question: 'One connection breaks. What happens?', visual: series({ broken: true }), options: ['All LEDs go OFF', 'Only one LED goes OFF'], answer: 0, explain: 'The only path is broken.' },
      tf('A series circuit has only one path.', true, 'Yes!'),
      { question: 'How many paths are there?', visual: series(), options: ['1', '2', '3'], answer: 0, explain: 'Just one path.' },
      { question: 'Find the incorrect series circuit.', options: [opt(series()), opt(series({ led2Reversed: true }))], answer: 1, explain: 'In B, LED 2 is the wrong way.' },
      { question: 'What is wrong?', visual: series({ broken: true }), options: ['The path is broken', 'Too many LEDs', 'Nothing'], answer: 0, explain: 'There is a gap.' },
      { question: 'In series, LEDs are connected…', options: ['One after another', 'On separate paths'], answer: 0, explain: 'In one line.' },
      { question: 'In series, if LED 1 is taken out, LED 2…', options: ['Goes OFF', 'Stays ON'], answer: 0, explain: 'The path is broken.' },
      tf('In series, each LED has its own path.', false, 'No, that is parallel.'),
    ],
  },

  parallel: {
    id: 'parallel',
    title: 'Parallel Quiz',
    questions: [
      { question: 'Which is a PARALLEL circuit?', options: [img('circuit-series-paper'), img('circuit-parallel-paper')], answer: 1, explain: 'Each LED has its own path.' },
      { question: 'How many paths are there?', visual: parallel(), options: ['1', '2', '3'], answer: 1, explain: 'Path 1 and Path 2.' },
      { question: 'Path 1 is cut. Which LED still glows?', visual: parallel({ path1: false }), options: ['LED on Path 2', 'LED on Path 1', 'None'], answer: 0, explain: 'Path 2 is complete.' },
      { question: 'Which circuit has a problem?', options: [opt(parallel()), opt(parallel({ path2: false }))], answer: 1, explain: 'Path 2 has a gap.' },
      { question: 'Which sentence is true?', options: ['Series: one path. Parallel: separate paths.', 'Series: separate paths. Parallel: one path.'], answer: 0, explain: 'Parallel = separate paths.' },
      { question: 'One path breaks. The other LED…', options: ['Stays ON', 'Goes OFF'], answer: 0, explain: 'It has its own path.' },
      { question: 'Which drawing is PARALLEL?', options: [opt(series()), opt(parallel())], answer: 1, explain: 'Two separate paths.' },
      tf('In parallel, each LED has its own path.', true, 'Yes!'),
      { question: 'Path 2 is cut. Which LED still glows?', visual: parallel({ path2: false }), options: ['LED on Path 1', 'LED on Path 2', 'None'], answer: 0, explain: 'Path 1 is complete.' },
      { question: 'Lights in our home are connected in…', options: ['Parallel', 'Series'], answer: 0, explain: 'So one can be OFF while others are ON.' },
    ],
  },

  // =================== Exercises ===================
  'level1-final': {
    id: 'level1-final',
    title: 'Identify the Problem Quiz',
    questions: [
      { question: 'Find the circuit with the battery the WRONG way.', options: [opt(circuit(ON)), opt(circuit({ ...ON, battery: 'reversed' }))], answer: 1, explain: 'In B the battery is upside down.' },
      { question: 'What is the problem?', visual: circuit({ ...ON, led: 'reversed' }), options: ['LED is the wrong way', 'Wire is missing', 'Switch is OFF'], answer: 0, explain: 'The long leg must face +.' },
      { question: 'What is the problem?', visual: circuit({ ...ON, missingWire: 'bottom' }), options: ['A wire is missing', 'LED is the wrong way', 'Battery is the wrong way'], answer: 0, explain: 'The bottom wire has a gap.' },
      { question: 'Which circuit is missing the resistor?', options: [opt(circuit(ON)), opt(circuit({ ...ON, resistor: false }))], answer: 1, explain: 'B has no resistor.' },
      { question: 'What is the problem?', visual: circuit({ switchState: 'off' }), options: ['Switch is OFF', 'LED is the wrong way', 'No battery'], answer: 0, explain: 'Turn the switch ON.' },
      { question: 'Which circuit is fully correct?', options: [opt(circuit({ ...ON, missingWire: 'top' })), opt(circuit(ON)), opt(circuit({ ...ON, led: 'reversed' }))], answer: 1, explain: 'B has everything right.' },
      { question: 'What is the problem?', visual: circuit({ ...ON, missingWire: 'top' }), options: ['A wire is missing', 'LED is the wrong way', 'Switch is OFF'], answer: 0, explain: 'The top wire has a gap.' },
      { question: 'What is the problem?', visual: circuit({ ...ON, battery: 'reversed' }), options: ['Battery is the wrong way', 'A wire is missing', 'Switch is OFF'], answer: 0, explain: 'The battery is upside down.' },
      { question: 'What is the problem?', visual: circuit({ ...ON, resistor: false }), options: ['No resistor', 'LED is the wrong way', 'Switch is OFF'], answer: 0, explain: 'Add a resistor.' },
      { question: 'What is the problem?', visual: circuit({ ...ON, missingWire: 'right' }), options: ['A wire is missing', 'No resistor', 'Battery is the wrong way'], answer: 0, explain: 'The right wire has a gap.' },
      { question: 'Find the circuit with the LED the WRONG way.', options: [opt(circuit(ON)), opt(circuit({ ...ON, led: 'reversed' })), opt(circuit({ ...ON, ledColor: 'green' }))], answer: 1, explain: 'In B the LED is turned around.' },
      { question: 'Find the circuit with the switch OFF.', options: [opt(circuit(ON)), opt(circuit({ switchState: 'off' }))], answer: 1, explain: 'B has a gap at the switch.' },
      { question: 'Find the circuit with a missing wire.', options: [opt(circuit({ ...ON, missingWire: 'right' })), opt(circuit(ON))], answer: 0, explain: 'A has a gap.' },
      { question: 'Look at the diagram. Why won’t the LED glow?', visual: diagram('simple-off'), options: ['Switch is OFF', 'No battery', 'No LED'], answer: 0, explain: 'The switch line is lifted.' },
      { question: 'Which circuit will glow?', options: [opt(circuit({ ...ON, battery: 'reversed' })), opt(circuit({ ...ON, missingWire: 'bottom' })), opt(circuit(ON))], answer: 2, explain: 'Only C is complete and correct.' },
    ],
  },

  'level2-circuit': {
    id: 'level2-circuit',
    title: 'Circuit Quiz',
    questions: [
      { question: 'Which photo is a SIMPLE circuit with one LED?', options: [img('circuit-simple-paper'), img('circuit-parallel-paper')], answer: 0, explain: 'One battery, one LED.' },
      { question: 'Which photo is PARALLEL?', options: [img('circuit-series-paper'), img('circuit-parallel-paper')], answer: 1, explain: 'Two separate paths.' },
      { question: 'Which drawing is SERIES?', options: [opt(parallel()), opt(series())], answer: 1, explain: 'One single path.' },
      { question: 'Which circuit has a problem?', options: [opt(parallel()), opt(parallel({ path2: false }))], answer: 1, explain: 'Path 2 has a gap.' },
      { question: 'SERIES circuit: one wire breaks. The LEDs…', options: ['All go OFF', 'Stay ON'], answer: 0, explain: 'There is only one path.' },
      { question: 'PARALLEL circuit: one path breaks. The other LED…', options: ['Stays ON', 'Goes OFF'], answer: 0, explain: 'It has its own path.' },
      { question: 'Which photo is SERIES?', options: [img('circuit-parallel-paper'), img('circuit-series-paper')], answer: 1, explain: 'LEDs in one line.' },
      { question: 'Which drawing is PARALLEL?', options: [opt(series()), opt(parallel())], answer: 1, explain: 'Separate paths.' },
      { question: 'What is wrong in this series circuit?', visual: series({ led2Reversed: true }), options: ['LED 2 is the wrong way', 'Path 2 is cut', 'Nothing'], answer: 0, explain: 'Turn LED 2 around.' },
      { question: 'How many paths?', visual: series(), options: ['1', '2'], answer: 0, explain: 'Series has one path.' },
      { question: 'How many paths?', visual: parallel(), options: ['1', '2'], answer: 1, explain: 'Parallel has two here.' },
      { question: 'Path 1 is cut. Which LED glows?', visual: parallel({ path1: false }), options: ['LED on Path 2', 'LED on Path 1', 'None'], answer: 0, explain: 'Path 2 is still complete.' },
      { question: 'Which is a simple circuit?', options: [opt(circuit(ON)), opt(series()), opt(parallel())], answer: 0, explain: 'One battery, one LED.' },
      tf('In parallel, if one LED breaks, the others stay ON.', true, 'Yes! Separate paths.'),
      tf('In series, the LEDs are on separate paths.', false, 'No. Series has one path.'),
    ],
  },
};

export function getQuiz(id) {
  return quizzes[id] || null;
}
