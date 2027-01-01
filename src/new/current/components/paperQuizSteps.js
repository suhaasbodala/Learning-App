import { TOPICS, shuffle } from "./paperTopics";

/* =========================================================
   QUIZ FROM A QUESTION PAPER – the questions become steps

   stepsOf(sections, order) -> [{ p, pic, marks, task }, ...]
   Everything is answered with a tap; nothing is typed in words.

   task.kind   the answer of the child (value)
     pick      place of the choice                 2
     many      places of the chosen words          [0, 3]
     order     places in the tapped order          [1, 0, 2]
     blanks    places of the words for the blanks  [1, 0]
     match     place on the right for every left   [2, 0, 1]
     number    the written number                  "45"
     clock     { hour, minute }
   A choice is { text: { en, te } } or { pic } or { money }.
   scoreOf() gives 1 for a correct answer, less for a part of it.
========================================================= */

const both = (en, te) => ({ en, te });
const same = (text) => both(String(text), String(text));
const textChoice = (text) => ({ text });

const NOT_PLANTS = ["Wheel", "Chair", "Book", "Clock", "Spoon", "Shoe"];

const placeOf = (text) => "abcdefghijklmnop".indexOf(text.match(/\(([a-p])\)/)[1]);

// "(a) Park lo unnadu  (b) Bag undi" -> ["Park lo unnadu", "Bag undi"]
const partsOf = (text) => text.split(/\s*\([a-d]\)\s/).slice(1);

const pick = (choices, right) => ({ kind: "pick", choices, right });

function taskOf(topic, question) {
  const { body, a } = question;

  switch (body.type) {
    case "options": {
      const right = question.right || a.en;
      return pick(body.options.map(textChoice), body.options.findIndex((option) => option.en === right));
    }

    case "yesno":
      return pick([both("Yes", "Avunu"), both("No", "Kaadhu")].map(textChoice), a.en === "Yes" ? 0 : 1);

    case "sets":
      return pick(body.sets.map((money) => ({ money })), placeOf(a.en));

    case "pictures":
      return pick(body.items.map((pic) => ({ pic })), placeOf(a.en));

    case "compare":
      return pick(["<", "=", ">"].map((sign) => textChoice(same(sign))), ["<", "=", ">"].indexOf(a.en.split(" ")[1]));

    case "total":
      return { kind: "number", before: "₹", right: a.en.replace(/\D/g, "") };

    case "sizes": {
      const names = a.en.split(": ")[1].split(", ");
      return {
        kind: "order",
        choices: body.items.map((item) => ({ pic: { kind: "scaled", picture: body.picture, size: item.size } })),
        right: names.map((name) => body.items.findIndex((item) => item.letter === name)),
      };
    }

    case "order":
      return {
        kind: "order",
        choices: body.items.map((item) => textChoice(same(item))),
        right: a.en.split(", ").map((item) => body.items.indexOf(item)),
      };

    case "steps":
      return {
        kind: "order",
        choices: body.order.map((step) => ({ step, sheet: body })),
        right: body.order.map((_, step) => body.order.indexOf(step)),
      };

    case "blanks":
      return {
        kind: "blanks",
        sequence: body.sequence,
        choices: body.words.map((word) => textChoice(same(word))),
        right: a.en.split(", ").map((word) => body.words.indexOf(word)),
      };

    case "match": {
      const list = (language) => (Array.isArray(body.right) ? body.right : body.right[language]);
      return {
        kind: "match",
        left: body.left,
        choices: list("en").map((text, i) => textChoice(both(text, list("te")[i]))),
        right: a.en.split(",  ").map((pair) => "abcdefgh".indexOf(pair.split(" – ")[1])),
      };
    }

    case "emptyClock": {
      const [hour, minute] = a.en.split(" ")[0].split(":").map(Number);
      return { kind: "clock", right: { hour, minute } };
    }

    // a long answer on the paper: in the quiz the correct one is chosen
    case "lines": {
      if (topic === "explain") {
        const others = shuffle(TOPICS.explain.levels.map(([level]) => TOPICS.explain.make(level).a).filter((other) => other.en !== a.en));
        const choices = shuffle([a, ...others.slice(0, 2)]);
        return pick(choices.map(textChoice), choices.indexOf(a));
      }
      const need = Number(question.p.en.match(/\d/)[0]);
      const right = shuffle(a.en.split(", ")).slice(0, need);
      const words = shuffle([...right, ...shuffle(NOT_PLANTS).slice(0, 3)]);
      return { kind: "many", choices: words.map((word) => textChoice(same(word))), right: right.map((word) => words.indexOf(word)) };
    }

    default:
      return null;
  }
}

