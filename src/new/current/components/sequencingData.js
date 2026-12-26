/* =========================================================
   SEQUENCING – the stories  (Speech Therapy)

   Every story has ONE picture file in src/assets/sequencing.
   That file has all the steps in order, in equal boxes:
   left to right, then the next row.

   id      – the picture file name without .jpg
   columns – how many boxes in one row of the picture
   ratio   – width / height of one box
   steps   – the sentence of every step, in the right order
             (shown only after the story is arranged)
   same    – steps whose pictures look almost the same, so
             either one is accepted (step numbers from 1)
========================================================= */

const SEQUENCING_STORIES = [
  {
    id: "boy-ball",
    title: { en: "The boy and the ball", te: "Boy and red ball" },
    columns: 3,
    ratio: 560 / 450,
    same: [[1, 6]],
    steps: [
      { en: "A boy has a ball.", te: "Boy daggara oka ball undi." },
      { en: "He throws the ball.", te: "Boy ball ni visiresadu." },
      { en: "The ball goes far.", te: "Ball chala dooram vellindi." },
      { en: "The boy runs to get the ball.", te: "Boy ball kosam parigettadu." },
      { en: "He picks up the ball.", te: "Boy ball ni teesukunnadu." },
      { en: "He is happy.", te: "Boy happy ga unnadu." },
    ],
  },
  {
    id: "girl-ball",
    title: { en: "The girl and the ball", te: "Girl and colour ball" },
    columns: 3,
    ratio: 560 / 500,
    same: [[3, 4]],
    steps: [
      { en: "A little girl saw a ball.", te: "Oka chinna girl ball ni chusindi." },
      { en: "She picked up the ball.", te: "Girl ball ni teesukundi." },
      { en: "She threw the ball up.", te: "Girl ball ni paiki visirindi." },
      { en: "The ball went high.", te: "Ball chala paiki vellindi." },
      { en: "The ball came down.", te: "Ball kindaki vachindi." },
      { en: "She caught the ball.", te: "Girl ball ni pattukundi." },
    ],
  },
  {
    id: "cooking",
    title: { en: "Mommy made curry", te: "Mommy curry chesindi" },
    columns: 3,
    ratio: 560 / 500,
    steps: [
      { en: "Daddy got vegetables.", te: "Daddy vegetables teesukochadu." },
      { en: "Daddy gave vegetables to Mommy.", te: "Daddy vegetables ni Mommy ki icchadu." },
      { en: "Mommy cleaned the vegetables.", te: "Mommy vegetables ni kadigindi." },
      { en: "Mommy cut the vegetables.", te: "Mommy vegetables ni cut chesindi." },
      { en: "Mommy made curry.", te: "Mommy curry chesindi." },
      { en: "All are eating on the dining table.", te: "Andaru dining table daggara tintunnaru." },
    ],
  },
  {
    id: "school-day",
    title: { en: "A day at school", te: "School lo oka roju" },
    columns: 4,
    ratio: 480 / 540,
    same: [[2, 7], [3, 6]],
    steps: [
      { en: "Child gets ready for school.", te: "Boy school ki ready avutunnadu." },
      { en: "Child takes the school bus.", te: "Boy school bus ekkutunnadu." },
      { en: "Child listens to the teacher in the class.", te: "Boy class lo teacher cheppedi vintunnadu." },
      { en: "Child eats lunch with friends.", te: "Boy friends tho lunch tintunnadu." },
      { en: "Child plays in the playground.", te: "Boy playground lo aadutunnadu." },
      { en: "Child goes back to the class.", te: "Boy malli class ki velladu." },
      { en: "Child gets into the bus again.", te: "Boy malli bus ekkutunnadu." },
      { en: "Child comes home.", te: "Boy intiki vachadu." },
    ],
  },
  {
    id: "picnic",
    title: { en: "A picnic with Grandpa", te: "Thatha tho picnic" },
    columns: 3,
    ratio: 560 / 356,
    steps: [
      { en: "They pack food in the basket.", te: "Basket lo food pettaru." },
      { en: "They walk to the park.", te: "Park ki nadustunnaru." },
      { en: "They keep the food on the mat.", te: "Mat meeda food pettaru." },
      { en: "They eat the food.", te: "Food tintunnaru." },
      { en: "They play with a kite.", te: "Kite tho aadutunnaru." },
      { en: "They throw the waste and go home.", te: "Waste ni dustbin lo vesi intiki velthunnaru." },
    ],
  },
  {
    id: "football-day",
    title: { en: "Going to play football", te: "Football aadataniki velthunna" },
    columns: 3,
    ratio: 520 / 500,
    steps: [
      { en: "The boy wears his socks.", te: "Boy socks veskuntunnadu." },
      { en: "He wears his t-shirt.", te: "Boy t-shirt veskuntunnadu." },
      { en: "He takes his ball.", te: "Boy ball teesukunnadu." },
      { en: "He walks to the ground.", te: "Boy ground ki nadustunnadu." },
      { en: "He meets his friends.", te: "Boy friends ni kalisadu." },
      { en: "They play football.", te: "Andaru football aadutunnaru." },
    ],
  },
  {
    id: "birthday-cake",
    title: { en: "The birthday cake", te: "Birthday cake" },
    columns: 3,
    ratio: 560 / 430,
    same: [[3, 4]],
    steps: [
      { en: "Mommy and the boy bring the cake.", te: "Mommy, boy cake teesukochharu." },
      { en: "He puts cream on the cake.", te: "Boy cake meeda cream pettadu." },
      { en: "He puts sprinkles on the cake.", te: "Boy cake meeda sprinkles vesadu." },
      { en: "Mommy makes cream flowers.", te: "Mommy cream flowers pedutundi." },
      { en: "He puts the candles.", te: "Boy candles pettadu." },
      { en: "All say happy birthday.", te: "Andaru happy birthday chepparu." },
    ],
  },
  {
    id: "puppy",
    title: { en: "The boy and the puppy", te: "Boy and puppy" },
    columns: 4,
    ratio: 500 / 510,
    steps: [
      { en: "The boy walks in the rain.", te: "Boy rain lo nadustunnadu." },
      { en: "He sees a wet puppy.", te: "Boy oka wet puppy ni chusadu." },
      { en: "He dries the puppy at home.", te: "Intlo puppy ni towel tho tudichadu." },
      { en: "They play in the sun.", te: "Boy, puppy bayata aadutunnaru." },
    ],
  },
  {
    id: "bird-friend",
    title: { en: "The boy and the bird", te: "Boy and bird" },
    columns: 3,
    ratio: 520 / 505,
    steps: [
      { en: "The boy gives food to a bird.", te: "Boy bird ki food pettadu." },
      { en: "He takes the bird home.", te: "Boy bird ni intiki teesukelladu." },
      { en: "He puts the bird in a cage.", te: "Boy bird ni cage lo pettadu." },
      { en: "He sees birds flying outside.", te: "Boy bayata egire birds ni chusadu." },
      { en: "He sets the bird free.", te: "Boy bird ni free ga vadilesadu." },
    ],
  },
  {
    id: "kite-tree",
    title: { en: "The kite in the tree", te: "Tree lo kite" },
    columns: 4,
    ratio: 560 / 500,
    steps: [
      { en: "The boys fly kites.", te: "Boys kites egarestunnaru." },
      { en: "The boy climbs the tree for his kite.", te: "Boy kite kosam tree ekkadu." },
      { en: "He falls down and cries.", te: "Boy kinda padi edustunnadu." },
      { en: "He rests in the hospital.", te: "Boy hospital lo rest teesukuntunnadu." },
    ],
  },
  {
    id: "beach-day",
    title: { en: "A day at the beach", te: "Beach lo oka roju" },
    columns: 3,
    ratio: 500 / 500,
    same: [[3, 4]],
    steps: [
      { en: "Daddy puts the bags in the car.", te: "Daddy car lo bags pettadu." },
      { en: "They walk on the beach.", te: "Beach lo nadustunnaru." },
      { en: "They go into the water.", te: "Neellaloki velthunnaru." },
      { en: "They play in the water.", te: "Neellalo aadutunnaru." },
      { en: "They eat on the beach.", te: "Beach lo food tintunnaru." },
      { en: "They go home in the car.", te: "Car lo intiki velthunnaru." },
    ],
  },
  {
    id: "farmer",
    title: { en: "The farmer's vegetables", te: "Farmer vegetables" },
    columns: 3,
    ratio: 600 / 400,
    steps: [
      { en: "The farmer digs the soil.", te: "Farmer matti tavvutunnadu." },
      { en: "He puts the seeds.", te: "Farmer seeds vestunnadu." },
      { en: "He waters the plants.", te: "Farmer plants ki water postunnadu." },
      { en: "The vegetables grow.", te: "Vegetables perigayi." },
      { en: "He picks the vegetables.", te: "Farmer vegetables teestunnadu." },
      { en: "He sells them in the market.", te: "Farmer market lo ammutunnadu." },
    ],
  },
  {
    id: "apple-tree",
    title: { en: "The apple tree", te: "Apple tree" },
    columns: 4,
    ratio: 480 / 640,
    steps: [
      { en: "The boy puts a seed in the soil.", te: "Boy matti lo seed vesadu." },
      { en: "He waters the small plant.", te: "Boy chinna plant ki water postunnadu." },
      { en: "The tree has apples.", te: "Tree ki apples vachayi." },
      { en: "He picks the apples.", te: "Boy apples teestunnadu." },
    ],
  },
  {
    id: "christmas-tree",
    title: { en: "The Christmas tree", te: "Christmas tree" },
    columns: 4,
    ratio: 500 / 500,
    steps: [
      { en: "The girl looks at the plain tree.", te: "Girl plain tree ni chustundi." },
      { en: "She brings the decorations.", te: "Girl decorations teesukochindi." },
      { en: "She hangs the balls on the tree.", te: "Girl tree ki balls kadutundi." },
      { en: "The tree is ready.", te: "Tree ready ayyindi." },
    ],
  },
  {
    id: "pancakes",
    title: { en: "Making pancakes", te: "Pancakes cheddam" },
    columns: 3,
    ratio: 400 / 600,
    steps: [
      { en: "The girl mixes the batter.", te: "Girl pindi ni mix chestundi." },
      { en: "The boy pours oil in the pan.", te: "Boy pan lo oil vestunnadu." },
      { en: "The girl pours the batter.", te: "Girl pan lo pindi vestundi." },
      { en: "The boy flips the pancake.", te: "Boy pancake ni tippadu." },
      { en: "The pancake is on the plate.", te: "Pancake plate loki vachindi." },
      { en: "They eat the pancake.", te: "Iddaru pancake tintunnaru." },
    ],
  },
  {
    id: "cookies",
    title: { en: "Making cookies", te: "Cookies cheddam" },
    columns: 4,
    ratio: 480 / 640,
    steps: [
      { en: "Mommy mixes the flour.", te: "Mommy pindi ni mix chestundi." },
      { en: "She puts the cookies on the tray.", te: "Mommy tray lo cookies pedutundi." },
      { en: "She takes the tray from the oven.", te: "Mommy oven nunchi tray teestundi." },
      { en: "The cookies are ready to eat.", te: "Cookies tinadaniki ready." },
    ],
  },
  {
    id: "pizza",
    title: { en: "Daddy makes pizza", te: "Daddy pizza chesadu" },
    columns: 4,
    ratio: 480 / 640,
    steps: [
      { en: "Daddy makes the dough.", te: "Daddy pizza pindi kaluputunnadu." },
      { en: "The boy puts the sauce.", te: "Boy sauce vestunnadu." },
      { en: "They put cheese and toppings.", te: "Cheese, toppings vestunnaru." },
      { en: "The hot pizza is ready.", te: "Hot pizza ready ayyindi." },
    ],
  },
  {
    id: "ready-school",
    title: { en: "Getting ready for school", te: "School ki ready avudam" },
    columns: 4,
    ratio: 480 / 750,
    same: [[2, 3]],
    steps: [
      { en: "The boy wakes up in the morning.", te: "Boy morning nidra lechadu." },
      { en: "He brushes his teeth.", te: "Boy pallu brush chesukuntunnadu." },
      { en: "He takes a bath.", te: "Boy snanam chestunnadu." },
      { en: "He gets dressed.", te: "Boy dress veskuntunnadu." },
      { en: "He eats his breakfast.", te: "Boy breakfast tintunnadu." },
      { en: "He takes his bag.", te: "Boy bag teesukunnadu." },
      { en: "He says bye to his family.", te: "Boy family ki bye cheptunnadu." },
      { en: "He reaches school.", te: "Boy school ki vellipoyadu." },
    ],
  },
  {
    id: "ready-bed",
    title: { en: "Getting ready for bed", te: "Nidraki ready avudam" },
    columns: 4,
    ratio: 480 / 750,
    same: [[1, 2], [6, 7]],
    steps: [
      { en: "The girl finishes her homework.", te: "Girl homework chesindi." },
      { en: "She puts her toys away.", te: "Girl toys ni basket lo pettindi." },
      { en: "She takes a bath.", te: "Girl snanam chestundi." },
      { en: "She wears her night dress.", te: "Girl night dress veskuntundi." },
      { en: "She has her dinner.", te: "Girl dinner tintundi." },
      { en: "She reads her story book.", te: "Girl story book chaduvutundi." },
      { en: "She brushes her teeth.", te: "Girl pallu brush chesukuntundi." },
      { en: "She sleeps.", te: "Girl nidrapoyindi." },
    ],
  },
];

export default SEQUENCING_STORIES;