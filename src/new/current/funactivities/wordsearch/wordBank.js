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
