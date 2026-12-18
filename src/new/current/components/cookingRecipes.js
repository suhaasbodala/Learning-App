/* =====================================================
   COOKING – RECIPES AND WHAT THE ASSISTANT SAYS

   Every sentence the assistant says is a "line":
     id   – used to save its recording
     say  – Tenglish text shown on screen (and to read while recording)
     te   – the same sentence in Telugu letters, used only when no
            recording exists yet (the tablet's own Telugu voice reads it)

   Each step has:
     art      – which animation to show (see CookingStepArt.jsx)
     do       – what to do
     careful  – the precaution for this step
     heard    – words that mean "I did this step" (English letters;
                Telugu speech is turned into English letters before
                matching, so "కెటిల్" becomes "ketil")

   To add a recipe, copy LEMON_HONEY, change it and add it to RECIPES.
===================================================== */

const line = (id, say, te) => ({ id, say, te });

/* ---------- things the assistant says for every recipe ---------- */

export const COMMON_LINES = {
  wake: line("common-wake", "Haa, cheppu! Ivvala emi cheddam?", "హా, చెప్పు! ఇవ్వాళ ఏమి చేద్దాం?"),
  notUnderstood: line(
    "common-not-understood",
    "Sorry, naaku ardham kaaledu. Malli cheppu.",
    "సారీ, నాకు అర్థం కాలేదు. మళ్ళీ చెప్పు."
  ),
  unknownRecipe: line(
    "common-unknown-recipe",
    "Aa recipe inka nerchukoledu. Lemon honey cheddama?",
    "ఆ రెసిపీ ఇంకా నేర్చుకోలేదు. లెమన్ హనీ చేద్దామా?"
  ),
  praise: [
    line("common-praise-1", "Super!", "సూపర్!"),
    line("common-praise-2", "Bhale! Baaga chesaavu.", "భలే! బాగా చేశావు."),
    line("common-praise-3", "Chala baagundi!", "చాలా బాగుంది!"),
  ],
  notYet: line(
    "common-not-yet",
    "Aagu, inka aa time raaledu. Mundu idi cheyyi.",
    "ఆగు, ఇంకా ఆ టైమ్ రాలేదు. ముందు ఇది చెయ్యి."
  ),
  goBack: line("common-go-back", "Sare, venakati step ki veldam.", "సరే, వెనకటి స్టెప్ కి వెళ్దాం."),
  bye: line(
    "common-bye",
    "Sare, bye! Malli kaavali ante naa peru pilu.",
    "సరే, బై! మళ్ళీ కావాలి అంటే నా పేరు పిలు."
  ),
};

/* ---------- words that work on every step ---------- */

export const COMMON_WORDS = {
  // "I finished this step"
  done: [
    "ayyindi", "aindi", "ayindi", "aipoyindi", "ayipoyindi", "aipoindi", "aipoyind",
    "done", "chesanu", "chesa", "chesesanu", "ready", "redi", "finish", "complete",
    "next", "nekst", "aipoyindhi", "ayyipoyindi",
  ],
  // "say that again"
  repeat: ["malli", "repeat", "ripit", "inkosari", "inkokasari", "ardham kaledu", "artham kaledu"],
  // "go to the step before"
  back: ["venakki", "venaki", "back", "previous", "venakati"],
  // "stop / go to sleep"
  stop: ["bye", "bai", "aapu", "apu", "aapey", "apey", "stop", "aapeyi", "apeyi"],
};

/* ---------- Lemon Honey ---------- */