// on the paper: "write" and "draw a line"; on the screen: tap
function askOf({ p, body, pic }) {
  switch (body.type) {
    case "total":
      return both("How much money is there in total?", "Total money entha undhi?");
    case "compare":
      return both(`Which sign is correct?  ${body.left} ___ ${body.right}`, `Correct sign edi?  ${body.left} ___ ${body.right}`);
    case "sets":
      return both(p.en.replace("Tick (✓)", "Tap"), p.te.replace("ki tick (✓) pettu", "ni tap cheyyi"));
    case "emptyClock":
      return both(p.en.replace("Draw the hands", "Move the hands"), p.te.replace("hands draw cheyyi", "hands pettu"));
    case "steps":
      return both("Tap the pictures in the correct order.", "Pictures ni correct order lo tap cheyyi.");
    case "match":
      return both(p.en.replace("Draw a line.", "").trim(), p.te.replace("Line geeyi.", "").trim());
    case "lines":
      return both(
        p.en.replace(" Explain with example.", "").replace(/^Write/, "Choose"),
        p.te.replace(" Explain with example.", "").replace(/raayi\.$/, "choose cheyyi.")
      );
    default:
      return pic || p.en ? p : same("");
  }
}

// a picture with four questions becomes four steps
function picturePartsOf(question, marks) {
  const answers = { en: partsOf(question.a.en), te: partsOf(question.a.te) };
  const choices = answers.en.map((en, i) => both(en, answers.te[i]));
  return question.body.questions.map((p, i) => {
    const mixed = shuffle(choices.filter((choice, at) => at === i || choice.en !== choices[i].en));
    return {
      p,
      pic: question.pic,
      marks: marks / question.body.questions.length,
      task: pick(mixed.map(textChoice), mixed.indexOf(choices[i])),
    };
  });
}

export function stepsOf(sections, order) {
  const places = order || sections.flatMap((section, s) => section.questions.map((_, i) => [s, i]));
  return places.flatMap(([s, i]) => {
    const { topic, marks, questions } = sections[s];
    const question = questions[i];
    if (question.body.type === "questions") return picturePartsOf(question, marks);
    return [{ p: askOf(question), pic: question.pic, show: question.body, marks, task: taskOf(topic, question) }];
  });
}

/* ---------- the answer ---------- */

export const emptyOf = ({ kind, right }) => {
  if (kind === "match") return right.map(() => null);
  if (kind === "clock") return { hour: null, minute: null };
  if (kind === "number") return "";
  return kind === "pick" ? null : [];
};

export const isComplete = ({ kind, right }, value) => {
  if (kind === "pick") return value !== null;
  if (kind === "number") return value !== "";
  if (kind === "clock") return value.hour !== null && value.minute !== null;
  if (kind === "match") return !value.includes(null);
  return value.length === right.length;
};

const wordAt = (task, i) => task.choices[i]?.text?.en;

export const scoreOf = (task, value) => {
  const { kind, right } = task;
  if (!isComplete(task, value)) return 0;
  if (kind === "pick") return value === right ? 1 : 0;
  if (kind === "number") return Number(value) === Number(right) ? 1 : 0;
  if (kind === "clock") return value.hour === right.hour && value.minute === right.minute ? 1 : 0;
  if (kind === "many") return right.every((place) => value.includes(place)) ? 1 : 0;
  // a match with 4 of 5 lines gets 4 of 5 marks, as on the paper
  if (kind === "match") return right.filter((place, i) => wordAt(task, place) === wordAt(task, value[i])).length / right.length;
  return right.every((place, i) => place === value[i]) ? 1 : 0;
};