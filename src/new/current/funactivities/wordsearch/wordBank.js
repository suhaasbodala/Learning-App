// =====================================================================
// WORD BANK – themes and words for Word Search.
// Every New Game picks a different theme and a random set of its words,
// so the child sees new words each time.
// Words: CAPITAL letters, no spaces, at most 9 letters (fits the Level 1 grid).
// To add a theme, copy one line and change the name, emoji and words.
// =====================================================================

export const themes = [
  { name: 'Animals', emoji: '🐘', words: ['CAT', 'DOG', 'LION', 'TIGER', 'ZEBRA', 'HORSE', 'MONKEY', 'RABBIT', 'BEAR', 'GOAT', 'SHEEP', 'CAMEL', 'DEER', 'FOX', 'WOLF', 'PANDA', 'KOALA', 'MOUSE'] },
  { name: 'Fruits', emoji: '🍎', words: ['APPLE', 'MANGO', 'GRAPE', 'BANANA', 'ORANGE', 'PEAR', 'LEMON', 'CHERRY', 'GUAVA', 'KIWI', 'MELON', 'PAPAYA', 'PLUM', 'PEACH'] },
  { name: 'Colours', emoji: '🎨', words: ['RED', 'BLUE', 'GREEN', 'YELLOW', 'PINK', 'BLACK', 'WHITE', 'BROWN', 'PURPLE', 'GREY', 'GOLD', 'SILVER'] },
  { name: 'Vegetables', emoji: '🥕', words: ['CARROT', 'POTATO', 'TOMATO', 'ONION', 'PEAS', 'BEANS', 'CORN', 'CABBAGE', 'PUMPKIN', 'RADISH', 'SPINACH', 'GARLIC'] },
  { name: 'Birds', emoji: '🦜', words: ['CROW', 'PARROT', 'EAGLE', 'OWL', 'DUCK', 'HEN', 'PEACOCK', 'SPARROW', 'PIGEON', 'SWAN', 'ROBIN', 'MYNA'] },
  { name: 'My Body', emoji: '🖐️', words: ['HAND', 'FOOT', 'NOSE', 'EYES', 'EARS', 'MOUTH', 'TEETH', 'HAIR', 'KNEE', 'ARM', 'LEG', 'NECK', 'FINGER', 'TOE'] },
  { name: 'Vehicles', emoji: '🚗', words: ['CAR', 'BUS', 'TRAIN', 'PLANE', 'SHIP', 'BOAT', 'BIKE', 'TRUCK', 'JEEP', 'TAXI', 'ROCKET', 'SCOOTER', 'VAN'] },
  { name: 'School', emoji: '🎒', words: ['BOOK', 'PEN', 'PENCIL', 'ERASER', 'BAG', 'DESK', 'CHAIR', 'RULER', 'CHALK', 'TEACHER', 'CLASS', 'PAPER'] },
  { name: 'Weather', emoji: '🌦️', words: ['SUN', 'RAIN', 'CLOUD', 'WIND', 'SNOW', 'STORM', 'FOG', 'HOT', 'COLD', 'RAINBOW', 'THUNDER'] },
  { name: 'Shapes', emoji: '🔷', words: ['CIRCLE', 'SQUARE', 'STAR', 'HEART', 'OVAL', 'CUBE', 'CONE', 'TRIANGLE', 'DIAMOND'] },
  { name: 'Robotics', emoji: '🤖', words: ['BATTERY', 'LED', 'WIRE', 'SWITCH', 'RESISTOR', 'CIRCUIT', 'ROBOT', 'POWER', 'TAPE', 'LIGHT'] },
  { name: 'Festivals', emoji: '🪔', words: ['DIWALI', 'HOLI', 'EID', 'PONGAL', 'ONAM', 'LAMP', 'RANGOLI', 'SWEETS', 'KITE', 'GIFTS'] },
  { name: 'Sports', emoji: '⚽', words: ['CRICKET', 'FOOTBALL', 'TENNIS', 'HOCKEY', 'CHESS', 'KABADDI', 'SWIM', 'RUN', 'BAT', 'BALL', 'GOAL'] },
  { name: 'Home', emoji: '🏠', words: ['DOOR', 'WINDOW', 'ROOF', 'BED', 'TABLE', 'SOFA', 'LAMP', 'CLOCK', 'FAN', 'KITCHEN', 'GARDEN'] },
];