const LEMON_HONEY = {
  id: "lemon-honey",
  title: "Lemon Honey",
  icon: "🍋",
  // words that pick this recipe ("lemon honey cheddam")
  names: ["lemon", "limon", "lemn", "nimma", "honey", "hani", "honi", "hany", "thene", "tene"],
  ingredients: ["Water – 1 glass", "Lemon – half (sagam)", "Honey – 1 spoon"],
  tools: ["Kettle", "Glass", "Spoon", "Knife (amma / nanna maatrame)"],
  // shown before starting
  beforeStart: [
    "Amma leda nanna pakkana undaali.",
    "Soap tho chethulu kadukko.",
    "Kettle ni table anchuki dooram ga pettu.",
    "Tadi chethulatho switch, plug muttukoku.",
  ],
  intro: line(
    "lemon-honey-intro",
    "Super! Ivvala lemon honey cheddam. Mundu amma ni leda nanna ni pakkana undamani pilu.",
    "సూపర్! ఇవ్వాళ లెమన్ హనీ చేద్దాం. ముందు అమ్మని లేదా నాన్నని పక్కన ఉండమని పిలు."
  ),
  finish: line(
    "lemon-honey-finish",
    "Lemon honey ready! Nuvvu super chef! Nemmadiga, chinna sips lo thaagu.",
    "లెమన్ హనీ రెడీ! నువ్వు సూపర్ చెఫ్! నెమ్మదిగా, చిన్న సిప్స్ లో తాగు."
  ),
  steps: [
    {
      id: "wash",
      title: "Wash your hands",
      art: "wash",
      do: line("lemon-honey-wash-do", "Mundu soap tho chethulu baaga kadukko.", "ముందు సోప్ తో చేతులు బాగా కడుక్కో."),
      careful: line(
        "lemon-honey-wash-careful",
        "Taruvaata towel tho chethulu thuduchuko.",
        "తర్వాత టవల్ తో చేతులు తుడుచుకో."
      ),
      heard: ["kadukkunna", "kadukunna", "kadukkuna", "kadigina", "kadiganu", "kadigesanu", "wash", "vash", "soap", "sop", "chetulu", "tuducukunna"],
    },
    {
      id: "kettle",
      title: "Take the kettle",
      art: "kettle",
      do: line("lemon-honey-kettle-do", "Ippudu kettle teesko.", "ఇప్పుడు కెటిల్ తీసుకో."),
      careful: line(
        "lemon-honey-kettle-careful",
        "Kettle challaga, khaaliga undaali. Wire ni laagaku.",
        "కెటిల్ చల్లగా, ఖాళీగా ఉండాలి. వైర్ ని లాగకు."
      ),
      heard: ["kettle", "ketil", "ketl", "ketal", "kettil", "tisukunna", "tiskunna", "tisukunnanu", "tiskunnanu", "techanu", "techchanu", "tisukocchanu"],
    },
    {
      id: "water",
      title: "Pour water into the kettle",
      art: "water",
      do: line("lemon-honey-water-do", "Kettle lo oka glass water poyyi.", "కెటిల్ లో ఒక గ్లాస్ వాటర్ పొయ్యి."),
      careful: line(
        "lemon-honey-water-careful",
        "MAX line daati poyyaku. Water bayata padakunda chudu.",
        "మాక్స్ లైన్ దాటి పొయ్యకు. వాటర్ బయట పడకుండా చూడు."
      ),
      heard: ["water", "vatar", "votar", "watar", "nillu", "nilu", "nellu", "posanu", "poshanu", "poyanu", "poyyanu", "posesanu", "nimpanu"],
    },
    {
      id: "switch",
      title: "Switch on the kettle",
      art: "switch",
      do: line(
        "lemon-honey-switch-do",
        "Amma help tho kettle ni switch on cheyyi.",
        "అమ్మ హెల్ప్ తో కెటిల్ ని స్విచ్ ఆన్ చెయ్యి."
      ),
      careful: line(
        "lemon-honey-switch-careful",
        "Podi chethulatho maatrame switch muttuko.",
        "పొడి చేతులతో మాత్రమే స్విచ్ ముట్టుకో."
      ),
      heard: ["switch", "svic", "swic", "svich", "suvic", "on cesanu", "an cesanu", "on chesanu", "pettanu", "on ayyindi"],
    },
    {
      id: "boil",
      title: "Wait for the water to boil",
      art: "boil",
      do: line(
        "lemon-honey-boil-do",
        "Water boil ayye varaku wait cheyyi. Bubbles vachaaka naaku cheppu.",
        "వాటర్ బాయిల్ అయ్యే వరకు వెయిట్ చెయ్యి. బబుల్స్ వచ్చాక నాకు చెప్పు."
      ),
      careful: line(
        "lemon-honey-boil-careful",
        "Kettle chala vedi ga untundi. Muttukoku, aaviri daggara face pettaku.",
        "కెటిల్ చాలా వేడిగా ఉంటుంది. ముట్టుకోకు, ఆవిరి దగ్గర ఫేస్ పెట్టకు."
      ),
      heard: ["boil", "bail", "boyil", "bayil", "bubbles", "babuls", "babuls", "marigindi", "marigindhi", "avirlu", "aviri", "off ayyindi", "aph ayyindi"],
    },
    {
      id: "pour",
      title: "Pour hot water into the glass",
      art: "pour",
      do: line(
        "lemon-honey-pour-do",
        "Amma ni adigi, vedi water ni glass lo sagam varaku poyinchu.",
        "అమ్మని అడిగి, వేడి వాటర్ ని గ్లాస్ లో సగం వరకు పోయించు."
      ),
      careful: line(
        "lemon-honey-pour-careful",
        "Vedi water nuvvu okkade poyyaku. Glass ni table meeda pettu.",
        "వేడి వాటర్ నువ్వు ఒక్కడే పొయ్యకు. గ్లాస్ ని టేబుల్ మీద పెట్టు."
      ),
      heard: ["glass", "glas", "gilas", "poyincanu", "poyinchanu", "poyincha", "posindi", "poshindi", "posaru", "glass lo"],
    },
    {
      id: "lemon",
      title: "Squeeze the lemon",
      art: "lemon",
      do: line(
        "lemon-honey-lemon-do",
        "Amma lemon ni sagam ga cut chestundi. Nuvvu lemon ni glass meeda pindu.",
        "అమ్మ లెమన్ ని సగంగా కట్ చేస్తుంది. నువ్వు లెమన్ ని గ్లాస్ మీద పిండు."
      ),
      careful: line(
        "lemon-honey-lemon-careful",
        "Knife nuvvu muttukoku. Lemon seeds glass lo padakunda chudu.",
        "నైఫ్ నువ్వు ముట్టుకోకు. లెమన్ సీడ్స్ గ్లాస్ లో పడకుండా చూడు."
      ),
      heard: ["lemon", "limon", "lemn", "nimma", "pindanu", "pindesanu", "pindesa", "pindina", "squeeze", "skvij", "skvis"],
    },
    {
      id: "honey",
      title: "Add 1 spoon of honey",
      art: "honey",
      do: line(
        "lemon-honey-honey-do",
        "Ippudu oka spoon honey glass lo veyyi.",
        "ఇప్పుడు ఒక స్పూన్ హనీ గ్లాస్ లో వెయ్యి."
      ),
      careful: line(
        "lemon-honey-honey-careful",
        "Water konchem challaaraaka honey veyyi. Okka spoon chaalu.",
        "వాటర్ కొంచెం చల్లారాక హనీ వెయ్యి. ఒక్క స్పూన్ చాలు."
      ),
      heard: ["honey", "hani", "honi", "hany", "tene", "thene", "vesanu", "veshanu", "vesa", "vesesanu"],
    },
    {
      id: "stir",
      title: "Stir it",
      art: "stir",
      do: line("lemon-honey-stir-do", "Spoon tho nemmadiga kalupu.", "స్పూన్ తో నెమ్మదిగా కలుపు."),
      careful: line(
        "lemon-honey-stir-careful",
        "Gattiga kalapaku, water bayataki padutundi.",
        "గట్టిగా కలపకు, వాటర్ బయటికి పడుతుంది."
      ),
      heard: ["kalipanu", "kalipa", "kalipesanu", "kalipesa", "kalipina", "stir", "star", "stirr", "kalupu"],
    },
    {
      id: "serve",
      title: "Serve the lemon honey",
      art: "serve",
      do: line(
        "lemon-honey-serve-do",
        "Ippudu glass ni jaagratta ga teesukelli serve cheyyi.",
        "ఇప్పుడు గ్లాస్ ని జాగ్రత్తగా తీసుకెళ్ళి సర్వ్ చెయ్యి."
      ),
      careful: line(
        "lemon-honey-serve-careful",
        "Thaagemundu vedi taggindo ledo chudu.",
        "తాగేముందు వేడి తగ్గిందో లేదో చూడు."
      ),
      heard: ["serve", "sarv", "sarvu", "servu", "icanu", "ichanu", "iccanu", "taganu", "thaganu", "isthunna"],
    },
  ],
};

export const RECIPES = [LEMON_HONEY];

export const findRecipe = (id) => RECIPES.find((recipe) => recipe.id === id);

// every line, for the voice recording page
export function allLines() {
  const groups = [
    {
      title: "Every recipe",
      lines: [
        COMMON_LINES.wake,
        COMMON_LINES.notUnderstood,
        COMMON_LINES.unknownRecipe,
        ...COMMON_LINES.praise,
        COMMON_LINES.notYet,
        COMMON_LINES.goBack,
        COMMON_LINES.bye,
      ],
    },
  ];
  RECIPES.forEach((recipe) => {
    groups.push({
      title: recipe.title,
      lines: [
        recipe.intro,
        ...recipe.steps.flatMap((step) => [step.do, step.careful]),
        recipe.finish,
      ],
    });
  });
  return groups;
}