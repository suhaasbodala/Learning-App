/* =========================================================
   QUESTION PAPER – the pictures of src/assets/action-words/
   question-paper.jpg (taken from the paper MATHS-P02)

   at      – place in the file: x, y, width, height
   name    – [one, many]; "many: true" when the picture shows many
   colour  – the colour that is asked ("… red color lo undhi")
   others  – colours that must not be asked, because they are
             almost right
   size    – may be used in ascending / descending order
========================================================= */

export const SHEET = { file: "question-paper", sheetWidth: 2491, sheetHeight: 2697 };

export const PICTURES = [
  { name: ["chocolate", "chocolates"], at: [2, 2, 392, 480], size: true, kind: "food" },
  { name: ["eraser", "erasers"], at: [970, 2284, 480, 310], size: true, kind: "thing", colour: "blue", others: ["white"] },
  { name: ["biscuit", "biscuits"], at: [398, 2, 480, 480], size: true, kind: "food" },
  { name: ["sharpener", "sharpeners"], at: [486, 970, 480, 457], size: true, kind: "thing", colour: "blue" },
  { name: ["chips packet", "chips packets"], at: [882, 2, 351, 480], size: true, kind: "food" },
  { name: ["pen", "pens"], at: [1237, 2, 49, 480], size: true, kind: "thing", colour: "blue" },
  { name: ["orange", "oranges"], at: [1290, 2, 478, 480], size: true, kind: "fruit" },
  { name: ["car", "cars"], at: [1454, 2284, 480, 234], size: true, kind: "vehicle", colour: "red", others: ["brown"] },
  { name: ["jar", "jars"], at: [1772, 2, 266, 480], size: true, kind: "thing" },
  { name: ["apple", "apples"], at: [2042, 2, 447, 480], size: true, kind: "fruit", colour: "red" },
  { name: ["dog", "dogs"], at: [1454, 970, 480, 411], kind: "animal", colour: "black" },
  { name: ["clock", "clocks"], at: [1938, 2284, 223, 191], kind: "thing" },
  { name: ["cup", "cups"], at: [1938, 970, 480, 411], kind: "thing", colour: "white" },
  { name: ["elephant", "elephants"], at: [2, 1454, 480, 411], kind: "animal" },
  { name: ["sock", "socks"], at: [486, 1454, 480, 411], many: true, kind: "thing", colour: "red", others: ["brown", "pink"] },
  { name: ["fish", "fish"], at: [970, 1454, 480, 411], kind: "animal", colour: "yellow", others: ["orange"] },
  { name: ["carrot", "carrots"], at: [2, 486, 480, 480], many: true, kind: "vegetable", colour: "orange", others: ["red"] },
  { name: ["banana", "bananas"], at: [486, 486, 480, 480], many: true, kind: "fruit", colour: "yellow" },
  { name: ["lemon", "lemons"], at: [970, 486, 480, 480], kind: "fruit", colour: "yellow" },
  { name: ["umbrella", "umbrellas"], at: [1454, 1454, 480, 411], kind: "thing", colour: "red", others: ["white", "pink"] },
  { name: ["cat", "cats"], at: [1938, 1454, 480, 411], kind: "animal" },
  { name: ["tomato", "tomatoes"], at: [1454, 486, 480, 480], many: true, kind: "vegetable", colour: "red" },
  { name: ["bag", "bags"], at: [2, 1869, 480, 411], kind: "thing", colour: "brown", others: ["red"] },
  { name: ["shoe", "shoes"], at: [486, 1869, 480, 411], many: true, kind: "thing", colour: "brown", others: ["orange", "red"] },
  { name: ["ball", "balls"], at: [970, 1869, 480, 411], kind: "thing", colour: "green", others: ["yellow"] },
  { name: ["potato", "potatoes"], at: [1938, 486, 480, 480], many: true, kind: "vegetable" },
  { name: ["apple", "apples"], at: [1454, 1869, 480, 411], kind: "fruit", colour: "green" },
  { name: ["brinjal", "brinjals"], at: [2, 970, 480, 480], kind: "vegetable" },
  { name: ["bus", "buses"], at: [970, 970, 480, 412], kind: "vehicle", colour: "yellow", others: ["orange", "black"] },
  { name: ["buffalo", "buffaloes"], at: [1938, 1869, 480, 411], kind: "animal" },
  { name: ["bucket", "buckets"], at: [2, 2284, 480, 411], kind: "thing", colour: "yellow", others: ["orange"] },
  { name: ["aeroplane", "aeroplanes"], at: [486, 2284, 480, 327], kind: "vehicle", colour: "white" },
].map(({ at: [x, y, width, height], ...rest }) => ({
  ...rest,
  picture: { kind: "sheet", ...SHEET, x, y, width, height },
}));