// =====================================================================
// LEVEL 2 – "Translate to English"
// clue: the Telugu word shown to the child.
// answers: the English word(s); when there are two, one is picked at random.
// reveal: how many letters to show at the start – 'first' or 'firstLast'.
// =====================================================================
export const translateWords = [
  { clue: 'Chinnadi', answers: ['SMALL'] },
  { clue: 'Peddadi', answers: ['BIG'] },
  { clue: 'Ekkada', answers: ['WHERE'] },
  { clue: 'Emiti', answers: ['WHAT'] },
  { clue: 'Ela', answers: ['HOW'] },
  { clue: 'Enduku', answers: ['WHY'] },
  { clue: 'Eppudu', answers: ['WHEN'] },
  { clue: 'Paapa', answers: ['GIRL'] },
  { clue: 'Baabu', answers: ['BOY'] },
  { clue: 'Naanna', answers: ['DADDY', 'FATHER'], reveal: 'first' },
  { clue: 'Amma', answers: ['MUMMY', 'MOTHER'], reveal: 'firstLast' },
  { clue: 'Tammu', answers: ['BROTHER'] },
  { clue: 'Chelli', answers: ['SISTER'] },
  { clue: 'Thata', answers: ['GRANDFATHER'] },
  { clue: 'Ammamma', answers: ['GRANDMOTHER'] },
  { clue: 'Padukovadam', answers: ['SLEEPING'] },
  { clue: 'Tinadam', answers: ['EATING'] },
  { clue: 'Paadadam', answers: ['SINGING'] },
];

// Level 3: picture words – the child sees a picture and finds its English name.
// Everyday words. To add a word, add a line: { pic: '🍎', answers: ['APPLE'] }
export const pictureWords = [
  { pic: '🍎', answers: ['APPLE'] },
  { pic: '⚽', answers: ['BALL'] },
  { pic: '🪴', answers: ['PLANT'] },
  { pic: '🌳', answers: ['TREE'] },
  { pic: '🐶', answers: ['DOG'] },
  { pic: '🚗', answers: ['CAR'] },
  { pic: '🐱', answers: ['CAT'] },
  { pic: '☀️', answers: ['SUN'] },
  { pic: '🌙', answers: ['MOON'] },
  { pic: '⭐', answers: ['STAR'] },
  { pic: '🐟', answers: ['FISH'] },
  { pic: '🐦', answers: ['BIRD'] },
  { pic: '🎂', answers: ['CAKE'] },
  { pic: '🚌', answers: ['BUS'] },
  { pic: '📖', answers: ['BOOK'] },
  { pic: '🖊️', answers: ['PEN'] },
  { pic: '🧢', answers: ['CAP'] },
  { pic: '👟', answers: ['SHOE'] },
  { pic: '🥛', answers: ['MILK'] },
  { pic: '🥚', answers: ['EGG'] },
  { pic: '🦆', answers: ['DUCK'] },
  { pic: '🐄', answers: ['COW'] },
  { pic: '🦁', answers: ['LION'] },
  { pic: '🐝', answers: ['BEE'] },
  { pic: '🪁', answers: ['KITE'] },
  { pic: '🔔', answers: ['BELL'] },
  { pic: '🏠', answers: ['HOUSE'] },
  { pic: '⏰', answers: ['CLOCK'] },
  { pic: '🍌', answers: ['BANANA'] },
  { pic: '🥭', answers: ['MANGO'] },
  { pic: '🌸', answers: ['FLOWER'] },
  { pic: '🚆', answers: ['TRAIN'] },
  { pic: '⛵', answers: ['BOAT'] },
  { pic: '🪑', answers: ['CHAIR'] },
  { pic: '🛏️', answers: ['BED'] },
  { pic: '🔑', answers: ['KEY'] },
  { pic: '🥁', answers: ['DRUM'] },
  { pic: '🐸', answers: ['FROG'] },
  { pic: '🐴', answers: ['HORSE'] },
  { pic: '🐘', answers: ['ELEPHANT'] },
  { pic: '🍇', answers: ['GRAPES'] },
  { pic: '🥕', answers: ['CARROT'] },
  { pic: '☂️', answers: ['UMBRELLA'] },
  { pic: '🐒', answers: ['MONKEY'] },
  { pic: '🍊', answers: ['ORANGE'] },
  { pic: '✈️', answers: ['PLANE'] },
  { pic: '🧸', answers: ['TEDDY'] },
];
