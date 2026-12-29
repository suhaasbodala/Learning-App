/* =========================================================
   SPEECH THERAPY – pictures with words
   Used by Action Words (Father, Mother, Playing) and by the
   pages Which, What, Who, Where, Body Parts, Gender,
   Opposites, Why, How, Prepositions,
   Singular & Plural and Comparison.

   Every sheet is ONE picture file in src/assets/action-words
   with many pictures in it:
     sheet(file name without .jpg, width, height, [
       [words, x, y, width, height of the picture], ...
     ])
   After the height there can be one more thing:
     "text"       – the answer (shown by "Show answers")
     ["…", "…"]   – questions to talk about the picture
   A word between * * is shown in colour.
   To change the words, change only the text in " ".
========================================================= */

const sheet = (file, sheetWidth, sheetHeight, pictures) =>
  pictures.map(([label, x, y, width, height, more]) => ({
    label,
    answer: typeof more === "string" ? more : undefined,
    questions: Array.isArray(more) ? more : undefined,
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

const WHICH_COLOUR = sheet("which-colour", 2685, 1600, [
  ["She is wearing a *yellow* dress", 2, 2, 693, 796],
  ["She is wearing a *pink* dress", 699, 2, 678, 796],
  ["She is wearing a *blue* dress", 1381, 2, 687, 796],
  ["She is wearing a *purple* dress", 2072, 2, 611, 796],
  ["He is wearing a *maroon* t-shirt", 2, 802, 611, 796],
  ["He is wearing a *green* t-shirt", 617, 802, 605, 796],
  ["He is wearing a *dark blue* t-shirt", 1226, 802, 605, 796],
  ["He is wearing a *red* t-shirt", 1835, 802, 535, 796],
]);

const PLAYING_1 = sheet("playing-1", 3454, 1600, [
  ["Playing with Legos", 2, 2, 897, 796],
  ["Playing with a doll house", 903, 2, 883, 796],
  ["Playing with a kitchen set", 1790, 2, 795, 796],
  ["Playing with cars", 2589, 2, 863, 796],
  ["Playing with balloons", 2, 802, 832, 796],
  ["Playing with bubbles", 838, 802, 765, 796],
]);

const PLAYING_2 = sheet("playing-2", 3728, 1600, [
  ["Playing cricket", 2, 2, 931, 796],
  ["Playing with building blocks", 937, 2, 899, 796],
  ["Playing hide and seek", 1840, 2, 991, 796],
  ["Running", 2835, 2, 891, 796],
  ["Playing with a doll set", 2, 802, 855, 796],
  ["Dancing", 861, 802, 877, 796],
]);

const GENDER = sheet("gender-2", 3603, 1920, [
  ["Boy – *Male*", 2, 2, 812, 636],
  ["Grandmother – *Female*", 818, 2, 840, 636],
  ["Man – *Male*", 1662, 2, 846, 636],
  ["Girl – *Female*", 2512, 2, 746, 636],
  ["Girl – *Female*", 2, 642, 878, 636],
  ["Grandfather – *Male*", 884, 642, 922, 636],
  ["Woman – *Female*", 1810, 642, 920, 636],
  ["Boy – *Male*", 2734, 642, 867, 636],
  ["Baby boy – *Male*", 2, 1282, 862, 636],
  ["Girl – *Female*", 868, 1282, 898, 636],
  ["Man – *Male*", 1770, 1282, 903, 636],
  ["Grandmother – *Female*", 2677, 1282, 822, 636],
]);

const WHERE_ROOMS = sheet("where-rooms", 2809, 1600, [
  ["They are in the *dining room*", 2, 2, 1394, 796],
  ["She is in the *kitchen*", 1400, 2, 1272, 796],
  ["They are in the *bathroom*", 2, 802, 1444, 796],
  ["They are in the *living room* (hall)", 1450, 802, 1357, 796],
]);

const WHERE_HE = sheet("where-he", 3362, 1600, [
  ["He is near the *beach*", 2, 2, 763, 796],
  ["He is near the *railway station*", 769, 2, 809, 796],
  ["He is near the *hospital*", 1582, 2, 831, 796],
  ["He is near the *school*", 2417, 2, 838, 796],
  ["He is near the *park*", 2, 802, 790, 796],
  ["He is near the *market*", 796, 802, 856, 796],
  ["He is near the *library*", 1656, 802, 842, 796],
  ["He is near the *temple*", 2502, 802, 858, 796],
]);

const WHERE_SHE = sheet("where-she", 3206, 1600, [
  ["She is near the *circus*", 2, 2, 830, 796],
  ["She is near the *bakery*", 836, 2, 828, 796],
  ["She is near the *mall*", 1668, 2, 857, 796],
  ["She is near the *hotel*", 2529, 2, 675, 796],
  ["She is near the *airport*", 2, 802, 808, 796],
  ["She is near the *zoo*", 814, 802, 824, 796],
  ["She is near the *pet shop*", 1642, 802, 807, 796],
  ["She is near the *bus stop*", 2453, 802, 726, 796],
]);

const OPPOSITES_1 = sheet("opposites-1", 4017, 2560, [
  ["Big", 2, 2, 699, 636],
  ["Small", 705, 2, 691, 636],
  ["Happy", 1400, 2, 648, 636],
  ["Sad", 2052, 2, 578, 636],
  ["Up", 2, 642, 628, 636],
  ["Down", 634, 642, 536, 636],
  ["Open", 1174, 642, 750, 636],
  ["Closed", 1928, 642, 651, 636],
  ["Full", 2, 1282, 641, 636],
  ["Empty", 647, 1282, 604, 636],
  ["Wet", 1255, 1282, 694, 636],
  ["Dry", 1953, 1282, 543, 636],
  ["Many", 2, 1922, 1003, 636],
  ["One", 1009, 1922, 874, 636],
  ["Fast", 1887, 1922, 1083, 636],
  ["Slow", 2974, 1922, 1041, 636],
]);

const OPPOSITES_2 = sheet("opposites-2", 3619, 1536, [
  ["Hot", 2, 2, 730, 379],
  ["Cold", 737, 2, 777, 379],
  ["Hard", 1518, 2, 790, 379],
  ["Easy", 2313, 2, 824, 379],
  ["Clean", 2, 386, 734, 379],
  ["Dirty", 741, 386, 807, 379],
  ["Heavy", 1553, 386, 783, 379],
  ["Light", 2340, 386, 826, 379],
  ["Early", 2, 770, 778, 379],
  ["Late", 785, 770, 823, 379],
  ["More", 1612, 770, 832, 379],
  ["Less", 2449, 770, 838, 379],
  ["Near", 2, 1154, 850, 379],
  ["Far", 857, 1154, 907, 379],
  ["Yes", 1769, 1154, 925, 379],
  ["No", 2699, 1154, 918, 379],
]);

const OPPOSITES_3 = sheet("opposites-3", 4315, 2560, [
  ["Up", 2, 2, 858, 636],
  ["Down", 864, 2, 881, 636],
  ["Open", 1749, 2, 832, 636],
  ["Close", 2585, 2, 755, 636],
  ["Cold", 2, 642, 934, 636],
  ["Hot", 940, 642, 956, 636],
  ["Fast", 1900, 642, 956, 636],
  ["Slow", 2860, 642, 842, 636],
  ["Clean", 2, 1282, 1111, 636],
  ["Dirty", 1117, 1282, 1056, 636],
  ["Empty", 2177, 1282, 1076, 636],
  ["Full", 3257, 1282, 1056, 636],
  ["Loud", 2, 1922, 801, 636],
  ["Quiet", 807, 1922, 782, 636],
  ["Tall", 1593, 1922, 872, 636],
  ["Short", 2469, 1922, 880, 636],
]);

const WHY_1 = sheet("why-1", 3172, 1240, [
  ["Why is he washing his hands?", 2, 2, 812, 616, "To keep his hands clean and to stay healthy"],
  ["Why is she locking the door?", 818, 2, 740, 616, "To keep the home safe"],
  ["Why is he wearing a helmet?", 1562, 2, 732, 616, "To protect his head while riding a bicycle"],
  ["Why is she holding an umbrella?", 2298, 2, 737, 616, "To protect herself from the rain"],
  ["Why is he drinking water?", 2, 622, 795, 616, "To stay hydrated and healthy"],
  ["Why is she studying?", 801, 622, 794, 616, "To learn new things and do well in exams"],
  ["Why is he wearing shoes?", 1599, 622, 775, 616, "To protect his feet from dirt and injuries"],
  ["Why is she brushing her teeth?", 2378, 622, 792, 616, "To keep her teeth clean and strong"],
]);

const WHY_2 = sheet("why-2", 2981, 1240, [
  ["Why is the teacher scolding the boy?", 2, 2, 722, 616, "To correct his mistake and help him improve"],
  ["Why is the boy showing his book?", 728, 2, 718, 616, "To show his good work and make his teacher happy"],
  ["Why is the doctor giving an injection?", 1450, 2, 717, 616, "To treat the boy and make him healthy"],
  ["Why is the police arresting the man?", 2171, 2, 674, 616, "Because he has broken the law"],
  ["Why is the ambulance taking the person?", 2, 622, 747, 616, "To take him to the hospital for treatment"],
  ["Why is the firefighter putting out the fire?", 753, 622, 753, 616, "To stop the fire and keep people safe"],
  ["Why is the mother feeding the girl?", 1510, 622, 749, 616, "To make her strong and healthy"],
  ["Why is the worker digging the road?", 2263, 622, 716, 616, "To repair the road and make it safe"],
]);

const WHY_3 = sheet("why-3", 3220, 1240, [
  ["Why is he writing?", 2, 2, 811, 616, "To learn and do well in school"],
  ["Why is she wearing a seat belt?", 817, 2, 827, 616, "To stay safe while riding in a car"],
  ["Why is he drinking milk?", 1648, 2, 831, 616, "To grow strong and healthy"],
  ["Why is she using the dustbin?", 2483, 2, 735, 616, "To keep the surroundings clean and healthy"],
  ["Why is he using a tissue?", 2, 622, 786, 616, "To cover his mouth and stop germs from spreading"],
  ["Why is she putting sunscreen?", 792, 622, 800, 616, "To protect her skin from the sun"],
  ["Why is he wearing a jacket?", 1596, 622, 794, 616, "To keep himself warm in cold weather"],
  ["Why is she watering the plants?", 2394, 622, 698, 616, "To help the plants grow and stay healthy"],
]);

const WHY_4 = sheet("why-4", 4264, 1240, [
  ["Why is he locking the door?", 2, 2, 578, 616, "To keep the house safe"],
  ["Why are we putting things in the fridge?", 584, 2, 662, 616, "To keep the food fresh"],
  ["Why are we walking on the footpath?", 1250, 2, 652, 616, "To stay safe from the vehicles"],
  ["Why are we waiting at the bus stop?", 1906, 2, 789, 616, "Because the bus stops there"],
  ["Why do we have to wash our hands?", 2, 622, 1046, 616, "To remove the germs"],
  ["Why should we not eat junk food?", 1052, 622, 1088, 616, "Because it is not good for our health"],
  ["Why do we use a raincoat and umbrella?", 2144, 622, 1004, 616, "To stay dry in the rain"],
  ["Why do we wear a seat belt in the car?", 3152, 622, 1110, 616, "To stay safe"],
]);

const WHY_5 = sheet("why-5", 3574, 1240, [
  ["Why do we wear a helmet while riding?", 2, 2, 902, 616, "To protect our head"],
  ["Why do we turn off the lights when we leave the room?", 908, 2, 971, 616, "To save electricity"],
  ["Why do we keep our classroom clean?", 1883, 2, 939, 616, "To stay healthy and study happily"],
  ["Why do we use a tissue when we sneeze?", 2826, 2, 746, 616, "To stop germs from spreading"],
  ["Why do we water the plants?", 2, 622, 791, 616, "To help the plants grow"],
  ["Why do we wear warm clothes in winter?", 797, 622, 825, 616, "To keep our body warm"],
  ["Why do we do our homework?", 1626, 622, 855, 616, "To learn and remember our lessons"],
  ["Why do we wear a seat belt?", 2485, 622, 729, 616, "To stay safe in the car"],
]);

const WHY_6 = sheet("why-6", 3948, 1240, [
  ["Why do we brush our teeth every day?", 2, 2, 1077, 616, "To keep our teeth clean and strong"],
  ["Why do we wear sunscreen outside?", 1083, 2, 1038, 616, "To protect our skin from the sun"],
  ["Why do we use umbrellas in the rain?", 2125, 2, 975, 616, "To stay dry"],
  ["Why do we say \"thank you\"?", 3104, 2, 842, 616, "To show that we are happy for the help or gift"],
  ["Why do we keep our surroundings clean?", 2, 622, 770, 616, "To stay healthy"],
  ["Why do we eat fruits and vegetables?", 776, 622, 829, 616, "To become strong and healthy"],
  ["Why do we follow the rules?", 1609, 622, 800, 616, "To stay safe and be good to others"],
  ["Why do we save electricity?", 2413, 622, 801, 616, "So that we do not waste it"],
]);

const PREP_PARK = sheet("prep-park", 1764, 1240, [
  ["Where is everyone in the park?", 2, 2, 1760, 1236],
]);

const PREP_HUT = sheet("prep-hut", 2267, 1240, [
  ["The bird is *inside* the hut", 2, 2, 662, 616],
  ["The bird is *on* the hut", 668, 2, 605, 616],
  ["The bird is *behind* the hut", 1277, 2, 613, 616],
  ["The bird is *between* the huts", 2, 622, 1144, 616],
  ["The bird is *in front of* the hut", 1150, 622, 624, 616],
  ["The bird is *above* the hut", 1778, 622, 487, 616],
]);

const PREP_TABLE = sheet("prep-table", 2500, 1240, [
  ["The ball is *under* the table", 2, 2, 768, 616],
  ["The ball is *on* the table", 774, 2, 701, 616],
  ["The ball is *behind* the table", 1479, 2, 760, 616],
  ["The ball is *between* the two tables", 2, 622, 1023, 616],
  ["The ball is *in front of* the table", 1029, 622, 816, 616],
  ["The ball is *above* the table", 1849, 622, 649, 616],
]);

const PREP_POND = sheet("prep-pond", 2178, 1240, [
  ["The boat is *in* the pond", 2, 2, 614, 616],
  ["The girl is *beside* the pond", 620, 2, 728, 616],
  ["The monkey is *on* the tree near the pond", 1352, 2, 770, 616],
  ["The boy is *behind* the pond", 2, 622, 626, 616],
  ["The girl is *in front of* the pond", 632, 622, 745, 616],
  ["The dog is *near* the pond", 1381, 622, 795, 616],
]);

const PLURAL_1 = sheet("plural-1", 3476, 1860, [
  ["Kite", 2, 2, 853, 616],
  ["Kite*s*", 859, 2, 783, 616],
  ["Dog", 1646, 2, 769, 616],
  ["Dog*s*", 2419, 2, 888, 616],
  ["Flower", 2, 622, 852, 616],
  ["Flower*s*", 858, 622, 847, 616],
  ["Umbrella", 1709, 622, 824, 616],
  ["Umbrella*s*", 2537, 622, 937, 616],
  ["Aeroplane", 2, 1242, 648, 616],
  ["Aeroplane*s*", 654, 1242, 791, 616],
  ["House", 1449, 1242, 734, 616],
  ["House*s*", 2187, 1242, 821, 616],
]);

const PLURAL_2 = sheet("plural-2", 1911, 1860, [
  ["She has *a* balloon", 2, 2, 468, 616],
  ["He has *balloons*", 474, 2, 475, 616],
  ["She has *a* car", 953, 2, 454, 616],
  ["He has lots of *cars*", 1411, 2, 470, 616],
  ["She has *a* doll", 2, 622, 459, 616],
  ["He has *dolls*", 465, 622, 354, 616],
  ["He has *a* ball", 823, 622, 511, 616],
  ["She has *balls*", 1338, 622, 520, 616],
  ["She has *a* book", 2, 1242, 492, 616],
  ["He has *books*", 498, 1242, 510, 616],
  ["He has *a* pencil", 1012, 1242, 503, 616],
  ["She has *pencils*", 1519, 1242, 390, 616],
]);

const COMPARE_1 = sheet("compare-1", 2658, 1240, [
  ["Which slide is big? Which slide is small?", 2, 2, 866, 616, "The red slide is big. The blue slide is small."],
  ["Who is eating the bigger ice cream? Who is eating the smaller one?", 872, 2, 944, 616, "The boy in blue has the bigger one. The boy in yellow has the smaller one."],
  ["Who kicked the ball higher? Who kicked it lower?", 1820, 2, 811, 616, "The first boy kicked it higher. The second boy kicked it lower."],
  ["Whose dress is neat? Whose dress is dirty?", 2, 622, 869, 616, "The first girl's dress is neat. The second girl's dress is dirty."],
  ["Which car is big? Which car is small?", 875, 622, 941, 616, "The red car is big. The blue car is small."],
  ["Who is flying the higher kite? Who is flying the lower kite?", 1820, 622, 836, 616, "The boy in blue is flying the higher kite. The boy in yellow is flying the lower kite."],
]);

const COMPARE_2 = sheet("compare-2", 2866, 1240, [
  ["Who is tall? Who is short?", 2, 2, 773, 616, "The boy in green is tall. The boy in yellow is short."],
  ["Who is old? Who is young?", 779, 2, 836, 616, "The grandfather is old. The boy is young."],
  ["Who is carrying more? Who is carrying less?", 1619, 2, 858, 616, "The boy is carrying more. The girl is carrying less."],
  ["Whose box is heavier? Whose box is lighter?", 2, 622, 886, 616, "The first boy's box is heavier. The second boy's box is lighter."],
  ["Whose doll is big? Whose doll is small?", 892, 622, 951, 616, "The girl's doll is big. The boy's doll is small."],
  ["Who has more? Who has less?", 1847, 622, 1017, 616, "The girl has more. The boy has less."],
]);

const HOW_MANY = sheet("how-many", 2414, 1240, [
  ["How many balls?", 2, 2, 605, 616, "*Four* balls"],
  ["How many balloons?", 611, 2, 591, 616, "*Six* balloons"],
  ["How many chocolates?", 1206, 2, 610, 616, "*Four* chocolates"],
  ["How many books?", 1820, 2, 476, 616, "*Five* books"],
  ["How many toy cars?", 2, 622, 631, 616, "*Seven* toy cars"],
  ["How many pencils?", 637, 622, 626, 616, "*Five* pencils"],
  ["How many apples?", 1267, 622, 635, 616, "*Three* apples"],
  ["How many teddy bears?", 1906, 622, 506, 616, "*Two* teddy bears"],
]);

const GENDER_FACES = sheet("gender-faces", 3322, 1860, [
  ["Baby boy – *Male*", 2, 2, 757, 616],
  ["Girl – *Female*", 763, 2, 826, 616],
  ["Boy – *Male*", 1593, 2, 817, 616],
  ["Girl – *Female*", 2414, 2, 820, 616],
  ["Man – *Male*", 2, 622, 753, 616],
  ["Woman – *Female*", 759, 622, 855, 616],
  ["Grandfather – *Male*", 1618, 622, 848, 616],
  ["Grandmother – *Female*", 2470, 622, 850, 616],
  ["Boy – *Male*", 2, 1242, 752, 616],
  ["Girl – *Female*", 758, 1242, 842, 616],
  ["Man – *Male*", 1604, 1242, 835, 616],
  ["Woman – *Female*", 2443, 1242, 835, 616],
]);

// 20 children, 10 boys and 10 girls
const GENDER_CHILDREN_1 = sheet("gender-children-1", 3010, 1448, [
  ["Boy – *Male*", 2, 2, 589, 720],
  ["Boy – *Male*", 595, 2, 587, 720],
  ["Boy – *Male*", 1186, 2, 587, 720],
  ["Boy – *Male*", 1777, 2, 587, 720],
  ["Boy – *Male*", 2368, 2, 587, 720],
  ["Girl – *Female*", 2, 726, 601, 720],
  ["Girl – *Female*", 607, 726, 599, 720],
  ["Girl – *Female*", 1210, 726, 599, 720],
  ["Girl – *Female*", 1813, 726, 599, 720],
  ["Girl – *Female*", 2416, 726, 592, 720],
]);

const GENDER_CHILDREN_2 = sheet("gender-children-2", 2972, 1448, [
  ["Boy – *Male*", 2, 2, 596, 720],
  ["Boy – *Male*", 602, 2, 590, 720],
  ["Boy – *Male*", 1196, 2, 588, 720],
  ["Boy – *Male*", 1788, 2, 590, 720],
  ["Boy – *Male*", 2382, 2, 588, 720],
  ["Girl – *Female*", 2, 726, 596, 720],
  ["Girl – *Female*", 602, 726, 590, 720],
  ["Girl – *Female*", 1196, 726, 588, 720],
  ["Girl – *Female*", 1788, 726, 590, 720],
  ["Girl – *Female*", 2382, 726, 588, 720],
]);

const GENDER_ACTIONS = sheet("gender-actions", 4487, 1240, [
  ["Girl is writing – *Female*", 2, 2, 1089, 616],
  ["Boy is writing – *Male*", 1095, 2, 1072, 616],
  ["Girl is bathing – *Female*", 2171, 2, 1157, 616],
  ["Boy is bathing – *Male*", 3332, 2, 1153, 616],
  ["Girl is wearing a dress – *Female*", 2, 622, 1143, 616],
  ["Boy is wearing clothes – *Male*", 1149, 622, 1099, 616],
  ["Girl is sleeping – *Female*", 2252, 622, 1129, 616],
  ["Boy is sleeping – *Male*", 3385, 622, 1082, 616],
]);

// "How many kites?" – the pictures with many things, for counting
const COUNT_MORE = [
  [1, "kites", "Three"],
  [3, "dogs", "Three"],
  [5, "flowers", "Five"],
  [7, "umbrellas", "Four"],
  [9, "aeroplanes", "Three"],
  [11, "houses", "Three"],
].map(([place, things, number]) => ({
  ...PLURAL_1[place],
  label: `How many ${things}?`,
  answer: `*${number}* ${things}`,
}));

// shape = width / height of the space for one picture
// pairs = two pictures belong together (opposites)
// tags  = two pictures are always shown side by side, with these names
const SPEECH_PICTURES = {
  father: { title: "Father at Work", sections: [{ items: FATHER }] },
  mother: { title: "Mother at Work", sections: [{ items: MOTHER }] },
  playing: { title: "Playing", sections: [{ items: [...PLAYING_1, ...PLAYING_2], shape: 1.1 }] },
  which: {
    title: "Which",
    sections: [
      { heading: "Which animal is this?", items: WHICH_ANIMAL, shape: 0.8 },
      { heading: "Which vehicle are they using?", items: WHICH_VEHICLE },
      { heading: "Which colour are they wearing?", items: WHICH_COLOUR, shape: 0.85 },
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
  where: {
    title: "Where",
    sections: [
      { heading: "Where are they?", items: WHERE_ROOMS, shape: 1.75, wide: true },
      { heading: "Where is he?", items: WHERE_HE },
      { heading: "Where is she?", items: WHERE_SHE },
    ],
  },
  gender: {
    title: "Gender",
    sections: [
      { heading: "Male or Female?", items: [...GENDER_CHILDREN_1, ...GENDER_CHILDREN_2], shape: 0.82 },
      { items: [...GENDER, ...GENDER_FACES, ...GENDER_ACTIONS], shape: 1.3 },
    ],
  },
  opposites: {
    title: "Opposites",
    sections: [
      { items: OPPOSITES_1, shape: 1.15, pairs: true },
      { items: OPPOSITES_2, shape: 1.9, pairs: true },
      { items: OPPOSITES_3, shape: 1.3, pairs: true },
    ],
  },
  why: {
    title: "Why",
    sections: [
      {
        heading: "Verbal Reasoning – Why are they doing this?",
        items: [...WHY_1, ...WHY_2, ...WHY_3],
        shape: 1.2,
      },
      {
        heading: "Verbal Reasoning – Why do we…?",
        items: [...WHY_4, ...WHY_5, ...WHY_6],
        shape: 1.3,
      },
    ],
  },
  how: {
    title: "How",
    sections: [
      { heading: "Count – How many do they have?", items: HOW_MANY },
      { heading: "Count – How many are there?", items: COUNT_MORE, shape: 1.3 },
    ],
  },
  prepositions: {
    title: "Prepositions",
    sections: [
      { heading: "Where is the ball?", items: PREP_TABLE, shape: 1.3 },
      { heading: "Where is the bird?", items: PREP_HUT, shape: 1.2 },
      { heading: "Near the pond", items: PREP_POND, shape: 1.15 },
      { heading: "In the park", items: PREP_PARK, shape: 1.42, wide: true },
    ],
  },
  plural: {
    title: "Singular & Plural",
    sections: [
      { heading: "One and many", items: PLURAL_1, shape: 1.3, tags: ["Singular", "Plural"] },
      { heading: "She has a…, He has…", items: PLURAL_2, shape: 0.85, tags: ["Singular", "Plural"] },
    ],
  },
  compare: {
    title: "Comparison",
    sections: [
      {
        heading: "Can you compare?",
        items: [...COMPARE_2, ...COMPARE_1],
        shape: 1.45,
        wide: true,
      },
    ],
  },
  body: {
    title: "Body Parts",
    sections: [{ items: [...BODY_1, ...BODY_2], shape: 1.2 }],
  },
};

export default SPEECH_PICTURES;