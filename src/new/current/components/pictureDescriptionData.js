/* =========================================================
   PICTURE DESCRIPTION – DETAILS FOR EACH PICTURE

   The pictures themselves are in:
     src/assets/picture-description/

   Their file names can be anything (e.g. "IMG_20241203_1045.jpg").
   Add an entry here using the exact file name to give the
   picture a title. Pictures without an entry are shown as
   "Picture 1", "Picture 2" ...

   Each picture also has its questions (in Tenglish) with the
   expected answer. "options" are the choices to tap: the FIRST
   option is the correct one (the app mixes the order).
   A question without options shows an "Answer chupinchu" button.

   "cardQuestions" (optional) are the questions printed on the back
   of the picture card. When a picture has them, the app shows two
   buttons: "Card Questions" (shown first) and "Mana Questions".
   To add a question, copy a line and change it:

   "01-playing-cricket.jpg": {
     title: "Playing Cricket",
     questions: [
       { q: "Children e game aadutunnaru?", answer: "Cricket aadutunnaru.",
         options: ["Cricket", "Football", "Kabaddi"] },
     ],
   },
========================================================= */

const PICTURE_DETAILS = {
  "01-playing-cricket.jpg": {
    title: "Playing Cricket",
    cardTitle: "Kids playing gully cricket",
    // questions printed on the picture card (shown first)
    cardQuestions: [
      { q: "Entha mandi children cricket aadutunnaru?", answer: "Five children aadutunnaru.", options: ["5", "3", "7"] },
      { q: "Cricket aadataniki emi kavali?", answer: "Bat, ball and stumps kavali.", options: ["Bat, ball, stumps", "Kite and thread", "Pen and book"] },
      { q: "Vaallu ekkada aadutunnaru?", answer: "Gully lo, houses madhyalo aadutunnaru.", options: ["Gully lo", "Swimming pool lo", "Class lo"] },
      { q: "Real stumps lekapothe emi use cheyyochu?", answer: "Stones, bricks leka chair ni stumps ga use cheyyochu.", options: ["Stones / bricks", "Ice cream", "Pillow"] },
    ],
    questions: [
      { q: "Picture lo evaru unnaru?", answer: "Five children unnaru.", options: ["Children", "Teachers", "Animals"] },
      { q: "Children e game aadutunnaru?", answer: "Cricket aadutunnaru.", options: ["Cricket", "Football", "Kabaddi"] },
      { q: "Green cap pettukunna boy chethilo emi undi?", answer: "Bat undi.", options: ["Bat", "Pen", "Umbrella"] },
      { q: "Ball ekkada undi?", answer: "Ball ground meeda undi.", options: ["Ground meeda", "Tree meeda", "Bag lo"] },
      { q: "Children ekkada aadutunnaru?", answer: "Houses madhyalo unna ground lo aadutunnaru.", options: ["Ground lo", "Class lo", "Kitchen lo"] },
      { q: "Children ela unnaru?", answer: "Happy ga unnaru.", options: ["Happy ga", "Sad ga", "Angry ga"] },
    ],
  },
  "02-flying-kites.jpg": {
    title: "Flying Kites",
    cardTitle: "Children flying kites during Makar Sankranti",
    // questions printed on the picture card (shown first)
    cardQuestions: [
      { q: "Sky lo enni kites unnayi?", answer: "Six kites unnayi.", options: ["6", "3", "9"] },
      { q: "Kites e colours lo unnayi?", answer: "Blue, green, orange, pink, purple colours lo unnayi.", options: ["Many colours", "Only black", "Only white"] },
      { q: "Kites egaraveyadaniki children emi chestunnaru?", answer: "Thread pattukuni run chestunnaru.", options: ["Thread pattukuni run chestunnaru", "Nidra potunnaru", "Cry chestunnaru"] },
    ],
    questions: [
      { q: "Picture lo entha mandi children unnaru?", answer: "Four children unnaru.", options: ["4", "2", "6"] },
      { q: "Children emi chestunnaru?", answer: "Kites egurestunnaru.", options: ["Kites egurestunnaru", "Cricket aadutunnaru", "Nidra potunnaru"] },
      { q: "Sky lo enni kites unnayi?", answer: "Six kites unnayi.", options: ["6", "3", "9"] },
      { q: "Kites e colours lo unnayi?", answer: "Blue, green, orange, pink, purple colours lo unnayi.", options: ["Many colours", "Only red", "Only black"] },
      { q: "Orange shirt boy chethilo inka emi undi?", answer: "Inko kite undi.", options: ["Kite", "Ball", "Book"] },
      { q: "Children ela unnaru?", answer: "Happy ga run chestunnaru.", options: ["Happy ga", "Sad ga", "Angry ga"] },
    ],
  },
  "03-feeding-pigeons.jpg": {
    title: "Feeding the Pigeons",
    questions: [
      { q: "Boy ekkada kurchunnadu?", answer: "Tree kinda grass meeda kurchunnadu.", options: ["Tree kinda", "Car lo", "Bed meeda"] },
      { q: "Boy chethilo emi unnayi?", answer: "Grains unnayi.", options: ["Grains", "Balloons", "Toys"] },
      { q: "Boy emi chestunnadu?", answer: "Pigeons ki grains pedutunnadu.", options: ["Pigeons ki grains pedutunnadu", "Cricket aadutunnadu", "Book chaduvutunnadu"] },
      { q: "Picture lo e birds unnayi?", answer: "Pigeons unnayi.", options: ["Pigeons", "Parrots", "Ducks"] },
      { q: "Boy head meeda emi undi?", answer: "Hat undi.", options: ["Hat", "Helmet", "Crown"] },
      { q: "Boy neck ki emi undi?", answer: "Orange scarf undi.", options: ["Scarf", "Tie", "Necklace"] },
    ],
  },
  "04-on-the-swing.jpg": {
    title: "On the Swing",
    questions: [
      { q: "Boy emi chestunnadu?", answer: "Swing aadutunnadu.", options: ["Swing aadutunnadu", "Cycle tokkutunnadu", "Nidra potunnadu"] },
      { q: "Boy ekkada unnadu?", answer: "Park lo unnadu.", options: ["Park lo", "School lo", "Kitchen lo"] },
      { q: "Boy e colour shirt vesukunnadu?", answer: "Red and green stripes shirt vesukunnadu.", options: ["Red and green", "Blue", "Yellow"] },
      { q: "Boy swing ni ela pattukunnadu?", answer: "Two hands tho ropes pattukunnadu.", options: ["Two hands tho", "Legs tho", "Teeth tho"] },
      { q: "Park lo inka emi unnayi?", answer: "Slide, bench, trees, flowers unnayi.", options: ["Slide", "Bus", "Fridge"] },
      { q: "Boy ela unnadu?", answer: "Happy ga unnadu.", options: ["Happy ga", "Sad ga", "Angry ga"] },
    ],
  },
  "05-trip-to-the-hills.jpg": {
    title: "A Trip to the Hills",
    questions: [
      { q: "Picture lo entha mandi children unnaru?", answer: "Five children unnaru.", options: ["5", "3", "7"] },
      { q: "Children emi tintunnaru?", answer: "Ice cream tintunnaru.", options: ["Ice cream", "Rice", "Biscuits"] },
      { q: "Children back meeda emi undi?", answer: "School bag undi.", options: ["School bag", "Pillow", "Box"] },
      { q: "Back side lo emi kanipistondi?", answer: "Big mountain, clouds, river kanipistunnayi.", options: ["Mountain", "Sea", "Desert"] },
      { q: "Mountain top lo emi undi?", answer: "Snow undi.", options: ["Snow", "Sand", "Fire"] },
      { q: "Road meeda emi veltunnayi?", answer: "Bus and car veltunnayi.", options: ["Bus and car", "Train", "Aeroplane"] },
    ],
  },
  "06-cycling-in-the-park.jpg": {
    title: "Cycling in the Park",
    questions: [
      { q: "Boy emi chestunnadu?", answer: "Cycle tokkutunnadu.", options: ["Cycle tokkutunnadu", "Swim chestunnadu", "Car drive chestunnadu"] },
      { q: "Boy ekkada unnadu?", answer: "Park lo unnadu.", options: ["Park lo", "House lo", "Beach lo"] },
      { q: "Boy back meeda emi undi?", answer: "Bag undi.", options: ["Bag", "Ball", "Kite"] },
      { q: "Cycle front lo emi undi?", answer: "Basket undi.", options: ["Basket", "Bottle", "Flower"] },
      { q: "Sky lo emi unnayi?", answer: "Sun and birds unnayi.", options: ["Sun and birds", "Moon and stars", "Rain clouds"] },
      { q: "Idi day aa, night aa?", answer: "Day. Sunny ga undi.", options: ["Day", "Night"] },
    ],
  },
  "07-musical-chairs.jpg": {
    title: "Musical Chairs",
    questions: [
      { q: "Picture lo entha mandi children unnaru?", answer: "Six children unnaru.", options: ["6", "4", "8"] },
      { q: "Children deeni meeda kurchunnaru?", answer: "Stools meeda kurchunnaru.", options: ["Stools meeda", "Bed meeda", "Car lo"] },
      { q: "Children e game aadutunnaru?", answer: "Musical chairs aadutunnaru.", options: ["Musical chairs", "Cricket", "Ludo"] },
      { q: "Picture lo music notes enduku unnayi?", answer: "Song vastondi kabatti.", options: ["Song vastondi", "Rain padutondi", "Bus vastondi"] },
      { q: "Children hands tho emi chestunnaru?", answer: "Hands move chestu dance chestunnaru.", options: ["Dance chestunnaru", "Tintunnaru", "Rastunnaru"] },
      { q: "Children ela unnaru?", answer: "Happy ga smile chestunnaru.", options: ["Happy ga", "Sad ga", "Angry ga"] },
    ],
  },
  "08-dressing-up.jpg": {
    title: "Dressing Up",
    questions: [
      { q: "Picture lo evaru unnaru?", answer: "Two girls unnaru.", options: ["Two girls", "Two boys", "Grandpa"] },
      { q: "Big girl emi chestondi?", answer: "Small girl ni ready chestondi.", options: ["Small girl ni ready chestondi", "Cooking chestondi", "Sweep chestondi"] },
      { q: "Small girl e colour dress vesukundi?", answer: "Pink dress vesukundi.", options: ["Pink", "Black", "White"] },
      { q: "Hanger ki emi unnayi?", answer: "Dresses unnayi.", options: ["Dresses", "Bags", "Shoes"] },
      { q: "Wall meeda emi undi?", answer: "Teddy bear undi.", options: ["Teddy bear", "Clock", "TV"] },
      { q: "Girls ela unnaru?", answer: "Happy ga unnaru.", options: ["Happy ga", "Sad ga", "Angry ga"] },
    ],
  },
  "09-planting-trees.jpg": {
    title: "Planting Trees",
    questions: [
      { q: "Children emi chestunnaru?", answer: "Plants natutunnaru.", options: ["Plants natutunnaru", "Cricket aadutunnaru", "Tintunnaru"] },
      { q: "Girl chethilo emi undi?", answer: "Watering can undi.", options: ["Watering can", "Bat", "Phone"] },
      { q: "Children ekkada unnaru?", answer: "Garden lo unnaru.", options: ["Garden lo", "Kitchen lo", "Bus lo"] },
      { q: "Ground meeda inka emi unnayi?", answer: "Small plant pots unnayi.", options: ["Plant pots", "Cups", "Shoes"] },
      { q: "Back side lo children emi chestunnaru?", answer: "Vaallu kuda plants tesukuvastunnaru.", options: ["Plants tesukuvastunnaru", "Nidra potunnaru", "Cry chestunnaru"] },
      { q: "Manam plants enduku natali?", answer: "Trees manaku air and shade istayi." },
    ],
  },
  "10-playing-ludo.jpg": {
    title: "Playing Ludo",
    questions: [
      { q: "Picture lo entha mandi children unnaru?", answer: "Six children unnaru.", options: ["6", "3", "9"] },
      { q: "Children e game aadutunnaru?", answer: "Ludo aadutunnaru.", options: ["Ludo", "Cricket", "Hide and seek"] },
      { q: "Children ekkada kurchunnaru?", answer: "House lo floor meeda kurchunnaru.", options: ["Floor meeda", "Tree meeda", "Bus lo"] },
      { q: "Red dress girl chethilo emi undi?", answer: "Dice undi.", options: ["Dice", "Ball", "Pencil"] },
      { q: "Ludo board lo e colours unnayi?", answer: "Red, green, yellow, blue unnayi.", options: ["Red, green, yellow, blue", "Only black", "Only white"] },
      { q: "Room lo inka emi unnayi?", answer: "Plants, lamp, sofa, windows unnayi.", options: ["Sofa and lamp", "Bus and car", "Sea and boats"] },
    ],
  },
  "11-school-bus.jpg": {
    title: "The School Bus",
    questions: [
      { q: "Boy ekkada nilabaddadu?", answer: "Road pakkana footpath meeda nilabaddadu.", options: ["Footpath meeda", "Bus lo", "Tree meeda"] },
      { q: "Road meeda emi vastondi?", answer: "School bus vastondi.", options: ["School bus", "Train", "Cycle"] },
      { q: "Bus e colour?", answer: "Orange colour.", options: ["Orange", "Green", "Purple"] },
      { q: "Boy emi chestunnadu?", answer: "Bus ki hand wave chestunnadu.", options: ["Hand wave chestunnadu", "Cry chestunnadu", "Tintunnadu"] },
      { q: "Boy back meeda emi undi?", answer: "School bag undi.", options: ["School bag", "Teddy bear", "Umbrella"] },
      { q: "Boy ekkadiki veltunnadu?", answer: "School ki veltunnadu.", options: ["School ki", "Hospital ki", "Beach ki"] },
    ],
  },
  "12-building-a-snowman.jpg": {
    title: "Building a Snowman",
    questions: [
      { q: "Children emi chestunnaru?", answer: "Snowman chestunnaru.", options: ["Snowman chestunnaru", "Cooking chestunnaru", "Swimming chestunnaru"] },
      { q: "Snowman ki nose ga emi pettaru?", answer: "Carrot pettaru.", options: ["Carrot", "Banana", "Pencil"] },
      { q: "Children head meeda emi pettukunnaru?", answer: "Woollen caps pettukunnaru.", options: ["Woollen caps", "Helmets", "Flowers"] },
      { q: "Idi e season?", answer: "Winter season. Snow padutondi.", options: ["Winter", "Summer", "Rainy"] },
      { q: "Idi day aa, night aa?", answer: "Night. Sky lo moon undi.", options: ["Night", "Day"] },
      { q: "Children hands ki emi vesukunnaru?", answer: "Gloves vesukunnaru.", options: ["Gloves", "Rings", "Watch"] },
    ],
  },
  "13-sandcastle-at-the-beach.jpg": {
    title: "Sandcastle at the Beach",
    questions: [
      { q: "Boy ekkada unnadu?", answer: "Beach lo, sea daggara unnadu.", options: ["Beach lo", "School lo", "Kitchen lo"] },
      { q: "Boy emi chestunnadu?", answer: "Sand tho castle kadutunnadu.", options: ["Sand castle kadutunnadu", "Book chaduvutunnadu", "Cycle tokkutunnadu"] },
      { q: "Sand meeda inka emi unnayi?", answer: "Starfish and shells unnayi.", options: ["Starfish and shells", "Books", "Shoes"] },
      { q: "Sea lo emi unnayi?", answer: "Boats unnayi.", options: ["Boats", "Cars", "Buses"] },
      { q: "Umbrella kinda emi undi?", answer: "Chair undi.", options: ["Chair", "Bed", "Table"] },
      { q: "Boy e colour shirt vesukunnadu?", answer: "Green stripes shirt vesukunnadu.", options: ["Green stripes", "Red", "Black"] },
    ],
  },
  "14-hide-and-seek.jpg": {
    title: "Hide and Seek",
    questions: [
      { q: "Children e game aadutunnaru?", answer: "Hide and seek aadutunnaru.", options: ["Hide and seek", "Cricket", "Ludo"] },
      { q: "Children ekkada aadutunnaru?", answer: "Park lo aadutunnaru.", options: ["Park lo", "Kitchen lo", "Bus lo"] },
      { q: "Girl ekkada hide ayyindi?", answer: "Bush venaka hide ayyindi.", options: ["Bush venaka", "Car lo", "Bed kinda"] },
      { q: "Specs pettukunna boy ekkada hide ayyadu?", answer: "Tree venaka hide ayyadu.", options: ["Tree venaka", "Door venaka", "Table kinda"] },
      { q: "Orange shirt boy emi chestunnadu?", answer: "Run chestu vetukutunnadu.", options: ["Run chestunnadu", "Nidra potunnadu", "Tintunnadu"] },
      { q: "Picture lo entha mandi children unnaru?", answer: "Four children unnaru.", options: ["4", "2", "6"] },
    ],
  },
  "15-feeding-a-puppy.jpg": {
    title: "Feeding a Puppy",
    questions: [
      { q: "Girl pakkana emi undi?", answer: "Puppy undi.", options: ["Puppy", "Cat", "Cow"] },
      { q: "Girl emi chestondi?", answer: "Puppy ki food pedutondi.", options: ["Puppy ki food pedutondi", "Dance chestondi", "Book chaduvutondi"] },
      { q: "Bowl lo emi undi?", answer: "Food undi.", options: ["Food", "Water", "Toys"] },
      { q: "Puppy e colour?", answer: "Brown and white colour.", options: ["Brown and white", "Black", "Yellow"] },
      { q: "Girl ekkada undi?", answer: "Road meeda undi.", options: ["Road meeda", "Beach lo", "Class lo"] },
      { q: "Back side lo evaru unnaru?", answer: "Chala mandi people walk chestu vastunnaru.", options: ["People", "Animals", "Nobody"] },
    ],
  },
  "16-sweeping-the-yard.jpg": {
    title: "Sweeping the Yard",
    questions: [
      { q: "Picture lo evaru unnaru?", answer: "Oka aunty undi.", options: ["Oka aunty", "Oka boy", "Oka dog"] },
      { q: "Aunty emi chestondi?", answer: "House mundu sweep chestondi.", options: ["Sweep chestondi", "Cooking chestondi", "Dance chestondi"] },
      { q: "Aunty chethilo emi undi?", answer: "Broom undi.", options: ["Broom", "Umbrella", "Bag"] },
      { q: "House mundu inka emi unnayi?", answer: "Flower pots, bucket, steps unnayi.", options: ["Flower pots and bucket", "Car and bus", "Boats"] },
      { q: "Bucket e colour?", answer: "Green colour.", options: ["Green", "Red", "Yellow"] },
      { q: "Manam enduku sweep chestamu?", answer: "House clean ga undadaniki." },
    ],
  },
  "17-watering-plants-with-grandpa.jpg": {
    title: "Watering Plants with Grandpa",
    questions: [
      { q: "Picture lo evaru unnaru?", answer: "Grandpa and boy unnaru.", options: ["Grandpa and boy", "Mummy and girl", "Teacher and children"] },
      { q: "Grandpa emi chestunnaru?", answer: "Plants ki water postunnaru.", options: ["Plants ki water postunnaru", "TV chustunnaru", "Cycle tokkutunnaru"] },
      { q: "Grandpa chethilo emi undi?", answer: "Watering can undi.", options: ["Watering can", "Stick", "Phone"] },
      { q: "Boy emi chestunnadu?", answer: "Leaves pattukuni grandpa ki help chestunnadu.", options: ["Grandpa ki help chestunnadu", "Cry chestunnadu", "Nidra potunnadu"] },
      { q: "Grandpa e colour kurta vesukunnaru?", answer: "Green kurta vesukunnaru.", options: ["Green", "Red", "Blue"] },
      { q: "Grandpa eyes ki emi unnayi?", answer: "Specs unnayi.", options: ["Specs", "Cap", "Mask"] },
    ],
  },
  "18-reading-under-a-tree.jpg": {
    title: "Reading Under a Tree",
    questions: [
      { q: "Boy emi chestunnadu?", answer: "Book chaduvutunnadu.", options: ["Book chaduvutunnadu", "Ice cream tintunnadu", "Swing aadutunnadu"] },
      { q: "Boy ekkada kurchunnadu?", answer: "Tree kinda mat meeda kurchunnadu.", options: ["Tree kinda", "Bus lo", "Bed meeda"] },
      { q: "Book e colour?", answer: "Blue colour.", options: ["Blue", "Red", "Green"] },
      { q: "Basket lo emi unnayi?", answer: "Books unnayi.", options: ["Books", "Fruits", "Toys"] },
      { q: "Back side lo emi kanipistunnayi?", answer: "Mountains, river, sun kanipistunnayi.", options: ["Mountains and river", "Buildings", "Sea and boats"] },
      { q: "Boy ela unnadu?", answer: "Happy ga, calm ga unnadu.", options: ["Happy ga", "Sad ga", "Angry ga"] },
    ],
  },
  "19-walking-in-the-rain.jpg": {
    title: "Walking in the Rain",
    questions: [
      { q: "Bayata weather ela undi?", answer: "Rain padutondi.", options: ["Rain", "Snow", "Sunny"] },
      { q: "Boy chethilo emi undi?", answer: "Umbrella undi.", options: ["Umbrella", "Kite", "Bat"] },
      { q: "Umbrella e colour?", answer: "Blue colour.", options: ["Blue", "Red", "Yellow"] },
      { q: "Boy legs ki emi vesukunnadu?", answer: "Orange boots vesukunnadu.", options: ["Orange boots", "Slippers", "No shoes"] },
      { q: "Boy ekkada walk chestunnadu?", answer: "Water unna road meeda walk chestunnadu.", options: ["Water unna road meeda", "Beach meeda", "Park lo grass meeda"] },
      { q: "Road pakkana emi unnayi?", answer: "Street light and car unnayi.", options: ["Street light and car", "Boats", "Swing"] },
    ],
  },
  "20-family-tv-time.jpg": {
    title: "Family TV Time",
    questions: [
      { q: "Picture lo evaru unnaru?", answer: "Grandma, mummy, daddy, boy unnaru.", options: ["Family", "Teachers", "Children only"] },
      { q: "Vaallu emi chestunnaru?", answer: "TV chustunnaru.", options: ["TV chustunnaru", "Cricket aadutunnaru", "Nidra potunnaru"] },
      { q: "Vaallu emi tintunnaru?", answer: "Rice and salad tintunnaru.", options: ["Rice and salad", "Ice cream", "Cake"] },
      { q: "Idi day aa, night aa?", answer: "Night. Window lo moon undi.", options: ["Night", "Day"] },
      { q: "Boy ekkada kurchunnadu?", answer: "Floor meeda kurchunnadu.", options: ["Floor meeda", "Sofa meeda", "Table meeda"] },
      { q: "Elders ekkada kurchunnaru?", answer: "Sofa meeda kurchunnaru.", options: ["Sofa meeda", "Floor meeda", "Chair meeda"] },
    ],
  },
  "21-family-picnic.jpg": {
    title: "Family Picnic",
    questions: [
      { q: "This family ekkada undi?", answer: "Park lo picnic ki vachharu.", options: ["Park lo", "Hospital lo", "School lo"] },
      { q: "Vaallu deeni meeda kurchunnaru?", answer: "Mat meeda kurchunnaru.", options: ["Mat meeda", "Bed meeda", "Chairs meeda"] },
      { q: "Middle lo emi unnayi?", answer: "Vegetables, fruits, snacks unnayi.", options: ["Vegetables and fruits", "Books", "Toys"] },
      { q: "Picture lo entha mandi children unnaru?", answer: "Three children unnaru.", options: ["3", "1", "5"] },
      { q: "Basket ekkada undi?", answer: "Tree pakkana undi.", options: ["Tree pakkana", "Car lo", "Water lo"] },
      { q: "Andaru ela unnaru?", answer: "Happy ga smile chestunnaru.", options: ["Happy ga", "Sad ga", "Angry ga"] },
    ],
  },
  "22-baking-cookies.jpg": {
    title: "Baking Cookies",
    questions: [
      { q: "Picture lo evaru unnaru?", answer: "Mummy and boy unnaru.", options: ["Mummy and boy", "Grandpa and girl", "Two boys"] },
      { q: "Vaallu ekkada unnaru?", answer: "Kitchen lo unnaru.", options: ["Kitchen lo", "Park lo", "Bus lo"] },
      { q: "Vaallu emi chestunnaru?", answer: "Cookies chestunnaru.", options: ["Cookies", "Ice cream", "Juice"] },
      { q: "Boy chethilo emi undi?", answer: "Rolling pin undi.", options: ["Rolling pin", "Bat", "Pencil"] },
      { q: "Mummy emi chestondi?", answer: "Bowl lo dough mix chestondi.", options: ["Dough mix chestondi", "TV chustondi", "Sweep chestondi"] },
      { q: "Tray lo emi unnayi?", answer: "Cookies unnayi.", options: ["Cookies", "Apples", "Eggs"] },
    ],
  },
  "23-spilled-water.jpg": {
    title: "Spilled Water",
    questions: [
      { q: "Picture lo evaru unnaru?", answer: "Mummy and two boys unnaru.", options: ["Mummy and two boys", "Grandpa and girl", "Teacher"] },
      { q: "Floor meeda emi jarigindi?", answer: "Water kinda padindi.", options: ["Water kinda padindi", "Cake kinda padindi", "Ball kinda padindi"] },
      { q: "Water deeni nunchi padindi?", answer: "Glass nunchi padindi.", options: ["Glass", "Bucket", "Bottle"] },
      { q: "Boys ela unnaru?", answer: "Cry chestunnaru. Sad ga unnaru.", options: ["Sad ga", "Happy ga", "Sleepy ga"] },
      { q: "Mummy ela undi?", answer: "Worried ga undi.", options: ["Worried ga", "Happy ga", "Sleepy ga"] },
      { q: "Vaallu ekkada unnaru?", answer: "Kitchen lo unnaru.", options: ["Kitchen lo", "Park lo", "School lo"] },
    ],
  },
  "24-drying-clothes.jpg": {
    title: "Drying Clothes",
    questions: [
      { q: "Rope meeda emi unnayi?", answer: "Clothes dry cheyyadaniki vesaru.", options: ["Clothes", "Kites", "Flags"] },
      { q: "Clothes deeni tho hold chesi unnayi?", answer: "Clips tho hold chesi unnayi.", options: ["Clips", "Nails", "Tape"] },
      { q: "Weather ela undi?", answer: "Sunny ga undi, rain kuda padutondi.", options: ["Sunny and rainy", "Only snow", "Night"] },
      { q: "Basket lo emi unnayi?", answer: "Fold chesina clothes unnayi.", options: ["Fold chesina clothes", "Fruits", "Toys"] },
      { q: "Rain padithe clothes ki emi avutundi?", answer: "Clothes wet avutayi.", options: ["Wet avutayi", "Dry avutayi", "Fire avutundi"] },
      { q: "Clothes ni bayata enduku vestaru?", answer: "Dry avvadaniki.", options: ["Dry avvadaniki", "Wet avvadaniki", "Play cheyyadaniki"] },
    ],
  },
  "25-homework-with-mother.jpg": {
    title: "Homework with Mother",
    questions: [
      { q: "Picture lo evaru unnaru?", answer: "Mummy and boy unnaru.", options: ["Mummy and boy", "Grandpa and boy", "Two girls"] },
      { q: "Boy emi chestunnadu?", answer: "Homework rastunnadu.", options: ["Homework rastunnadu", "TV chustunnadu", "Tintunnadu"] },
      { q: "Boy chethilo emi undi?", answer: "Pen undi.", options: ["Pen", "Spoon", "Ball"] },
      { q: "Mummy emi chestondi?", answer: "Pakkana kurchuni boy ki help chestondi.", options: ["Help chestondi", "Cooking chestondi", "Nidra potondi"] },
      { q: "Table meeda emi unnayi?", answer: "Book, pencils, calculator unnayi.", options: ["Book and pencils", "Plates", "Toys"] },
      { q: "Floor meeda emi unnayi?", answer: "Books and school bag unnayi.", options: ["Books and school bag", "Shoes", "Balls"] },
    ],
  },
  "26-colouring-with-crayons.jpg": {
    title: "Colouring with Crayons",
    questions: [
      { q: "Boy emi chestunnadu?", answer: "Drawing ki colours vestunnadu.", options: ["Colours vestunnadu", "Tintunnadu", "Run chestunnadu"] },
      { q: "Boy chethilo emi undi?", answer: "Red crayon undi.", options: ["Red crayon", "Spoon", "Brush"] },
      { q: "Boy ekkada kurchunnadu?", answer: "Floor meeda kurchunnadu.", options: ["Floor meeda", "Chair meeda", "Tree meeda"] },
      { q: "Box lo emi unnayi?", answer: "Crayons unnayi.", options: ["Crayons", "Chocolates", "Coins"] },
      { q: "Crayons e colours lo unnayi?", answer: "Red, green, pink, blue, orange colours lo unnayi.", options: ["Many colours", "Only black", "Only white"] },
      { q: "Boy ela unnadu?", answer: "Happy ga unnadu.", options: ["Happy ga", "Sad ga", "Angry ga"] },
    ],
  },
  "27-playing-in-the-rain.jpg": {
    title: "Playing in the Rain",
    questions: [
      { q: "Weather ela undi?", answer: "Rain padutondi.", options: ["Rain", "Sunny", "Snow"] },
      { q: "Children emi chestunnaru?", answer: "Rain lo water lo jump chestu aadutunnaru.", options: ["Water lo jump chestunnaru", "Nidra potunnaru", "Homework chestunnaru"] },
      { q: "Green shirt boy chethilo emi undi?", answer: "Umbrella undi.", options: ["Umbrella", "Bat", "Kite"] },
      { q: "Picture lo entha mandi children unnaru?", answer: "Five children unnaru.", options: ["5", "3", "7"] },
      { q: "Sky lo emi unnayi?", answer: "Black clouds unnayi.", options: ["Black clouds", "Rainbow", "Moon"] },
      { q: "Children ela unnaru?", answer: "Happy ga unnaru.", options: ["Happy ga", "Sad ga", "Angry ga"] },
    ],
  },
  "28-at-the-fair.jpg": {
    title: "At the Fair",
    questions: [
      { q: "Boy ekkada unnadu?", answer: "Fair lo unnadu.", options: ["Fair lo", "Hospital lo", "Class lo"] },
      { q: "Boy chethilo emi unnayi?", answer: "Balloon and basket unnayi.", options: ["Balloon and basket", "Bat and ball", "Book and pen"] },
      { q: "Balloons e colours lo unnayi?", answer: "Pink, green, orange, blue, purple colours lo unnayi.", options: ["Many colours", "Only black", "Only white"] },
      { q: "Boy head meeda emi undi?", answer: "Red cap undi.", options: ["Red cap", "Helmet", "Crown"] },
      { q: "Back side lo emi unnayi?", answer: "Shops, tent, colourful flags unnayi.", options: ["Shops and tent", "Mountains", "Sea"] },
      { q: "Boy ela unnadu?", answer: "Happy ga unnadu.", options: ["Happy ga", "Sad ga", "Angry ga"] },
    ],
  },
  "29-playing-hopscotch.jpg": {
    title: "Playing Hopscotch",
    questions: [
      { q: "Children e game aadutunnaru?", answer: "Hopscotch aadutunnaru.", options: ["Hopscotch", "Cricket", "Ludo"] },
      { q: "Children ekkada aadutunnaru?", answer: "Road meeda aadutunnaru.", options: ["Road meeda", "Kitchen lo", "Bus lo"] },
      { q: "Boxes lo emi rasi undi?", answer: "Numbers rasi unnayi.", options: ["Numbers", "Pictures", "Letters"] },
      { q: "Picture lo entha mandi children unnaru?", answer: "Four children unnaru.", options: ["4", "2", "6"] },
      { q: "Boy emi vesukunnadu?", answer: "Orange shirt and blue dungarees vesukunnadu.", options: ["Blue dungarees", "Raincoat", "Uniform"] },
      { q: "Girls head ki emi kattukunnaru?", answer: "Scarf kattukunnaru.", options: ["Scarf", "Helmet", "Cap"] },
    ],
  },
  "30-day-at-the-park.jpg": {
    title: "A Day at the Park",
    questions: [
      { q: "This picture lo andaru ekkada unnaru?", answer: "Park lo unnaru.", options: ["Park lo", "School lo", "Hospital lo"] },
      { q: "Sam and Jake e game aadutunnaru?", answer: "Tennis aadutunnaru.", options: ["Tennis", "Cricket", "Football"] },
      { q: "Kai bridge meeda nunchi evariki food vestunnadu?", answer: "Ducks ki food vestunnadu.", options: ["Ducks ki", "Dogs ki", "Fish ki"] },
      { q: "Rose, Mark, Lily, Clara emi chestunnaru?", answer: "Picnic chestunnaru, table meeda food tintunnaru.", options: ["Picnic chestunnaru", "Study chestunnaru", "Sleep chestunnaru"] },
      { q: "Jin kite ekkada stuck ayyindi?", answer: "Tree lo stuck ayyindi. Dane tree ekki teestunnadu.", options: ["Tree lo", "Water lo", "House meeda"] },
      { q: "Tomas emi chestunnadu?", answer: "Grass cutting machine tho grass cut chestunnadu.", options: ["Grass cut chestunnadu", "Cycle tokkutunnadu", "Swimming chestunnadu"] },
    ],
  },
  "31-busy-street.jpg": {
    title: "A Busy Street",
    questions: [
      { q: "Lady emi chestondi?", answer: "Baby ni pram lo pettukoni road cross chestondi.", options: ["Road cross chestondi", "Car drive chestondi", "Cooking chestondi"] },
      { q: "Lady road ni ekkada cross chestondi?", answer: "Zebra crossing meeda cross chestondi.", options: ["Zebra crossing meeda", "Bridge meeda", "Train track meeda"] },
      { q: "Red car enduku aagindi?", answer: "Lady road cross chestondi kabatti aagindi.", options: ["Lady cross chestondi kabatti", "Car lo petrol ledu", "Rain padutondi"] },
      { q: "Uncle girl ki emi istunnaru?", answer: "Ice cream istunnaru.", options: ["Ice cream", "Balloon", "Book"] },
      { q: "Bench meeda kurchunna thatha emi chestunnaru?", answer: "Birds ki food vestunnaru.", options: ["Birds ki food vestunnaru", "Newspaper chaduvutunnaru", "Sleep chestunnaru"] },
      { q: "Picture lo entha dogs unnayi?", answer: "Three dogs unnayi.", options: ["3", "1", "5"] },
    ],
  },
  "32-at-the-vet-clinic.jpg": {
    title: "At the Animal Doctor",
    questions: [
      { q: "This place emiti?", answer: "Animals doctor (vet) clinic.", options: ["Animals doctor clinic", "Super market", "School"] },
      { q: "Andaru enduku vachharu?", answer: "Vaalla pets ki doctor ni chupinchataniki vachharu.", options: ["Pets ni doctor ki chupinchataniki", "Shopping ki", "Movie chudataniki"] },
      { q: "Doctor deggara children chethilo e animal undi?", answer: "Rabbit undi.", options: ["Rabbit", "Cat", "Parrot"] },
      { q: "Grandmother cage lo e pet undi?", answer: "Bird (parrot) undi.", options: ["Bird", "Fish", "Dog"] },
      { q: "Yellow hair unna girl lap lo emi undi?", answer: "Brown puppy undi.", options: ["Puppy", "Rabbit", "Bag"] },
      { q: "Doctor e colour dress vesukunnaru?", answer: "White colour dress vesukunnaru.", options: ["White", "Red", "Black"] },
    ],
  },
  "33-free-time-in-class.jpg": {
    title: "Free Time in Class",
    questions: [
      { q: "Children ekkada unnaru?", answer: "Class room lo unnaru.", options: ["Class room lo", "Park lo", "Bus lo"] },
      { q: "Number 1 boy emi chestunnadu?", answer: "Headphones pettukoni music vintunnadu.", options: ["Music vintunnadu", "Drawing chestunnadu", "Book chaduvutunnadu"] },
      { q: "Number 2 girl and glasses boy e game aadutunnaru?", answer: "Chess aadutunnaru.", options: ["Chess", "Carrom", "Ludo"] },
      { q: "Number 3 girl emi chestondi?", answer: "Book chaduvutondi.", options: ["Book chaduvutondi", "Song paadutondi", "Food tintondi"] },
      { q: "Number 4 boy emi chestunnadu?", answer: "Paper meeda drawing chestunnadu.", options: ["Drawing chestunnadu", "Chess aadutunnadu", "Sleep chestunnadu"] },
      { q: "Wall meeda emi undi?", answer: "TV undi.", options: ["TV", "Clock", "Fan"] },
    ],
  },
  "34-family-living-room.jpg": {
    title: "Family in the Living Room",
    questions: [
      { q: "Amma and chinna boy emi chestunnaru?", answer: "Blocks tho aadukuntunnaru, tower kadutunnaru.", options: ["Blocks tho aadutunnaru", "Cooking chestunnaru", "TV chustunnaru"] },
      { q: "Nanna girl ki emi chestunnaru?", answer: "Story book chadivi vinipistunnaru.", options: ["Story book chaduvutunnaru", "Hair duvvutunnaru", "Food pedutunnaru"] },
      { q: "Nanna and girl ekkada kurchunnaru?", answer: "Blue sofa meeda kurchunnaru.", options: ["Sofa meeda", "Floor meeda", "Bed meeda"] },
      { q: "Toys ni e box lo pedataru?", answer: "Yellow box lo pedataru.", options: ["Yellow box", "Red bag", "Fridge"] },
      { q: "Small table meeda emi undi?", answer: "Cup and book unnayi.", options: ["Cup and book", "Ball and bat", "Shoes"] },
      { q: "This room peru emiti?", answer: "Living room (hall).", options: ["Living room", "Kitchen", "Bathroom"] },
    ],
  },
  "35-trip-to-the-zoo.jpg": {
    title: "A Trip to the Zoo",
    questions: [
      { q: "Children ekkada unnaru?", answer: "Zoo lo unnaru.", options: ["Zoo lo", "Market lo", "School lo"] },
      { q: "Boy finger tho e animals ni chupistunnadu?", answer: "Rabbits ni chupistunnadu.", options: ["Rabbits", "Elephant", "Camel"] },
      { q: "Cage lo e animal undi?", answer: "Monkey undi.", options: ["Monkey", "Lion", "Dog"] },
      { q: "Big ears, long trunk unna animal edi?", answer: "Elephant.", options: ["Elephant", "Camel", "Rabbit"] },
      { q: "Long neck, back meeda hump unna animal edi?", answer: "Camel.", options: ["Camel", "Monkey", "Elephant"] },
      { q: "Boy head meeda emi pettukunnadu?", answer: "Colourful cap pettukunnadu.", options: ["Cap", "Helmet", "Crown"] },
    ],
  },
  "36-at-the-supermarket.jpg": {
    title: "At the Supermarket",
    questions: [
      { q: "Family ekkada undi?", answer: "Supermarket lo undi.", options: ["Supermarket lo", "Park lo", "Hospital lo"] },
      { q: "Boy emi teesukuntunnadu?", answer: "Red apples teesukuntunnadu.", options: ["Apples", "Bananas", "Carrots"] },
      { q: "Girl chethilo emi undi?", answer: "Bananas unnayi.", options: ["Bananas", "Teddy bear", "Milk"] },
      { q: "Things ni denilo pettukuntunnaru?", answer: "Trolley lo pettukuntunnaru.", options: ["Trolley lo", "Bucket lo", "Box lo"] },
      { q: "Shop lo e animals unnayi?", answer: "Cat and dog unnayi.", options: ["Cat and dog", "Cow and goat", "Lion"] },
      { q: "Side lo unna pictures chusi, aa things anni big picture lo vetakandi. Teddy bear ekkada undi?", answer: "Trolley lo undi.", options: ["Trolley lo", "Fridge lo", "Floor meeda"] },
    ],
  },
  "37-family-dinner.jpg": {
    title: "Family Dinner",
    questions: [
      { q: "Family emi chestondi?", answer: "Kalisi dinner chestunnaru.", options: ["Dinner chestunnaru", "Aadukuntunnaru", "Sleep chestunnaru"] },
      { q: "Idi day aa night aa? Ela telustundi?", answer: "Night. Window lo moon and stars kanipistunnayi.", options: ["Night", "Morning", "Afternoon"] },
      { q: "Clock lo time entha?", answer: "Seven o'clock.", options: ["7 o'clock", "12 o'clock", "3 o'clock"] },
      { q: "Andari bowls lo emi undi?", answer: "Rice undi.", options: ["Rice", "Ice cream", "Milk"] },
      { q: "Table meeda e foods unnayi?", answer: "Rice, fish, prawns and soup unnayi.", options: ["Rice, fish, soup", "Pizza, burger", "Cake, biscuits"] },
      { q: "Family ela unnaru?", answer: "Happy ga matladukuntu tintunnaru.", options: ["Happy ga", "Sad ga", "Angry ga"] },
    ],
  },
  "38-making-orange-juice.jpg": {
    title: "Making Orange Juice",
    questions: [
      { q: "Nanna and boy emi chestunnaru?", answer: "Orange juice chestunnaru.", options: ["Orange juice", "Tea", "Cake"] },
      { q: "Nanna knife tho emi cut chestunnaru?", answer: "Oranges cut chestunnaru.", options: ["Oranges", "Apples", "Bread"] },
      { q: "Boy emi chestunnadu?", answer: "Orange ni juicer meeda squeeze chestunnadu.", options: ["Juice squeeze chestunnadu", "Plate wash chestunnadu", "Drawing chestunnadu"] },
      { q: "Oranges ekkada unnayi?", answer: "Basket lo unnayi.", options: ["Basket lo", "Fridge lo", "Bag lo"] },
      { q: "Juice chesataniki inka e machine undi?", answer: "Mixer (blender) undi.", options: ["Mixer", "TV", "Fan"] },
      { q: "Vaallu ekkada unnaru?", answer: "Kitchen lo unnaru.", options: ["Kitchen lo", "Bedroom lo", "Garden lo"] },
    ],
  },
  "39-grandpa-in-the-garden.jpg": {
    title: "Grandpa in the Garden",
    questions: [
      { q: "Thatha emi chestunnaru?", answer: "Watering can tho plants ki water postunnaru.", options: ["Plants ki water postunnaru", "Cooking chestunnaru", "Car kadugutunnaru"] },
      { q: "Garden lo e vegetables unnayi?", answer: "Carrots, cabbage, radish and pumpkin unnayi.", options: ["Carrots, cabbage", "Apples, mangoes", "Rice, dal"] },
      { q: "Watering can e colour lo undi?", answer: "Red colour lo undi.", options: ["Red", "Blue", "Green"] },
      { q: "Boy ekkada kurchunnadu?", answer: "House door mundu steps meeda kurchunnadu.", options: ["Steps meeda", "Tree meeda", "Chair meeda"] },
      { q: "Boy ela unnadu?", answer: "Bored ga, sad ga unnadu. Cheeks meeda hands pettukunnadu.", options: ["Sad ga", "Happy ga", "Angry ga"] },
      { q: "Garden lo e small creatures unnayi?", answer: "Bee and snail unnayi.", options: ["Bee and snail", "Fish", "Lion"] },
    ],
  },
  "40-washing-the-car.jpg": {
    title: "Washing the Car",
    questions: [
      { q: "Family emi chestondi?", answer: "Kalisi car wash chestunnaru.", options: ["Car wash chestunnaru", "Picnic ki veltunnaru", "Aadukuntunnaru"] },
      { q: "Car e colour?", answer: "Red colour.", options: ["Red", "Blue", "Yellow"] },
      { q: "Car ni deni tho clean chestunnaru?", answer: "Sponge, soap water tho clean chestunnaru.", options: ["Sponge tho", "Broom tho", "Paper tho"] },
      { q: "Children iddaru emi teesukeltunnaru?", answer: "Soap water bucket teesukeltunnaru.", options: ["Water bucket", "Ball", "School bag"] },
      { q: "Water kosam inka emi undi?", answer: "Pipe (hose) undi.", options: ["Pipe", "Bottle", "Glass"] },
      { q: "Car ni wash chesaka ekkada pedataru?", answer: "Garage lo pedataru.", options: ["Garage lo", "Kitchen lo", "Park lo"] },
    ],
  },
  "41-helping-in-the-kitchen.jpg": {
    title: "Helping in the Kitchen",
    questions: [
      { q: "Amma emi chestondi?", answer: "Stove meeda cooking chestondi, pot lid teestondi.", options: ["Cooking chestondi", "Sleep chestondi", "TV chustondi"] },
      { q: "Green dress girl emi chestondi?", answer: "Plates wash chestondi.", options: ["Plates wash chestondi", "Drawing chestondi", "Dance chestondi"] },
      { q: "Red dress girl emi chestondi?", answer: "Potato peel chestondi.", options: ["Potato peel chestondi", "Plates wash chestondi", "Juice taagutondi"] },
      { q: "Basket lo e vegetables unnayi?", answer: "Corn, beetroot, carrot and potatoes unnayi.", options: ["Corn, carrot, potato", "Apples, grapes", "Biscuits"] },
      { q: "Pot nunchi emi vastondi?", answer: "Hot steam vastondi.", options: ["Steam", "Water", "Smoke"] },
      { q: "Wall pakkana unna white pedda box emiti?", answer: "Fridge.", options: ["Fridge", "TV", "Cupboard"] },
    ],
  },
  "42-family-at-home.jpg": {
    title: "Family at Home",
    questions: [
      { q: "Mom emi chestondi?", answer: "Kitchen lo cookies bake chestondi.", options: ["Cookies chestondi", "Mopping chestondi", "Sleep chestondi"] },
      { q: "Lily emi chestondi?", answer: "Mop tho floor clean chestondi.", options: ["Floor mopping", "Homework", "Cat tho aadutondi"] },
      { q: "Mike emi tintunnadu?", answer: "Pizza tintunnadu. Plate lo salad kuda undi.", options: ["Pizza", "Ice cream", "Rice"] },
      { q: "Emma emi chestondi?", answer: "Book lo rastondi, homework chestondi.", options: ["Homework", "Cooking", "Dance"] },
      { q: "Tom box lo emi undi?", answer: "Cat undi.", options: ["Cat", "Dog", "Toys"] },
      { q: "Dad ekkada kurchunnaru?", answer: "Green sofa meeda kurchunnaru.", options: ["Sofa meeda", "Floor meeda", "Car lo"] },
    ],
  },
  "43-family-evening.jpg": {
    title: "Family Time",
    questions: [
      { q: "Amma emi chestondi?", answer: "Chair lo kurchoni book chaduvutondi.", options: ["Book chaduvutondi", "Cooking chestondi", "Sleep chestondi"] },
      { q: "Nanna and boy emi chestunnaru?", answer: "Table meeda blocks tho tower kadutunnaru.", options: ["Blocks tho aadutunnaru", "TV chustunnaru", "Food tintunnaru"] },
      { q: "Girl chethilo emi undi?", answer: "Teddy bear undi.", options: ["Teddy bear", "Ball", "Book"] },
      { q: "Dog deni tho aadutondi?", answer: "Ball tho aadutondi.", options: ["Ball", "Shoe", "Bone"] },
      { q: "Chinna baby ekkada undi?", answer: "Amma chair pakkana nilabadi undi.", options: ["Amma pakkana", "Sofa meeda", "Bed lo"] },
      { q: "Wall meeda emi unnayi?", answer: "Photo frames, mirrors unnayi.", options: ["Photo frames", "Clocks", "Fans"] },
    ],
  },
  "44-cleaning-the-house.jpg": {
    title: "Cleaning the House",
    questions: [
      { q: "Family emi chestondi?", answer: "Kalisi house clean chestunnaru.", options: ["House clean chestunnaru", "Cooking chestunnaru", "Aadukuntunnaru"] },
      { q: "Amma deni tho clean chestondi?", answer: "Broom tho sweeping chestondi, dustpan lo dust estondi.", options: ["Broom", "Mop", "Spray"] },
      { q: "Nanna emi clean chestunnaru?", answer: "Window glass clean chestunnaru.", options: ["Window", "Floor", "Car"] },
      { q: "Boy emi chestunnadu?", answer: "Mop tho floor clean chestunnadu.", options: ["Mopping", "Sweeping", "Dusting"] },
      { q: "Girl chethilo colourful ga unnadi emiti?", answer: "Feather duster. Dust clean chesataniki.", options: ["Feather duster", "Toy", "Flower"] },
      { q: "Mop kosam water ekkada undi?", answer: "Bucket lo undi.", options: ["Bucket lo", "Glass lo", "Bottle lo"] },
    ],
  },
};

export default PICTURE_DETAILS;