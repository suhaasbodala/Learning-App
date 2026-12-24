/* =========================================================
   SEQUENCING – ideas for stories with your own photos

   Used by "Add photo story". Each step tells which photo to
   take; the same sentence is shown in the finished game.
   To add an idea, copy a block and change the words.
========================================================= */

const SEQUENCING_IDEAS = [
  {
    id: "blocks",
    icon: "🧱",
    title: { en: "Playing with blocks", te: "Blocks tho aata" },
    steps: [
      { en: "I take the blocks.", te: "Nenu blocks teesukunnanu." },
      { en: "I put one block on another.", te: "Oka block meeda inko block pettanu." },
      { en: "The tower is tall.", te: "Tower chala tall ga ayyindi." },
      { en: "The tower falls down.", te: "Tower kinda padipoyindi." },
      { en: "I put the blocks in the box.", te: "Blocks ni box lo pettesanu." },
    ],
  },
  {
    id: "slide",
    icon: "🛝",
    title: { en: "On the slide", te: "Slide meeda aata" },
    steps: [
      { en: "I climb the steps.", te: "Nenu steps ekkanu." },
      { en: "I sit on the top.", te: "Paina kurchunnanu." },
      { en: "I slide down.", te: "Slide meeda nunchi jaaranu." },
      { en: "I reach the ground.", te: "Kindaki vachesanu." },
    ],
  },
  {
    id: "football",
    icon: "⚽",
    title: { en: "Playing football", te: "Football aata" },
    steps: [
      { en: "I put the ball on the ground.", te: "Ball ni ground meeda pettanu." },
      { en: "I run to the ball.", te: "Ball daggaraki parigettanu." },
      { en: "I kick the ball.", te: "Ball ni kick chesanu." },
      { en: "The ball goes far.", te: "Ball dooram vellindi." },
      { en: "I am happy.", te: "Nenu happy ga unnanu." },
    ],
  },
  {
    id: "bubbles",
    icon: "🫧",
    title: { en: "Blowing bubbles", te: "Bubbles aata" },
    steps: [
      { en: "I open the bubble bottle.", te: "Bubble bottle open chesanu." },
      { en: "I dip the stick.", te: "Stick ni lopala munchanu." },
      { en: "I blow.", te: "Nenu oodanu." },
      { en: "The bubbles fly.", te: "Bubbles paiki egirayi." },
      { en: "I pop the bubbles.", te: "Bubbles ni pop chesanu." },
    ],
  },
  {
    id: "cycle",
    icon: "🚲",
    title: { en: "Riding my cycle", te: "Naa cycle ride" },
    steps: [
      { en: "I wear my helmet.", te: "Helmet pettukunnanu." },
      { en: "I sit on the cycle.", te: "Cycle meeda kurchunnanu." },
      { en: "I ride the cycle.", te: "Cycle tokkanu." },
      { en: "I stop the cycle.", te: "Cycle aapanu." },
      { en: "I get down.", te: "Cycle digesanu." },
    ],
  },
  {
    id: "painting",
    icon: "🎨",
    title: { en: "Painting a picture", te: "Painting veddam" },
    steps: [
      { en: "I take a paper.", te: "Oka paper teesukunnanu." },
      { en: "I open the colours.", te: "Colours open chesanu." },
      { en: "I paint the picture.", te: "Picture ki colours vesanu." },
      { en: "I show my picture.", te: "Naa picture chupinchanu." },
      { en: "I wash my hands.", te: "Chethulu kadukkunnanu." },
    ],
  },
  {
    id: "puzzle",
    icon: "🧩",
    title: { en: "Doing a puzzle", te: "Puzzle cheddam" },
    steps: [
      { en: "I open the puzzle box.", te: "Puzzle box open chesanu." },
      { en: "I put the pieces on the floor.", te: "Pieces ni floor meeda pettanu." },
      { en: "I join the pieces.", te: "Pieces ni join chesanu." },
      { en: "The puzzle is ready.", te: "Puzzle ready ayyindi." },
    ],
  },
  {
    id: "boat",
    icon: "⛵",
    title: { en: "My paper boat", te: "Naa paper boat" },
    steps: [
      { en: "I take a paper.", te: "Oka paper teesukunnanu." },
      { en: "I fold the paper.", te: "Paper ni fold chesanu." },
      { en: "The boat is ready.", te: "Boat ready ayyindi." },
      { en: "I put the boat in water.", te: "Boat ni neellalo pettanu." },
    ],
  },
  {
    id: "brushing",
    icon: "🪥",
    title: { en: "Brushing my teeth", te: "Brush cheddam" },
    steps: [
      { en: "I take my brush.", te: "Naa brush teesukunnanu." },
      { en: "I put paste on the brush.", te: "Brush meeda paste pettanu." },
      { en: "I brush my teeth.", te: "Pallu brush chesukunnanu." },
      { en: "I rinse my mouth.", te: "Nenu noru kadukkunnanu." },
      { en: "My teeth are clean.", te: "Naa pallu clean ga unnayi." },
    ],
  },
  {
    id: "banana",
    icon: "🍌",
    title: { en: "Eating a banana", te: "Banana tindam" },
    steps: [
      { en: "I take a banana.", te: "Oka banana teesukunnanu." },
      { en: "I peel the banana.", te: "Banana tokka teesanu." },
      { en: "I eat the banana.", te: "Banana tinnanu." },
      { en: "I put the peel in the dustbin.", te: "Tokka ni dustbin lo vesanu." },
    ],
  },
];

export default SEQUENCING_IDEAS;