/* =========================================================
   YES / NO – QUESTIONS (Tenglish)

   Pictures are in:  src/assets/yes-no/
   Use the exact file name. answer: "yes" or "no".
   "say" is shown (and is the full sentence) after a right answer.
   Pictures without an entry here are not shown.

   For now only the simple questions (s01 … s10 and the apple) are shown:
   "Is this a ___?" and colour questions.

   To add one: put the picture in src/assets/yes-no and add a line:
   "21-dog.jpg": { q: "Idi dog aa?", answer: "yes", say: "Avunu, idi dog." },
========================================================= */

const YES_NO_QUESTIONS = {
  "s01-ball.jpg": { q: "Idi ball aa?", answer: "yes", say: "Avunu, idi ball." },
  "s02-banana.jpg": { q: "This banana yellow colour lo unda?", answer: "yes", say: "Avunu, banana yellow colour lo undi." },
  "s03-cat.jpg": { q: "Idi dog aa?", answer: "no", say: "Kadu, idi cat." },
  "s04-dog.jpg": { q: "Idi dog aa?", answer: "yes", say: "Avunu, idi dog." },
  "s05-boy.jpg": { q: "Idi boy aa?", answer: "yes", say: "Avunu, idi boy." },
  "s06-girl.jpg": { q: "Idi boy aa?", answer: "no", say: "Kadu, idi girl." },
  "s07-orange.jpg": { q: "Idi apple aa?", answer: "no", say: "Kadu, idi orange." },
  // uses the apple photo that is already in the folder
  "07-apple.jpg": { q: "This apple green colour lo unda?", answer: "no", say: "Kadu, apple red colour lo undi." },
  "s09-leaf.jpg": { q: "This leaf green colour lo unda?", answer: "yes", say: "Avunu, leaf green colour lo undi." },
  "s10-flower.jpg": { q: "This flower pink colour lo unda?", answer: "no", say: "Kadu, flower yellow colour lo undi." },
};

/* ---------------------------------------------------------
   Harder questions for the older pictures (01 … 20).
   Not shown for now. To bring them back, move these lines
   up into YES_NO_QUESTIONS.
--------------------------------------------------------- */
// eslint-disable-next-line no-unused-vars
const MORE_QUESTIONS = {
  "01-boy-eating.jpg": { q: "This boy tintunnada?", answer: "yes", say: "Avunu, this boy noodles tintunnadu." },
  "02-shirt.jpg": { q: "This shirt ki buttons unnaya?", answer: "yes", say: "Avunu, this shirt ki buttons unnayi." },
  "03-boy-jumping.jpg": { q: "This boy jump chestunnada?", answer: "yes", say: "Avunu, this boy jump chestunnadu." },
  "04-wheel.jpg": { q: "This wheel circle shape lo unda?", answer: "yes", say: "Avunu, wheel circle shape lo undi." },
  "05-spoon.jpg": { q: "Idi watch aa?", answer: "no", say: "Kadu, idi spoon." },
  "06-bicycle.jpg": { q: "This cycle ki buttons unnaya?", answer: "no", say: "Kadu, cycle ki buttons levu. Wheels unnayi." },
  "07-apple.jpg": { q: "Apple ki door unda?", answer: "no", say: "Kadu, apple ki door ledu." },
  "08-boy-drinking.jpg": { q: "This boy dance chestunnada?", answer: "no", say: "Kadu, this boy water taagutunnadu." },
  "09-car.jpg": { q: "Idi car aa?", answer: "yes", say: "Avunu, idi red car." },
  "10-chocolate.jpg": { q: "Idi spoon aa?", answer: "no", say: "Kadu, idi chocolate." },
  "11-girl-sleeping.jpg": { q: "This girl sleep chestonda?", answer: "yes", say: "Avunu, this girl sleep chestondi." },
  "12-honeybee.jpg": { q: "This honeybee ki wings unnaya?", answer: "yes", say: "Avunu, honeybee ki wings unnayi." },
  "13-scissors.jpg": { q: "Deenitho paper cut chestama?", answer: "yes", say: "Avunu, scissors tho paper cut chestamu." },
  "14-hat.jpg": { q: "Hat ni feet ki vesukuntama?", answer: "no", say: "Kadu, hat ni head ki pettukuntamu." },
  "15-rat.jpg": { q: "This rat box lo unda?", answer: "no", say: "Kadu, rat box lo ledu." },
  "16-bread.jpg": { q: "Idi bread aa?", answer: "yes", say: "Avunu, idi bread." },
  "17-capsicum.jpg": { q: "This capsicum green colour lo unda?", answer: "yes", say: "Avunu, capsicum green colour lo undi." },
  "18-bus.jpg": { q: "Idi vehicle aa?", answer: "yes", say: "Avunu, bus oka vehicle." },
  "19-sofa.jpg": { q: "Idi furniture aa?", answer: "yes", say: "Avunu, sofa oka furniture." },
  "20-girl-dancing.jpg": { q: "This girl clap chestonda?", answer: "no", say: "Kadu, this girl dance chestondi." },
};

export default YES_NO_QUESTIONS;