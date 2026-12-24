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
];

export default SEQUENCING_STORIES;