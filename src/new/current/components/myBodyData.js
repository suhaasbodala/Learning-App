/* =========================================================
   MY BODY (EVS) – names and places of the body parts

   one / many: the name (the same in English and in Tenglish)
   at:    where the arrow of Level 2 points
   from:  where that arrow begins
   touch: the places that are correct in Level 3
          [middle x, middle y, half width, half height]
   near:  parts that could be mixed up; they never come as
          options in the same question
   The numbers are places on my-body.jpg (408 wide, 857 high).
========================================================= */

export const BODY_WIDTH = 408;
export const BODY_HEIGHT = 857;
export const FACE_HEIGHT = 316; // the big view for the parts of the face

const FACE = ["head", "hair", "eye", "ear", "nose", "mouth", "neck"];
const ARM = ["hand", "elbow", "fingers", "shoulder"];
const LEG = ["leg", "knee", "foot", "toes"];

export const PARTS = [
  {
    id: "head", one: "Head", many: "Head",
    face: true, near: FACE, touch: [[204, 148, 128, 142]],
  },
  {
    id: "hair", one: "Hair", many: "Hair",
    face: true, near: ["head"], from: [40, 26], at: [128, 68],
    touch: [[204, 62, 122, 58], [104, 128, 24, 42], [304, 128, 24, 42]],
  },
  {
    id: "eye", one: "Eye", many: "Eyes",
    face: true, near: ["head"], from: [30, 120], at: [136, 170],
    touch: [[156, 172, 26, 26], [251, 172, 26, 26]],
  },
  {
    id: "ear", one: "Ear", many: "Ears",
    face: true, near: ["head"], from: [16, 262], at: [84, 204],
    touch: [[95, 194, 25, 36], [313, 194, 25, 36]],
  },
  {
    id: "nose", one: "Nose", many: "Nose",
    face: true, near: ["head"], from: [372, 262], at: [216, 204],
    touch: [[202, 199, 22, 22]],
  },
  {
    id: "mouth", one: "Mouth", many: "Mouth",
    face: true, near: ["head"], from: [40, 290], at: [170, 240],
    touch: [[204, 238, 48, 24]],
  },
  {
    id: "neck", one: "Neck", many: "Neck",
    face: true, near: ["head", "shoulder", "chest"], from: [330, 266], at: [216, 294],
    touch: [[204, 293, 36, 17]],
  },
  {
    id: "shoulder", one: "Shoulder", many: "Shoulders",
    near: ["neck", "chest", ...ARM], from: [390, 262], at: [296, 334],
    touch: [[112, 336, 34, 32], [296, 336, 34, 32]],
  },
  {
    id: "chest", one: "Chest", many: "Chest",
    near: ["stomach", "neck", "shoulder"], from: [24, 300], at: [196, 368],
    touch: [[204, 366, 66, 44]],
  },
  {
    id: "stomach", one: "Stomach", many: "Stomach",
    near: ["chest"], from: [16, 390], at: [196, 470],
    touch: [[204, 466, 74, 52]],
  },
  {
    id: "elbow", one: "Elbow", many: "Elbows",
    near: ARM, from: [396, 366], at: [334, 428],
    touch: [[84, 432, 32, 28], [324, 432, 32, 28]],
  },
  {
    id: "hand", one: "Hand", many: "Hands",
    near: ARM, from: [392, 424], at: [352, 492],
    // the whole arm is also "cheyyi"
    touch: [[50, 508, 46, 50], [358, 508, 46, 50], [80, 440, 40, 58], [328, 440, 40, 58]],
  },
  {
    id: "fingers", one: "Fingers", many: "Fingers",
    near: [...ARM, "toes"], from: [340, 640], at: [366, 556],
    touch: [[40, 532, 40, 30], [368, 532, 40, 30], [18, 494, 18, 14], [390, 494, 18, 14]],
  },
  {
    id: "leg", one: "Leg", many: "Legs",
    near: LEG, from: [24, 660], at: [146, 726],
    // also the thigh and the foot
    touch: [
      [152, 708, 36, 86], [256, 708, 36, 86], [158, 590, 46, 56], [250, 590, 46, 56],
      [128, 810, 52, 38], [280, 810, 52, 38],
    ],
  },
  {
    id: "knee", one: "Knee", many: "Knees",
    near: LEG, from: [376, 610], at: [268, 664],
    touch: [[150, 664, 32, 30], [258, 664, 32, 30]],
  },
  {
    id: "foot", one: "Foot", many: "Feet",
    near: LEG, from: [390, 726], at: [282, 800],
    touch: [[128, 810, 52, 38], [280, 810, 52, 38]],
  },
  {
    id: "toes", one: "Toes", many: "Toes",
    near: [...LEG, "fingers"], from: [392, 772], at: [322, 828],
    touch: [[104, 828, 32, 24], [304, 828, 32, 24]],
  },
];

// Level 1: the pictures of my-body-parts.jpg, in the order of the file
export const PICTURES = ["head", "eye", "ear", "nose", "mouth", "hand", "leg", "foot"];
export const PICTURE_WIDTH = 720;
export const PICTURE_HEIGHT = 560;