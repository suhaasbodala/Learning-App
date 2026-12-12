/* =========================================================
   YES / NO – QUESTIONS in English and Telugu (Tenglish)

   Pictures are in:  src/assets/yes-no/
   Use the exact file name. answer: "yes" or "no".
   en / te: the question (q) and the full sentence shown after
   a right answer (say), in English and in Tenglish.
   Pictures without an entry here are not shown.

   For now only the simple questions are shown:
   "Is this a ___?" and colour questions.

   To add one: put the picture in src/assets/yes-no and add:
   "21-dog.jpg": {
     answer: "yes",
     en: { q: "Is this a dog?", say: "Yes, this is a dog." },
     te: { q: "Picture lo dog unda?", say: "Avunu, picture lo dog undi." },
   },
========================================================= */

const YES_NO_QUESTIONS = {
  "s01-ball.jpg": {
    answer: "yes",
    en: { q: "Is this a ball?", say: "Yes, this is a ball." },
    te: { q: "Picture lo ball unda?", say: "Avunu, picture lo ball undi." },
  },
  "s02-banana.jpg": {
    answer: "yes",
    en: { q: "Is this banana yellow?", say: "Yes, the banana is yellow." },
    te: { q: "This banana yellow colour lo unda?", say: "Avunu, banana yellow colour lo undi." },
  },
  "s03-cat.jpg": {
    answer: "no",
    en: { q: "Is this a dog?", say: "No, this is a cat." },
    te: { q: "Picture lo dog unda?", say: "Kaadu, picture lo cat undi." },
  },
  "s04-dog.jpg": {
    answer: "yes",
    en: { q: "Is this a dog?", say: "Yes, this is a dog." },
    te: { q: "Picture lo dog unda?", say: "Avunu, picture lo dog undi." },
  },
  "s05-boy.jpg": {
    answer: "yes",
    en: { q: "Is this a boy?", say: "Yes, this is a boy." },
    te: { q: "Picture lo boy unnada?", say: "Avunu, picture lo boy unnadu." },
  },
  "s06-girl.jpg": {
    answer: "no",
    en: { q: "Is this a boy?", say: "No, this is a girl." },
    te: { q: "Picture lo boy unnada?", say: "Kaadu, picture lo girl undi." },
  },
  "s07-orange.jpg": {
    answer: "no",
    en: { q: "Is this an apple?", say: "No, this is an orange." },
    te: { q: "Picture lo apple unda?", say: "Kaadu, picture lo orange undi." },
  },
  // uses the apple photo that is already in the folder
  "07-apple.jpg": {
    answer: "no",
    en: { q: "Is this apple green?", say: "No, the apple is red." },
    te: { q: "This apple green colour lo unda?", say: "Kaadu, apple red colour lo undi." },
  },
  "s09-leaf.jpg": {
    answer: "yes",
    en: { q: "Is this leaf green?", say: "Yes, the leaf is green." },
    te: { q: "This leaf green colour lo unda?", say: "Avunu, leaf green colour lo undi." },
  },
  "s10-flower.jpg": {
    answer: "no",
    en: { q: "Is this flower pink?", say: "No, the flower is yellow." },
    te: { q: "This flower pink colour lo unda?", say: "Kaadu, flower yellow colour lo undi." },
  },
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