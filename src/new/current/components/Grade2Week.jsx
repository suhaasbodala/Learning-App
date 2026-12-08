import React, { useMemo, useRef, useState } from "react";
import "./Grade2Week.css";

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const ORDINALS = [
  "First",
  "Second",
  "Third",
  "Fourth",
  "Fifth",
  "Sixth",
  "Seventh",
];

const LEVELS = [
  { value: "-1", label: "Level -1 - Play with the Week" },
  { value: "1", label: "Level 1 - Days of the Week" },
  { value: "2", label: "Level 2 - Before Days" },
  { value: "3", label: "Level 3 - After Days" },
  { value: "4", label: "Level 4 - Yesterday, Today and Tomorrow" },
];

const getDay = (index) => DAYS[(index + DAYS.length) % DAYS.length];

const shuffle = (items) => {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

const makeOptions = (answer) => {
  const distractors = shuffle(DAYS.filter((day) => day !== answer)).slice(0, 3);
  return shuffle([answer, ...distractors]);
};

const makeQuestion = (level) => {
  if (level === "1") {
    const dayIndex = Math.floor(Math.random() * DAYS.length);
    return {
      prompt: `What is the ${ORDINALS[dayIndex]} day of the week?`,
      answer: DAYS[dayIndex],
      instruction: "Choose the correct day of the week.",
    };
  }

  if (level === "2") {
    const todayIndex = Math.floor(Math.random() * DAYS.length);
    return {
      prompt: `Which day comes before ${DAYS[todayIndex]}?`,
      answer: getDay(todayIndex - 1),
      instruction: "Choose the day before today.",
    };
  }

  if (level === "3") {
    const todayIndex = Math.floor(Math.random() * DAYS.length);
    return {
      prompt: `Which day comes after ${DAYS[todayIndex]}?`,
      answer: getDay(todayIndex + 1),
      instruction: "Choose the day after today.",
    };
  }

  const todayIndex = Math.floor(Math.random() * DAYS.length);
  const yesterday = getDay(todayIndex - 1);
  const today = DAYS[todayIndex];
  const tomorrow = getDay(todayIndex + 1);
  const questionType = Math.floor(Math.random() * 3);

  if (questionType === 0) {
    return {
      prompt: `If yesterday was ${yesterday}, tomorrow will be __________.`,
      answer: tomorrow,
      instruction: "Think about yesterday, today and tomorrow.",
    };
  }

  if (questionType === 1) {
    return {
      prompt: `If tomorrow is ${tomorrow}, today is __________.`,
      answer: today,
      instruction: "Find the day between yesterday and tomorrow.",
    };
  }

  return {
    prompt: `If today is ${today}, yesterday was __________.`,
    answer: yesterday,
    instruction: "Choose the day before today.",
  };
};

// initialLevel (optional): open a level directly, e.g. "-1" (Play with the Week).
// Then the LEVELS button goes straight back via onBack.
function Grade2Week({ onBack, initialLevel }) {
  const [selectedLevel, setSelectedLevel] = useState(initialLevel || "");
  const [question, setQuestion] = useState(null);
  const [options, setOptions] = useState([]);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [questionNumber, setQuestionNumber] = useState(1);
  const [isAdvancing, setIsAdvancing] = useState(false);

  // LEVEL -1: PLAY WITH THE WEEK
  const [availableDays, setAvailableDays] = useState(() =>
    initialLevel === "-1" ? shuffle(DAYS) : []
  );
  const [arrangedDays, setArrangedDays] = useState([]);
  const [draggedDay, setDraggedDay] = useState(null);
  const [arrangeFeedback, setArrangeFeedback] = useState("");
  const [arrangeCount, setArrangeCount] = useState(1);
  const [arrangeScore, setArrangeScore] = useState(0);

  const timerRef = useRef(null);
  const arrangementTimerRef = useRef(null);

  const selectedLevelLabel = useMemo(
    () => LEVELS.find((level) => level.value === selectedLevel)?.label || "",
    [selectedLevel]
  );

  const clearActivityTimers = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (arrangementTimerRef.current) {
      clearTimeout(arrangementTimerRef.current);
      arrangementTimerRef.current = null;
    }
  };

  const playSound = (fileName) => {
    try {
      const audio = new Audio(`/sounds/${fileName}`);
      audio.currentTime = 0;
      const playPromise = audio.play();

      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    } catch (error) {
      // Continue the activity if audio is unavailable.
    }
  };

  const startLevel = (level) => {
    clearActivityTimers();

    setSelectedLevel(level);
    setQuestion(null);
    setOptions([]);
    setSelectedAnswer(null);
    setFeedback("");
    setQuestionNumber(1);
    setIsAdvancing(false);

    setAvailableDays([]);
    setArrangedDays([]);
    setDraggedDay(null);
    setArrangeFeedback("");
    setArrangeCount(1);
    setArrangeScore(0);

    if (level !== "-1") {
      const nextQuestion = makeQuestion(level);
      setQuestion(nextQuestion);
      setOptions(makeOptions(nextQuestion.answer));
    } else {
      setAvailableDays(shuffle(DAYS));
    }
  };

  // LEVELS 1–4: ANSWER HANDLING
  const handleAnswer = (answer) => {
    if (!question || isAdvancing || selectedAnswer !== null) return;

    setSelectedAnswer(answer);

    if (answer === question.answer) {
      playSound("very-good.mp3");
      setFeedback("correct");
      setIsAdvancing(true);

      timerRef.current = setTimeout(() => {
        const nextQuestion = makeQuestion(selectedLevel);
        setQuestion(nextQuestion);
        setOptions(makeOptions(nextQuestion.answer));
        setSelectedAnswer(null);
        setFeedback("");
        setQuestionNumber((current) => current + 1);
        setIsAdvancing(false);
        timerRef.current = null;
      }, 750);
    } else {
      playSound("try-again.mp3");
      setFeedback("wrong");

      timerRef.current = setTimeout(() => {
        setSelectedAnswer(null);
        setFeedback("");
        timerRef.current = null;
      }, 750);
    }
  };

  // LEVEL -1: START A NEW ROUND
  const startNextArrangement = () => {
    setAvailableDays(shuffle(DAYS));
    setArrangedDays([]);
    setDraggedDay(null);
    setArrangeFeedback("");
    setArrangeCount((current) => current + 1);
  };

  // ADD A DAY TO THE SELECTED ORDER
  const addDay = (day) => {
    if (
      !day ||
      arrangeFeedback === "correct" ||
      arrangeFeedback === "wrong" ||
      !availableDays.includes(day) ||
      arrangedDays.includes(day)
    ) {
      return;
    }

    setAvailableDays((previous) =>
      previous.filter((item) => item !== day)
    );

    setArrangedDays((previous) => [...previous, day]);
    setDraggedDay(null);
    setArrangeFeedback("");
  };

  // REMOVE A DAY FROM THE SELECTED ORDER
  const removeDay = (day) => {
    if (
      arrangeFeedback === "correct" ||
      arrangeFeedback === "wrong"
    ) {
      return;
    }

    setArrangedDays((previous) =>
      previous.filter((item) => item !== day)
    );

    setAvailableDays((previous) => shuffle([...previous, day]));
    setArrangeFeedback("");
  };

  // DRAG AND DROP
  const handleDayDrop = (event) => {
    event.preventDefault();

    if (
      arrangeFeedback === "correct" ||
      arrangeFeedback === "wrong"
    ) {
      return;
    }

    const day =
      event.dataTransfer.getData("text/plain") || draggedDay;

    if (day) addDay(day);

    setDraggedDay(null);
  };

  // RESET THE CURRENT ROUND
  const resetArrangement = () => {
    if (
      arrangeFeedback === "correct" ||
      arrangeFeedback === "wrong"
    ) {
      return;
    }

    setAvailableDays(shuffle(DAYS));
    setArrangedDays([]);
    setDraggedDay(null);
    setArrangeFeedback("");
  };

  // CHECK THE DAY ORDER
  const submitArrangement = () => {
    if (arrangedDays.length !== DAYS.length) {
      setArrangeFeedback("incomplete");
      return;
    }

    const isCorrect = arrangedDays.every(
      (day, index) => day === DAYS[index]
    );

    if (isCorrect) {
      setArrangeFeedback("correct");
      setArrangeScore((previous) => previous + 1);
      playSound("very-good.mp3");

      arrangementTimerRef.current = setTimeout(() => {
        startNextArrangement();
        arrangementTimerRef.current = null;
      }, 1300);
    } else {
      setArrangeFeedback("wrong");
      playSound("try-again.mp3");

      arrangementTimerRef.current = setTimeout(() => {
        setAvailableDays(shuffle(DAYS));
        setArrangedDays([]);
        setDraggedDay(null);
        setArrangeFeedback("");
        arrangementTimerRef.current = null;
      }, 1200);
    }
  };

  const backToLevels = () => {
    clearActivityTimers();

    if (initialLevel) {
      onBack();
      return;
    }

    setSelectedLevel("");
    setQuestion(null);
    setOptions([]);
    setSelectedAnswer(null);
    setFeedback("");
    setQuestionNumber(1);
    setIsAdvancing(false);

    setAvailableDays([]);
    setArrangedDays([]);
    setDraggedDay(null);
    setArrangeFeedback("");
    setArrangeCount(1);
    setArrangeScore(0);
  };

  React.useEffect(() => {
    return () => clearActivityTimers();
  }, []);

  // LEVEL SELECTION
  if (!selectedLevel) {
    return (
      <div className="grade2-week-page">
        <button
          className="grade2-week-back-button"
          type="button"
          onClick={onBack}
        >
          ← BACK
        </button>

        <h1>Grade 2 - Week</h1>
        <p className="grade2-week-subtitle">Choose a level</p>

        <div className="grade2-week-level-select-wrap">
          <label htmlFor="grade2-week-level">Select Level</label>
          <select
            id="grade2-week-level"
            className="grade2-week-level-select"
            value={selectedLevel}
            onChange={(event) => startLevel(event.target.value)}
          >
            <option value="">Choose a level</option>
            {LEVELS.map((level) => (
              <option key={level.value} value={level.value}>
                {level.label}
              </option>
            ))}
          </select>
        </div>

        
      </div>
    );
  }

  // LEVEL -1: PLAY WITH THE WEEK
  if (selectedLevel === "-1") {
    const arrangementLocked =
      arrangeFeedback === "correct" || arrangeFeedback === "wrong";

    return (
      <div className="grade2-week-page">
        <div className="grade2-week-topbar">
          <button
            className="grade2-week-back-button"
            type="button"
            onClick={backToLevels}
          >
            ← LEVELS
          </button>
          <span className="grade2-week-level-name">
            Level -1 - Play with the Week
          </span>
        </div>

        <h1>Arrange the Days</h1>

        <section className="grade2-week-question-card">
          <div className="grade2-week-question-number">
            Practice {arrangeCount} | Score: {arrangeScore}
          </div>

          <div className="grade2-week-question">
            Arrange all 7 days in the correct order.
          </div>

          <p className="grade2-week-arrange-instruction">
            Click or drag the days into the correct order.
          </p>

          <div className="grade2-week-arrange-layout">
            <div className="grade2-week-arrange-column">
              <h3>Available Days</h3>

              <div className="grade2-week-available-days">
                {availableDays.map((day) => (
                  <button
                    key={day}
                    type="button"
                    draggable
                    disabled={arrangementLocked}
                    onClick={() => addDay(day)}
                    onDragStart={(event) => {
                      setDraggedDay(day);
                      event.dataTransfer.effectAllowed = "move";
                      event.dataTransfer.setData("text/plain", day);
                    }}
                    onDragEnd={() => setDraggedDay(null)}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            <div className="grade2-week-arrange-column">
              <h3>Selected Days</h3>

              <div
                className="grade2-week-selected-days"
                onDragOver={(event) => event.preventDefault()}
                onDrop={handleDayDrop}
              >
                {arrangedDays.length === 0 ? (
                  <span className="grade2-week-placeholder">
                    Click days on the left.
                  </span>
                ) : (
                  arrangedDays.map((day, index) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => removeDay(day)}
                      disabled={arrangementLocked}
                      title="Click to remove this day"
                    >
                      {index + 1}. {day} ×
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="grade2-week-arrange-actions">
            <button
              type="button"
              onClick={resetArrangement}
              disabled={arrangementLocked}
            >
              Reset
            </button>

            <button
              type="button"
              onClick={submitArrangement}
              disabled={
                arrangedDays.length !== DAYS.length ||
                arrangementLocked
              }
            >
              ✓ Check Order
            </button>
          </div>

          {arrangeFeedback === "correct" && (
            <div className="grade2-week-feedback correct-feedback">
              ✓ Excellent! All 7 days are in the correct order! 🎉
            </div>
          )}

          {arrangeFeedback === "wrong" && (
            <div className="grade2-week-feedback wrong-feedback">
              ✗ Not quite right! Try arranging them again.
            </div>
          )}

          {arrangeFeedback === "incomplete" && (
            <div className="grade2-week-feedback wrong-feedback">
              Please select all 7 days first.
            </div>
          )}
        </section>
      </div>
    );
  }

  // LEVELS 1–4
  return (
    <div className="grade2-week-page">
      <div className="grade2-week-topbar">
        <button
          className="grade2-week-back-button"
          type="button"
          onClick={backToLevels}
        >
          ← LEVELS
        </button>
        <span className="grade2-week-level-name">{selectedLevelLabel}</span>
      </div>

      <h1>Days of the Week</h1>
      <p className="grade2-week-subtitle">{question?.instruction}</p>

      <div className="grade2-week-question-card">
        <div className="grade2-week-question-number">
          Question {questionNumber}
        </div>

        <div className="grade2-week-question">
          {question?.prompt}
        </div>

        <div className="grade2-week-options">
          {options.map((option, index) => {
            const isSelected = selectedAnswer === option;
            const optionClass = [
              "grade2-week-option",
              isSelected && feedback === "correct" ? "is-correct" : "",
              isSelected && feedback === "wrong" ? "is-wrong" : "",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <button
                key={option}
                type="button"
                className={optionClass}
                onClick={() => handleAnswer(option)}
                disabled={selectedAnswer !== null}
              >
                <span className="grade2-week-option-letter">
                  {String.fromCharCode(65 + index)}
                </span>
                <span>{option}</span>
              </button>
            );
          })}
        </div>

        {feedback === "correct" && (
          <div className="grade2-week-feedback correct-feedback">
            Correct! Very good! 🎉
          </div>
        )}

        {feedback === "wrong" && (
          <div className="grade2-week-feedback wrong-feedback">
            Try Again! 😊
          </div>
        )}
      </div>
    </div>
  );
}

export default Grade2Week;