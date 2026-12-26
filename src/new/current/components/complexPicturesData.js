/* =========================================================
   COMPLEX PICTURES – questions for every scene

   The same as pictureDescriptionData.js:
     options       – the FIRST one is correct (the app mixes them)
     no options    – shows an "Answer chupinchu" button
     cardQuestions – the questions printed in the book
     questions     – our own questions
========================================================= */

const COMPLEX_PICTURES = [
  {
    file: "scene-park.jpg",
    title: "In the Park",
    cardQuestions: [
      { q: "Park lo evaru unnaru?", answer: "Children, parents and thatha unnaru.", options: ["Children, parents, thatha", "Doctors and nurses", "Farmers"] },
      { q: "Children emi chestunnaru?", answer: "Children aadutunnaru, pigeons ki food pedutunnaru.", options: ["Aadutunnaru", "Homework chestunnaru", "Nidra potunnaru"] },
      { q: "Balloon seller emi ammutunnadu?", answer: "Balloons ammutunnadu.", options: ["Balloons", "Vegetables", "Books"] },
      { q: "Thatha emi chestunnadu?", answer: "Bench meeda kurchuni newspaper chaduvutunnadu.", options: ["Newspaper chaduvutunnadu", "Ice cream tintunnadu", "Run chestunnadu"] },
      { q: "Park lo aadukodaniki emi undi?", answer: "Slide undi.", options: ["Slide", "Television", "Computer"] },
      { q: "Park clean ga undataniki emi cheyyali?", answer: "Waste ni dustbin lo veyyali.", options: ["Waste ni dustbin lo veyyali", "Waste ni grass meeda veyyali", "Flowers ni tempali"] },
    ],
    questions: [
      { q: "Iddaru boys birds ki emi chestunnaru?", answer: "Pigeons ki food pedutunnaru.", options: ["Food pedutunnaru", "Snanam cheyistunnaru", "Bag lo pedutunnaru"] },
      { q: "Family ekkada kurchuni picnic chestunnaru?", answer: "Grass meeda mat vesukuni kurchunnaru.", options: ["Grass meeda", "Car lo", "Slide meeda"] },
      { q: "Slide e colour lo undi?", answer: "Slide yellow colour lo undi.", options: ["Yellow", "Black", "White"] },
      { q: "Blue shirt boy cart daggara emi konukkuntunnadu?", answer: "Ice cream konukkuntunnadu.", options: ["Ice cream", "Shoes", "Fish"] },
      { q: "Dustbin e colour lo undi?", answer: "Dustbin green colour lo undi.", options: ["Green", "Red", "Pink"] },
      { q: "Neeku park lo emi cheyyadam ishtam?", answer: "Naaku slide meeda aadukovadam ishtam." },
    ],
  },
  {
    file: "scene-birthday.jpg",
    title: "The Birthday Party",
    cardQuestions: [
      { q: "Party ekkada jarugutundi?", answer: "Decoration chesina hall lo jarugutundi.", options: ["Hall lo", "Bus lo", "Beach lo"] },
      { q: "Birthday evaridi?", answer: "Aarav birthday.", options: ["Aarav", "Clown", "Teacher"] },
      { q: "Birthday boy emi chestunnadu?", answer: "Cake cut chestunnadu.", options: ["Cake cut chestunnadu", "Book chaduvutunnadu", "Nidra potunnadu"] },
      { q: "Party lo e games unnayi?", answer: "Ring game and jumping castle unnayi.", options: ["Ring game, jumping castle", "Cricket, football", "Chess, carroms"] },
      { q: "Cake chuttu children emi chestunnaru?", answer: "Claps kodutunnaru.", options: ["Claps kodutunnaru", "Edustunnaru", "Brush chestunnaru"] },
      { q: "Tinadaniki emi unnayi?", answer: "Pizza, cupcakes and juice unnayi.", options: ["Pizza, cupcakes, juice", "Only rice", "Only apples"] },
      { q: "Gifts ekkada unnayi?", answer: "Pink cloth unna table meeda unnayi.", options: ["Table meeda", "Tree meeda", "Car lo"] },
      { q: "Andaru ela unnaru?", answer: "Happy ga unnaru.", options: ["Happy ga", "Sad ga", "Angry ga"] },
    ],
    questions: [
      { q: "Aarav ki enni years?", answer: "Seven years. Wall meeda 7 balloon undi.", options: ["7", "3", "10"] },
      { q: "Colour colour hair unnadi evaru?", answer: "Clown.", options: ["Clown", "Mummy", "Doctor"] },
      { q: "Children thala meeda emi pettukunnaru?", answer: "Birthday caps pettukunnaru.", options: ["Birthday caps", "Helmets", "Umbrellas"] },
      { q: "Aarav pakkana evaru unnaru?", answer: "Mummy and Daddy unnaru.", options: ["Mummy and Daddy", "Police and doctor", "Farmer"] },
      { q: "Friend birthday ki manam emi cheppali?", answer: "Happy birthday ani cheppali.", options: ["Happy birthday", "Good night", "Sorry"] },
      { q: "Nee birthday ki emi chestavu?", answer: "Cake cut chesi friends tho aadukuntanu." },
    ],
  },
  {
    file: "scene-market.jpg",
    title: "In the Market",
    cardQuestions: [
      { q: "Market lo e shops unnayi?", answer: "Fruit, vegetable, fish, flower and grocery shops unnayi.", options: ["Fruit, vegetable, fish, flower, grocery", "Only toy shop", "Only medical shop"] },
      { q: "Yellow dress girl emi teesukuntundi?", answer: "Fruits teesukuntundi.", options: ["Fruits", "Fish", "Flowers"] },
      { q: "Fish shop lo uncle emi konukkuntunnadu?", answer: "Fish konukkuntunnadu.", options: ["Fish", "Bananas", "Toys"] },
      { q: "Flower shop lo aunty emi konukkuntundi?", answer: "Flowers konukkuntundi.", options: ["Flowers", "Carrots", "Rice"] },
      { q: "Thatha cycle meeda emi teesukeltunnadu?", answer: "Basket lo green leaves teesukeltunnadu.", options: ["Green leaves", "Balloons", "Gifts"] },
      { q: "Neeku e shop ki vellalani undi? Enduku?", answer: "Fruit shop ki vellali, enduku ante naaku fruits ishtam." },
    ],
    questions: [
      { q: "Market lo enni shops unnayi?", answer: "Five shops unnayi.", options: ["5", "2", "8"] },
      { q: "Fruit shop lo paina emi hang chesaru?", answer: "Bananas hang chesaru.", options: ["Bananas", "Shirts", "Fish"] },
      { q: "Road meeda nadustunna boy chethilo emi undi?", answer: "Red balloon undi.", options: ["Red balloon", "Umbrella", "Bat"] },
      { q: "Tomatoes, carrots e shop lo untayi?", answer: "Vegetable shop lo untayi.", options: ["Vegetable shop", "Fish shop", "Flower shop"] },
      { q: "Vastuvulu konadaniki emi ivvali?", answer: "Money ivvali.", options: ["Money", "Leaves", "Stones"] },
    ],
  },
  {
    file: "scene-hospital.jpg",
    title: "At the Hospital",
    questions: [
      { q: "Vaallu ekkada unnaru?", answer: "Hospital daggara unnaru.", options: ["Hospital daggara", "School lo", "Park lo"] },
      { q: "White colour vehicle emiti?", answer: "Ambulance.", options: ["Ambulance", "School bus", "Auto"] },
      { q: "Doctor emi chestunnadu?", answer: "Stethoscope tho patient ni check chestunnadu.", options: ["Patient ni check chestunnadu", "Cricket aadutunnadu", "Vanta chestunnadu"] },
      { q: "Stretcher meeda evaru unnaru?", answer: "Oka patient padukuni undi.", options: ["Patient", "Nurse", "Driver"] },
      { q: "Nurse chethilo emi undi?", answer: "Medicine bottle undi.", options: ["Medicine bottle", "Ball", "Book"] },
      { q: "Medical store lo emi konukkuntaru?", answer: "Medicines konukkuntaru.", options: ["Medicines", "Toys", "Flowers"] },
      { q: "Doctor mukham ki emi pettukunnadu?", answer: "Mask pettukunnadu.", options: ["Mask", "Cap", "Scarf"] },
      { q: "Ambulance number entha?", answer: "One zero eight – 108.", options: ["108", "500", "20"] },
      { q: "Manam hospital ki eppudu veltam?", answer: "Fever vachinappudu leka debba tagilinappudu veltam." },
    ],
  },
  {
    file: "scene-pond.jpg",
    title: "Near the Pond",
    questions: [
      { q: "Blue shirt boy emi tokkutunnadu?", answer: "Cycle tokkutunnadu.", options: ["Cycle", "Car", "Bus"] },
      { q: "Car e colour lo undi?", answer: "Car red colour lo undi.", options: ["Red", "Yellow", "Green"] },
      { q: "Pond lo emi unnayi?", answer: "Duck and ball unnayi.", options: ["Duck and ball", "Dog and cat", "Car and bus"] },
      { q: "Dog ekkada kurchundi?", answer: "Road pakkana kurchundi.", options: ["Road pakkana", "Pond lo", "Tree meeda"] },
      { q: "Pink shirt girl ekkada undi?", answer: "Slide meeda undi.", options: ["Slide meeda", "Car lo", "Bench kinda"] },
      { q: "Tree venakala evaru unnaru?", answer: "Oka boy dakkunnadu.", options: ["Oka boy", "Oka dog", "Oka duck"] },
      { q: "Tree branch meeda enni birds unnayi?", answer: "Three birds unnayi.", options: ["3", "6", "1"] },
      { q: "Sky lo emi egurutundi?", answer: "Kite egurutundi.", options: ["Kite", "Aeroplane", "Balloon"] },
      { q: "Tree kinda uncle emi chestunnadu?", answer: "Book chaduvutunnadu.", options: ["Book chaduvutunnadu", "Food tintunnadu", "Dance chestunnadu"] },
    ],
  },
];

export default COMPLEX_PICTURES;