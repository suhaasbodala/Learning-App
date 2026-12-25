/* =========================================================
   SPEECH THERAPY – pictures with words
   Used by Action Words (Father, Mother) and by the pages
   Which, What, Who and Body Parts.

   Every sheet is ONE picture file in src/assets/action-words
   with many pictures in it:
     sheet(file name without .jpg, width, height, [
       [words, x, y, width, height of the picture], ...
     ])
   A word between * * is shown in colour.
   To change the words, change only the text in " ".
========================================================= */

const sheet = (file, sheetWidth, sheetHeight, pictures) =>
  pictures.map(([label, x, y, width, height]) => ({
    label,
    file,
    sheetWidth,
    sheetHeight,
    x,
    y,
    width,
    height,
  }));

const FATHER = sheet("father", 3019, 1600, [
  ["Father is reading the newspaper", 2, 2, 639, 796],
  ["Father is getting vegetables", 645, 2, 708, 796],
  ["Father is driving the kids on the bike", 1357, 2, 707, 796],
  ["Father is arranging things in the house", 2068, 2, 699, 796],
  ["Father is buying at the store", 2, 802, 927, 796],
  ["Father is working on the laptop", 933, 802, 1033, 796],
  ["Father is answering the phone", 1970, 802, 1047, 796],
]);

const MOTHER = sheet("mother", 3297, 1600, [
  ["Mother is cooking", 2, 2, 844, 796],
  ["Mother is bathing the baby", 850, 2, 834, 796],
  ["Mother is putting the dress", 1688, 2, 826, 796],
  ["Mother is feeding the child", 2518, 2, 777, 796],
  ["Mother is packing the bag", 2, 802, 822, 796],
  ["Mother is cleaning the house", 828, 802, 817, 796],
  ["Mother is cutting the vegetables", 1649, 802, 813, 796],
  ["Mother is packing the toys", 2466, 802, 749, 796],
]);

const WHICH_ANIMAL = sheet("which-animal", 2474, 1600, [
  ["Dog", 2, 2, 564, 796],
  ["Rabbit", 570, 2, 635, 796],
  ["Goat", 1209, 2, 638, 796],
  ["Parrot", 1851, 2, 621, 796],
  ["Cow", 2, 802, 551, 796],
  ["Hen", 557, 802, 631, 796],
  ["Tortoise", 1192, 802, 629, 796],
  ["Cat", 1825, 802, 612, 796],
]);

const WHICH_VEHICLE = sheet("which-vehicle", 3320, 1600, [
  ["Cycle", 2, 2, 632, 796],
  ["Car", 638, 2, 763, 796],
  ["Bike", 1405, 2, 751, 796],
  ["Scooter", 2160, 2, 753, 796],
  ["Auto rickshaw", 2, 802, 726, 796],
  ["Train", 732, 802, 860, 796],
  ["Bus", 1596, 802, 844, 796],
  ["Boat", 2444, 802, 874, 796],
]);

const WHAT_EATING = sheet("what-eating", 3181, 1600, [
  ["Rice and curry", 2, 2, 805, 796],
  ["Chapati and curry", 811, 2, 806, 796],
  ["Fried rice and chicken", 1621, 2, 830, 796],
  ["Noodles and sandwich", 2455, 2, 724, 796],
  ["Pizza", 2, 802, 743, 796],
  ["Ice cream and cake", 749, 802, 727, 796],
  ["Dosa", 1480, 802, 729, 796],
  ["Idli", 2213, 802, 664, 796],
]);

const WHAT_CARRYING = sheet("what-carrying", 2695, 1200, [
  ["She is holding a doll", 2, 2, 1411, 596],
  ["She is using a knife to cut vegetables", 1417, 2, 1276, 596],
  ["He is carrying a basket, lunch box and water bottle", 2, 602, 1351, 596],
  ["He is carrying balloons and a gift", 1357, 602, 1223, 596],
]);

const WHO_1 = sheet("who-1", 2988, 1600, [
  ["*Doctor* checks patients", 2, 2, 732, 796],
  ["*Police* catches the thief", 738, 2, 729, 796],
  ["*Teacher* teaches students", 1471, 2, 712, 796],
  ["*Farmer* grows crops", 2187, 2, 665, 796],
  ["*Driver* drives the vehicle", 2, 802, 744, 796],
  ["*Nurse* cares for patients", 750, 802, 754, 796],
  ["*Scientist* does experiments", 1508, 802, 761, 796],
  ["*Firefighter* puts out fires", 2273, 802, 713, 796],
]);

const WHO_2 = sheet("who-2", 2899, 1600, [
  ["*Postman* delivers letters", 2, 2, 670, 796],
  ["*Chef* cooks food", 676, 2, 714, 796],
  ["*Singer* sings songs", 1394, 2, 710, 796],
  ["*Carpenter* works with wood", 2108, 2, 729, 796],
  ["*Tailor* stitches clothes", 2, 802, 684, 796],
  ["*Pilot* flies the airplane", 690, 802, 732, 796],
  ["*Photographer* takes photos", 1426, 802, 731, 796],
  ["*Librarian* manages books", 2161, 802, 736, 796],
]);

const BODY_1 = sheet("body-1", 3704, 1600, [
  ["She is combing her *hair*", 2, 2, 992, 796],
  ["He is shaving his *beard*", 998, 2, 978, 796],
  ["He is applying cream on his *face*", 1980, 2, 943, 796],
  ["He is tying the hood on his *head*", 2927, 2, 775, 796],
  ["She is putting a necklace on her *neck*", 2, 802, 968, 796],
  ["She is wearing a watch on her *wrist*", 974, 802, 958, 796],
  ["She is wearing a scarf on her *neck*", 1936, 802, 919, 796],
  ["She is wearing a bag on her *shoulders*", 2859, 802, 781, 796],
]);

const BODY_2 = sheet("body-2", 3847, 1600, [
  ["Boy is putting spectacles on his *eyes*", 2, 2, 928, 796],
  ["Girl is putting an earring on her *ear*", 934, 2, 959, 796],
  ["Mummy is putting lipstick on her *lips*", 1897, 2, 981, 796],
  ["Mummy is putting bangles on her *hand*", 2882, 2, 963, 796],
  ["Boy is putting a cap on his *head*", 2, 802, 881, 796],
  ["Boy is putting a belt on his *waist*", 887, 802, 924, 796],
  ["Girl is putting nail polish on her *nails*", 1815, 802, 947, 796],
  ["Boy is putting shoes on his *feet*", 2766, 802, 934, 796],
]);

// shape = width / height of the space for one picture
const SPEECH_PICTURES = {
  father: { title: "Father at Work", sections: [{ items: FATHER }] },
  mother: { title: "Mother at Work", sections: [{ items: MOTHER }] },
  which: {
    title: "Which",
    sections: [
      { heading: "Which animal is this?", items: WHICH_ANIMAL, shape: 0.8 },
      { heading: "Which vehicle are they using?", items: WHICH_VEHICLE },
    ],
  },
  what: {
    title: "What",
    sections: [
      { heading: "What are they eating?", items: WHAT_EATING },
      { heading: "What is she / he carrying?", items: WHAT_CARRYING, shape: 2.2, wide: true },
    ],
  },
  who: {
    title: "Who",
    sections: [{ heading: "Who are they?", items: [...WHO_1, ...WHO_2], shape: 0.9 }],
  },
  body: {
    title: "Body Parts",
    sections: [{ items: [...BODY_1, ...BODY_2], shape: 1.2 }],
  },
};

export default SPEECH_PICTURES;