import { useState } from "react";
import Grade2Academics from "../components/Grade2Academics";
import { PointerPicker } from "../components/AppPointer";
import OnlineClassSwitch from "../components/OnlineClass";
import LanguageSwitch from "../components/LanguageSwitch";
import MentalMath from "../components/MentalMath";

import MatchingGame from "../components/MatchingGame";
import VideoGame from "../components/VideoGame";
import Animals from "../components/Animals";
import Plants from "../components/Plants";
import Festivals from "../components/Festivals";
import MyBody from "../components/MyBody";
import QuestionPaper from "../components/QuestionPaper";
import { isAndroidApp, openAppLock } from "../components/androidApp";

import Level1Today from "../components/Level1Today";
import Level2NinnaToday from "../components/Level2NinnaToday";
import Level3DaysBeforeAfter from "../components/Level3DaysBeforeAfter";
import Level4DaysMonths from "../components/Level4DaysMonths";
import Level5SpecialDays from "../components/Level5SpecialDays";
import MixedLevel from "../components/MixedLevel";

import LevelScreen from "../components/LevelScreen";
import InteractiveCalendar from "../components/InteractiveCalendar";
import PlayDayClock from "../components/PlayDayClock";
import Planner from "../components/Planner";
import Cooking from "../components/Cooking";
import BedtimeStories from "../components/BedtimeStories";
import DayPractice from "../components/DayPractice";
import WeekPractice from "../components/WeekPractice";
import WeekQuiz from "../components/WeekQuiz";
import MonthPractice from "../components/MonthPractice";
import MonthQuiz from "../components/MonthQuiz";
import YearPractice from "../components/YearPractice";
import YearQuiz from "../components/YearQuiz";
import DatePractice from "../components/DatePractice";
import DateQuiz from "../components/DateQuiz";
import CustomizedMixedLevel from "../components/CustomizedMixedLevel";
import { MATHS_BANK } from "../components/mixedBanks";

import MoneyLevel1 from "../components/MoneyLevel1";
import MoneyLevel2 from "../components/MoneyLevel2";
import MoneyLevel3 from "../components/MoneyLevel3";
import MoneyLevel4 from "../components/MoneyLevel4";

import VisualLengthLevel1 from "../components/VisualLengthLevel1";
import VisualLengthLevel2 from "../components/VisualLengthLevel2";

// NUMBER SENSE
import NumberSenseMenu from "../components/NumberSenseMenu";
import PictureBasedOrderingMenu from "../components/PictureBasedOrderingMenu";
import AscendingOrder from "../components/AscendingOrder";
import CompareNumbers from "../components/CompareNumbers";
import NumberSense from "../components/NumberSense";
import PictureAscendingOrder from "../components/PictureAscendingOrder";
import AscendingOrderPicture from "../components/ascendingorderpicture";
import DescendingOrderPicture from "../components/descendingorderpicture";
import MixedOrderPicture from "../components/MixedOrderPicture";
import AdditionQuiz from "../components/AdditionQuiz";
import MoreLess from "../components/MoreLess";
import Positioning from "../components/Positioning";
import SubtractionQuiz from "../components/SubtractionQuiz";

import ClockLevel1 from "../components/ClockLevel1";
import ClockLevel2 from "../components/ClockLevel2";
import ClockLevel3 from "../components/ClockLevel3";
import ClockLevel4 from "../components/ClockLevel4";
import ClockPlay from "../components/ClockPlay";
import DayReel from "../components/DayReel";

// ENGLISH - TENALI RAMA
import TenaliRamaGreedyFarmer from "../components/TenaliRamaGreedyFarmer";
import TenaliLessonMenu from "../components/TenaliLessonMenu";
import TenaliStory from "../components/TenaliStory";
import TenaliQuiz from "../components/TenaliQuiz";
import MotherTeresaVideo from "../components/MotherTeresaVideo";
import MotherTeresaLessonMenu from "../components/MotherTeresaLessonMenu";
import MotherTeresaQuiz from "../components/MotherTeresaQuiz";  

// ENGLISH - LION AND THE MOUSE
import LionMouseLessonMenu from "../components/LionMouseLessonMenu";
import LionMouseVideo from "../components/LionMouseVideo";

// TELUGU
import PrepositionQuiz from "../components/PrepositionQuiz";

// EVS

// ROBOTICS (self-contained module: src/new/current/robotics)
import { RoboticsApp } from "../robotics";

// FUN ACTIVITIES (self-contained module: src/new/current/funactivities)
import { FunActivitiesApp } from "../funactivities";

// SPEECH THERAPY
import SpeechTherapy from "../components/SpeechTherapy";

import "./NewHome.css";
// playful colours for children (remove this line to switch it off)
import "./KidTheme.css";
import { KidMascot } from "./KidHomeDecor";

function NewHome({ onOpenMiscellaneous }) {
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedGame, setSelectedGame] = useState(null);
  const [selectedMathsGame, setSelectedMathsGame] = useState(null);
  const [selectedLevel, setSelectedLevel] = useState(null);

  // Calendar navigation
  const [selectedCalendarActivity, setSelectedCalendarActivity] =
    useState(null);

  const [weekQuizLanguage, setWeekQuizLanguage] = useState("en");

  // Month quiz configuration
  const [monthQuizConfig, setMonthQuizConfig] = useState({
    level: "1",
    language: "en",
  });

  // Year quiz configuration
  const [yearQuizConfig, setYearQuizConfig] = useState({
    level: "1",
    language: "en",
  });

  // Date quiz configuration
  const [dateQuizConfig, setDateQuizConfig] = useState({
    level: "1",
    language: "en",
  });

  // English navigation
  const [selectedEnglishTopic, setSelectedEnglishTopic] = useState(null);
  const [selectedTenaliOption, setSelectedTenaliOption] = useState(null);
  const [selectedMotherTeresaOption, setSelectedMotherTeresaOption] =
  useState(null);
  // Lion and the Mouse navigation
  const [selectedLionMouseOption, setSelectedLionMouseOption] =
    useState(null);

  // Telugu navigation
  const [selectedTeluguOption, setSelectedTeluguOption] = useState(null);
  const [selectedTeluguQuizTopic, setSelectedTeluguQuizTopic] =
    useState(null);

  // Money navigation
  const [selectedMoneyGame, setSelectedMoneyGame] = useState(false);
  const [selectedMoneyLevel, setSelectedMoneyLevel] = useState(null);

  // Length navigation
  const [selectedMeasureGame, setSelectedMeasureGame] = useState(false);
  const [selectedMeasureLevel, setSelectedMeasureLevel] = useState(null);

  // Number Sense navigation
  const [selectedNumberSenseMenu, setSelectedNumberSenseMenu] =
    useState(false);
  const [selectedNumberSenseActivity, setSelectedNumberSenseActivity] =
    useState(null);

  // Foundational Numeracy navigation
  const [selectedFoundationalNumeracy, setSelectedFoundationalNumeracy] =
    useState(false);
  const [selectedFoundationalActivity, setSelectedFoundationalActivity] =
    useState(null);

  // Clock navigation
  const [selectedClockLevel, setSelectedClockLevel] = useState(null);

  /* =========================================
     ROBOTICS
  ========================================= */

  if (selectedSubject === "Fun Activities") {
    return (
      <FunActivitiesApp
        onExit={() => setSelectedSubject(null)}
        soundBaseUrl={`${process.env.PUBLIC_URL}/sounds`}
      />
    );
  }

  /* =========================================
     SPEECH THERAPY (menu: components/SpeechTherapy.jsx)
  ========================================= */

  if (selectedSubject === "Question Paper") {
    return <QuestionPaper onBack={() => setSelectedSubject(null)} />;
  }

  if (selectedSubject === "Planner") {
    return <Planner onBack={() => setSelectedSubject(null)} />;
  }

  if (selectedSubject === "Cooking") {
    return <Cooking onBack={() => setSelectedSubject(null)} />;
  }

  if (selectedSubject === "Bedtime Stories") {
    return <BedtimeStories onBack={() => setSelectedSubject(null)} />;
  }

  if (selectedSubject === "Speech Therapy") {
    return <SpeechTherapy onExit={() => setSelectedSubject(null)} />;
  }

  if (selectedSubject === "Robotics") {
    return (
      <RoboticsApp
        onExit={() => setSelectedSubject(null)}
        assetBaseUrl={`${process.env.PUBLIC_URL}/robotics-assets`}
      />
    );
  }

  /* =========================================
     EVS - ANIMALS
  ========================================= */

  if (selectedGame === "animals") {
    return <Animals onBack={() => setSelectedGame(null)} />;
  }

  /* =========================================
     EVS - PLANTS
  ========================================= */

  if (selectedGame === "plants") {
    return <Plants onBack={() => setSelectedGame(null)} />;
  }

  /* =========================================
     EVS - FESTIVALS
  ========================================= */

  if (selectedGame === "festivals") {
    return <Festivals onBack={() => setSelectedGame(null)} />;
  }

  /* =========================================
     EVS - MY BODY
  ========================================= */

  if (selectedGame === "myBody") {
    return <MyBody onBack={() => setSelectedGame(null)} />;
  }

  /* =========================================
     EVS - MISCELLANEOUS MENU
  ========================================= */

  if (selectedGame === "miscellaneous") {
    return (
      <div className="new-page">
        <button
          className="top-back-button"
          onClick={() => setSelectedGame(null)}
          type="button"
        >
          ← BACK
        </button>

        <h1>Miscellaneous</h1>

        <div className="game-tabs">
          <button
            className="game-card"
            onClick={() => setSelectedGame("match")}
            type="button"
          >
            <div className="game-icon">🧩</div>
            <span>Match Game</span>
          </button>

          <button
            className="game-card"
            onClick={() => setSelectedGame("video")}
            type="button"
          >
            <div className="game-icon">🎬</div>
            <span>Video Game</span>
          </button>
        </div>
      </div>
    );
  }

  /* =========================================
     EVS - MATCHING GAME
  ========================================= */

  if (selectedGame === "match") {
    return (
      <MatchingGame
        onBack={() => setSelectedGame("miscellaneous")}
      />
    );
  }

  /* =========================================
     EVS - VIDEO GAME
  ========================================= */

  if (selectedGame === "video") {
    return (
      <VideoGame
        onBack={() => setSelectedGame("miscellaneous")}
      />
    );
  }

  /* =========================================
     MATHS - MENTAL MATH
  ========================================= */

  /* =========================================
     MATHS - MIXED LEVEL (all maths topics)
  ========================================= */

  if (selectedMathsGame === "mathsMixed") {
    return (
      <CustomizedMixedLevel
        bank={MATHS_BANK}
        onBack={() => setSelectedMathsGame(null)}
      />
    );
  }

  if (selectedMathsGame === "mentalMath") {
    return (
      <MentalMath
        onBack={() => setSelectedMathsGame(null)}
      />
    );
  }

  /* =========================================
     MATHS - CALENDAR MENU
  ========================================= */

  if (
    selectedMathsGame === "levels" &&
    selectedCalendarActivity === null &&
    selectedLevel === null
  ) {
    return (
      <div className="new-page">
        <button
          className="top-back-button"
          onClick={() => setSelectedMathsGame(null)}
          type="button"
        >
          ← BACK
        </button>

        <h1>Calendar</h1>
        <p className="number-sense-subtitle">Choose an activity</p>

        <div className="game-tabs calendar-game-tabs">
          <button
            className="game-card"
            onClick={() => setSelectedCalendarActivity("play")}
            type="button"
          >
            <div className="game-icon">📅</div>
            <span>Play with Calendar</span>
          </button>

          <button
            className="game-card"
            onClick={() => setSelectedCalendarActivity("levels")}
            type="button"
          >
            <div className="game-icon">📝</div>
            <span>miscellaneous</span>
          </button>

          {/* PLAY WITH DAY AND CLOCK */}
          <button
            className="game-card"
            onClick={() => setSelectedCalendarActivity("dayClock")}
            type="button"
          >
            <div className="game-icon">🗓️ 🕒</div>
            <span>Play with Day and Clock</span>
          </button>

          {/* DAY PRACTICE */}
          <button
            className="game-card"
            onClick={() => setSelectedCalendarActivity("dayPractice")}
            type="button"
          >
            <div className="game-icon">☀️</div>
            <span>Day</span>
          </button>

          {/* WEEK PRACTICE */}
          <button
            className="game-card calendar-activity-card week-card"
            onClick={() => setSelectedCalendarActivity("weekPractice")}
            type="button"
          >
            <div className="game-icon calendar-activity-icon">📆</div>
            <span>Week</span>
          </button>

          {/* MONTH PRACTICE */}
          <button
            className="game-card calendar-activity-card month-card"
            onClick={() => setSelectedCalendarActivity("monthPractice")}
            type="button"
          >
            <div className="game-icon calendar-activity-icon">🌙</div>
            <span>Month</span>
          </button>

          {/* DATE PRACTICE */}
          <button
            className="game-card calendar-activity-card date-card"
            onClick={() => setSelectedCalendarActivity("datePractice")}
            type="button"
          >
            <div className="game-icon calendar-activity-icon">🔢</div>
            <span>Date</span>
          </button>

          {/* YEAR PRACTICE */}
          <button
            className="game-card calendar-activity-card year-card"
            onClick={() => setSelectedCalendarActivity("yearPractice")}
            type="button"
          >
            <div className="game-icon calendar-activity-icon">🎆</div>
            <span>Year</span>
          </button>

          {/* GRADE 2 ACADEMICS */}
          <button
            className="game-card calendar-activity-card"
            onClick={() => setSelectedCalendarActivity("grade2Academics")}
            type="button"
          >
            <div className="game-icon calendar-activity-icon">📚</div>
            <span>Grade 2 (Academics)</span>
          </button>

          {/* CUSTOMIZED MIXED LEVEL */}
          <button
            className="game-card calendar-activity-card"
            onClick={() => setSelectedCalendarActivity("customizedMixed")}
            type="button"
          >
            <div className="game-icon calendar-activity-icon">🎯</div>
            <span>Customized Mixed Level</span>
          </button>
        </div>
      </div>
    );
  }

  /* =========================================
     CALENDAR - CUSTOMIZED MIXED LEVEL
  ========================================= */

  if (
    selectedMathsGame === "levels" &&
    selectedCalendarActivity === "customizedMixed"
  ) {
    return (
      <CustomizedMixedLevel
        onBack={() => setSelectedCalendarActivity(null)}
      />
    );
  }

  /* =========================================
     CALENDAR - GRADE 2 ACADEMICS
  ========================================= */

  if (
    selectedMathsGame === "levels" &&
    selectedCalendarActivity === "grade2Academics"
  ) {
    return (
      <Grade2Academics
        onBack={() => setSelectedCalendarActivity(null)}
      />
    );
  }

  /* =========================================
     CALENDAR - PLAY WITH CALENDAR
  ========================================= */

  if (
    selectedMathsGame === "levels" &&
    selectedCalendarActivity === "play"
  ) {
    return (
      <InteractiveCalendar
        onBack={() => setSelectedCalendarActivity(null)}
      />
    );
  }

  /* =========================================
     CALENDAR - DAY PRACTICE
  ========================================= */

  if (
    selectedMathsGame === "levels" &&
    selectedCalendarActivity === "dayPractice"
  ) {
    return (
      <DayPractice
        onBack={() => setSelectedCalendarActivity(null)}
      />
    );
  }

  /* =========================================
     CALENDAR - WEEK PRACTICE
  ========================================= */

  if (
    selectedMathsGame === "levels" &&
    selectedCalendarActivity === "weekPractice"
  ) {
    return (
      <WeekPractice
        onBack={() => setSelectedCalendarActivity(null)}
        onStartQuiz={(language) => {
          setWeekQuizLanguage(language);
          setSelectedCalendarActivity("weekQuiz");
        }}
      />
    );
  }

  /* =========================================
     CALENDAR - WEEK QUIZ
  ========================================= */

  if (
    selectedMathsGame === "levels" &&
    selectedCalendarActivity === "weekQuiz"
  ) {
    return (
      <WeekQuiz
        language={weekQuizLanguage}
        onBack={() => setSelectedCalendarActivity("weekPractice")}
      />
    );
  }

  /* =========================================
     CALENDAR - MONTH PRACTICE
  ========================================= */

  if (
    selectedMathsGame === "levels" &&
    selectedCalendarActivity === "monthPractice"
  ) {
    return (
      <MonthPractice
        onBack={() => setSelectedCalendarActivity(null)}
        onStartQuiz={(config) => {
          setMonthQuizConfig(config);
          setSelectedCalendarActivity("monthQuiz");
        }}
      />
    );
  }

  /* =========================================
     CALENDAR - MONTH QUIZ
  ========================================= */

  if (
    selectedMathsGame === "levels" &&
    selectedCalendarActivity === "monthQuiz"
  ) {
    return (
      <MonthQuiz
        level={monthQuizConfig.level}
        language={monthQuizConfig.language}
        onBack={() => setSelectedCalendarActivity("monthPractice")}
      />
    );
  }

  /* =========================================
     CALENDAR - DATE PRACTICE
  ========================================= */

  if (
    selectedMathsGame === "levels" &&
    selectedCalendarActivity === "datePractice"
  ) {
    return (
      <DatePractice
        onBack={() => setSelectedCalendarActivity(null)}
        onStartQuiz={(config) => {
          setDateQuizConfig(config);
          setSelectedCalendarActivity("dateQuiz");
        }}
      />
    );
  }

  /* =========================================
     CALENDAR - DATE QUIZ
  ========================================= */

  if (
    selectedMathsGame === "levels" &&
    selectedCalendarActivity === "dateQuiz"
  ) {
    return (
      <DateQuiz
        level={dateQuizConfig.level}
        language={dateQuizConfig.language}
        onBack={() => setSelectedCalendarActivity("datePractice")}
      />
    );
  }

  /* =========================================
     CALENDAR - YEAR PRACTICE
  ========================================= */

  if (
    selectedMathsGame === "levels" &&
    selectedCalendarActivity === "yearPractice"
  ) {
    return (
      <YearPractice
        onBack={() => setSelectedCalendarActivity(null)}
        onStartQuiz={(config) => {
          setYearQuizConfig(config);
          setSelectedCalendarActivity("yearQuiz");
        }}
      />
    );
  }

  /* =========================================
     CALENDAR - YEAR QUIZ
  ========================================= */

  if (
    selectedMathsGame === "levels" &&
    selectedCalendarActivity === "yearQuiz"
  ) {
    return (
      <YearQuiz
        level={yearQuizConfig.level}
        language={yearQuizConfig.language}
        onBack={() => setSelectedCalendarActivity("yearPractice")}
      />
    );
  }

  /* =========================================
     CALENDAR - PLAY WITH DAY AND CLOCK
  ========================================= */

  if (
    selectedMathsGame === "levels" &&
    selectedCalendarActivity === "dayClock"
  ) {
    return (
      <PlayDayClock
        onBack={() => setSelectedCalendarActivity(null)}
      />
    );
  }

  /* =========================================
     CALENDAR - EXISTING LEVELS
  ========================================= */

  if (
    selectedMathsGame === "levels" &&
    selectedCalendarActivity === "levels" &&
    selectedLevel === null
  ) {
    return (
      <LevelScreen
        onBack={() => setSelectedCalendarActivity(null)}
        onSelectLevel={(level) => setSelectedLevel(level)}
      />
    );
  }

  /* =========================================
     DAY QUIZ - LEVEL 1
  ========================================= */

  if (selectedLevel === "level1") {
    return (
      <Level1Today
        onBack={() => {
          setSelectedLevel(null);
          setSelectedCalendarActivity("levels");
        }}
      />
    );
  }

  /* =========================================
     DAY QUIZ - LEVEL 2
  ========================================= */

  if (selectedLevel === "level2") {
    return (
      <Level2NinnaToday
        onBack={() => {
          setSelectedLevel(null);
          setSelectedCalendarActivity("levels");
        }}
      />
    );
  }

  /* =========================================
     DAY QUIZ - LEVEL 3
  ========================================= */

  if (selectedLevel === "level3") {
    return (
      <Level3DaysBeforeAfter
        onBack={() => {
          setSelectedLevel(null);
          setSelectedCalendarActivity("levels");
        }}
      />
    );
  }

  /* =========================================
     DAY QUIZ - LEVEL 4
  ========================================= */

  if (selectedLevel === "level4") {
    return (
      <Level4DaysMonths
        onBack={() => {
          setSelectedLevel(null);
          setSelectedCalendarActivity("levels");
        }}
      />
    );
  }

  /* =========================================
     DAY QUIZ - LEVEL 5
  ========================================= */

  if (selectedLevel === "level5") {
    return (
      <Level5SpecialDays
        onBack={() => {
          setSelectedLevel(null);
          setSelectedCalendarActivity("levels");
        }}
      />
    );
  }

  /* =========================================
     DAY QUIZ - MIXED LEVEL
  ========================================= */

  if (selectedLevel === "mixed") {
    return (
      <MixedLevel
        onBack={() => {
          setSelectedLevel(null);
          setSelectedCalendarActivity("levels");
        }}
      />
    );
  }

  /* =========================================
     MONEY - LEVEL SELECTION
  ========================================= */

  if (selectedMoneyGame && selectedMoneyLevel === null) {
    return (
      <div className="new-page">
        <button
          className="top-back-button"
          onClick={() => {
            setSelectedMoneyGame(false);
            setSelectedMoneyLevel(null);
          }}
          type="button"
        >
          ← BACK
        </button>

        <h1>Money</h1>

        <div className="game-tabs">
          <button
            className="game-card"
            onClick={() => setSelectedMoneyLevel("level1")}
            type="button"
          >
            <div className="game-icon">💵</div>
            <span>Level 1</span>
          </button>

          <button
            className="game-card"
            onClick={() => setSelectedMoneyLevel("level2")}
            type="button"
          >
            <div className="game-icon">💰</div>
            <span>Level 2</span>
          </button>

          <button
            className="game-card"
            onClick={() => setSelectedMoneyLevel("level3")}
            type="button"
          >
            <div className="game-icon">🛍️</div>
            <span>Level 3</span>
          </button>

          <button
            className="game-card"
            onClick={() => setSelectedMoneyLevel("level4")}
            type="button"
          >
            <div className="game-icon">💳</div>
            <span>Level 4</span>
          </button>
        </div>
      </div>
    );
  }

  /* =========================================
     MONEY - LEVEL 1
  ========================================= */

  if (selectedMoneyGame && selectedMoneyLevel === "level1") {
    return <MoneyLevel1 onBack={() => setSelectedMoneyLevel(null)} />;
  }

  /* =========================================
     MONEY - LEVEL 2
  ========================================= */

  if (selectedMoneyGame && selectedMoneyLevel === "level2") {
    return <MoneyLevel2 onBack={() => setSelectedMoneyLevel(null)} />;
  }

  /* =========================================
     MONEY - LEVEL 3
  ========================================= */

  if (selectedMoneyGame && selectedMoneyLevel === "level3") {
    return <MoneyLevel3 onBack={() => setSelectedMoneyLevel(null)} />;
  }

  /* =========================================
     MONEY - LEVEL 4
  ========================================= */

  if (selectedMoneyGame && selectedMoneyLevel === "level4") {
    return <MoneyLevel4 onBack={() => setSelectedMoneyLevel(null)} />;
  }

  /* =========================================
     LENGTH - LEVEL SELECTION
  ========================================= */

  if (selectedMeasureGame && selectedMeasureLevel === null) {
    return (
      <div className="new-page">
        <button
          className="top-back-button"
          onClick={() => {
            setSelectedMeasureGame(false);
            setSelectedMeasureLevel(null);
          }}
          type="button"
        >
          ← BACK
        </button>

        <h1>Length</h1>

        <div className="game-tabs">
          <button
            className="game-card"
            onClick={() => setSelectedMeasureLevel("visualLength")}
            type="button"
          >
            <div className="game-icon">📏</div>
            <span>Level 1</span>
            <span>Visual Length</span>
          </button>

          <button
            className="game-card"
            onClick={() => setSelectedMeasureLevel("visualLength2")}
            type="button"
          >
            <div className="game-icon">📐</div>
            <span>Level 2</span>
            <span>Visual Length</span>
          </button>
        </div>
      </div>
    );
  }

  /* =========================================
     LENGTH - LEVEL 1
  ========================================= */

  if (selectedMeasureGame && selectedMeasureLevel === "visualLength") {
    return (
      <VisualLengthLevel1
        onBack={() => setSelectedMeasureLevel(null)}
      />
    );
  }

  /* =========================================
     LENGTH - LEVEL 2
  ========================================= */

  if (selectedMeasureGame && selectedMeasureLevel === "visualLength2") {
    return (
      <VisualLengthLevel2
        onBack={() => setSelectedMeasureLevel(null)}
      />
    );
  }

  /* =========================================
     CLOCK - LEVEL SELECTION
  ========================================= */

  if (
    selectedMathsGame === "clock" &&
    selectedClockLevel === null
  ) {
    return (
      <div className="new-page">
        <button
          className="top-back-button"
          onClick={() => {
            setSelectedMathsGame(null);
            setSelectedClockLevel(null);
          }}
          type="button"
        >
          ← BACK
        </button>

        <h1>Clock</h1>

        <p className="number-sense-subtitle">
          Choose a level
        </p>

        <div className="game-tabs">
          <button
            className="game-card"
            onClick={() => setSelectedClockLevel("level1")}
            type="button"
          >
            <div className="game-icon">🕒</div>
            <span>Level 1</span>
            <span>Read the Clock</span>
          </button>

          <button
            className="game-card"
            onClick={() => setSelectedClockLevel("level2")}
            type="button"
          >
            <div className="game-icon">⏰</div>
            <span>Level 2</span>
            <span>Set the Time</span>
          </button>

          <button
            className="game-card"
            onClick={() => setSelectedClockLevel("level3")}
            type="button"
          >
            <div className="game-icon">🕰️</div>
            <span>Level 3</span>
            <span>Read Every Minute (00–59)</span>
          </button>

          <button
            className="game-card"
            onClick={() => setSelectedClockLevel("level4")}
            type="button"
          >
            <div className="game-icon">⏱️</div>
            <span>Level 4</span>
            <span>Set Every Minute (00–59)</span>
          </button>

          <button
            className="game-card"
            onClick={() => setSelectedClockLevel("play")}
            type="button"
          >
            <div className="game-icon">🎮</div>
            <span>Play with Clock</span>
          </button>

          <button
            className="game-card"
            onClick={() => setSelectedClockLevel("rhythm")}
            type="button"
          >
            <div className="game-icon">🎞️</div>
            <span>Daily Rhythm</span>
          </button>
        </div>
      </div>
    );
  }

  /* =========================================
     PLAY WITH CLOCK
  ========================================= */

  if (
    selectedMathsGame === "clock" &&
    selectedClockLevel === "play"
  ) {
    return (
      <ClockPlay
        onBack={() => setSelectedClockLevel(null)}
      />
    );
  }

  /* =========================================
     DAILY RHYTHM (clock and the day as a film reel)
  ========================================= */

  if (
    selectedMathsGame === "clock" &&
    selectedClockLevel === "rhythm"
  ) {
    return (
      <DayReel
        onBack={() => setSelectedClockLevel(null)}
      />
    );
  }

  /* =========================================
     CLOCK - LEVEL 1
  ========================================= */

  if (
    selectedMathsGame === "clock" &&
    selectedClockLevel === "level1"
  ) {
    return (
      <ClockLevel1
        onBack={() => setSelectedClockLevel(null)}
      />
    );
  }

  /* =========================================
     CLOCK - LEVEL 2
  ========================================= */

  if (
    selectedMathsGame === "clock" &&
    selectedClockLevel === "level2"
  ) {
    return (
      <ClockLevel2
        onBack={() => setSelectedClockLevel(null)}
      />
    );
  }

  /* =========================================
     CLOCK - LEVEL 3
  ========================================= */

  if (
    selectedMathsGame === "clock" &&
    selectedClockLevel === "level3"
  ) {
    return (
      <ClockLevel3
        onBack={() => setSelectedClockLevel(null)}
      />
    );
  }

  /* =========================================
     CLOCK - LEVEL 4
  ========================================= */

  if (
    selectedMathsGame === "clock" &&
    selectedClockLevel === "level4"
  ) {
    return (
      <ClockLevel4
        onBack={() => setSelectedClockLevel(null)}
      />
    );
  }

  /* =========================================
     FOUNDATIONAL NUMERACY - MENU
  ========================================= */

  if (
    selectedFoundationalNumeracy &&
    selectedFoundationalActivity === null
  ) {
    return (
      <div className="new-page foundational-numeracy-page">
        <button
          className="top-back-button"
          onClick={() => setSelectedFoundationalNumeracy(false)}
          type="button"
        >
          ← BACK
        </button>

        <h1>Foundational Numeracy</h1>

        <p className="number-sense-subtitle">
          Choose an activity
        </p>

        <div className="game-tabs">
          <button
            className="game-card"
            onClick={() =>
              setSelectedFoundationalActivity("pictureOrdering")
            }
            type="button"
          >
            <div className="game-icon">🖼️</div>
            <span>Picture Based Ordering</span>
          </button>

          <button
            className="game-card"
            onClick={() => setSelectedFoundationalActivity("moreLess")}
            type="button"
          >
            <div className="game-icon">🍎</div>
            <span>Less / More</span>
          </button>

          <button
            className="game-card"
            onClick={() => setSelectedFoundationalActivity("positioning")}
            type="button"
          >
            <div className="game-icon">📍</div>
            <span>Positioning</span>
          </button>
        </div>
      </div>
    );
  }

  /* =========================================
     FOUNDATIONAL NUMERACY - LESS / MORE
  ========================================= */

  if (
    selectedFoundationalNumeracy &&
    selectedFoundationalActivity === "moreLess"
  ) {
    return (
      <MoreLess
        onBack={() => setSelectedFoundationalActivity(null)}
      />
    );
  }

  /* =========================================
     FOUNDATIONAL NUMERACY - POSITIONING
  ========================================= */

  if (
    selectedFoundationalNumeracy &&
    selectedFoundationalActivity === "positioning"
  ) {
    return (
      <Positioning
        onBack={() => setSelectedFoundationalActivity(null)}
      />
    );
  }

  /* =========================================
     FOUNDATIONAL NUMERACY - PICTURE ORDERING
  ========================================= */

  if (
    selectedFoundationalNumeracy &&
    selectedFoundationalActivity === "pictureOrdering"
  ) {
    return (
      <PictureBasedOrderingMenu
        onBack={() => setSelectedFoundationalActivity(null)}
        onSelectActivity={(activity) => {
          setSelectedFoundationalActivity(activity);
        }}
      />
    );
  }

  /* =========================================
     NUMBER SENSE - MENU
  ========================================= */

  if (selectedNumberSenseMenu && selectedNumberSenseActivity === null) {
    return (
      <NumberSenseMenu
        onBack={() => setSelectedNumberSenseMenu(false)}
        onSelectActivity={(activity) => {
          setSelectedNumberSenseActivity(activity);
        }}
      />
    );
  }

  /* =========================================
     NUMBER SENSE - COMPARE NUMBERS
  ========================================= */

  if (
    selectedNumberSenseMenu &&
    selectedNumberSenseActivity === "compare"
  ) {
    return (
      <CompareNumbers
        onBack={() => setSelectedNumberSenseActivity(null)}
      />
    );
  }

  /* =========================================
     NUMBER SENSE - ASCENDING ORDER
  ========================================= */

  if (
    selectedNumberSenseMenu &&
    selectedNumberSenseActivity === "ascending"
  ) {
    return (
      <AscendingOrder
        onBack={() => setSelectedNumberSenseActivity(null)}
      />
    );
  }

  /* =========================================
     NUMBER SENSE - NEW ASCENDING ORDER
  ========================================= */

  if (
    selectedFoundationalNumeracy &&
    selectedFoundationalActivity === "ascendingNew"
  ) {
    return (
      <AscendingOrderPicture
        onBack={() => setSelectedFoundationalActivity(null)}
      />
    );
  }

  /* =========================================
     NUMBER SENSE - DESCENDING ORDER
  ========================================= */

  if (
    selectedFoundationalNumeracy &&
    selectedFoundationalActivity === "descending"
  ) {
    return (
      <DescendingOrderPicture
        onBack={() => setSelectedFoundationalActivity(null)}
      />
    );
  }

  /* =========================================
     NUMBER SENSE - MIXED ORDER
  ========================================= */

  if (
    selectedFoundationalNumeracy &&
    selectedFoundationalActivity === "mixed"
  ) {
    return (
      <MixedOrderPicture
        onBack={() => setSelectedFoundationalActivity(null)}
      />
    );
  }

  /* =========================================
     NUMBER SENSE - WORD PROBLEMS
  ========================================= */

  if (
    selectedNumberSenseMenu &&
    selectedNumberSenseActivity === "numberSense"
  ) {
    return (
      <NumberSense
        onBack={() => setSelectedNumberSenseActivity(null)}
      />
    );
  }

  /* =========================================
     NUMBER SENSE - PICTURE ASCENDING ORDER
  ========================================= */

  if (
    selectedNumberSenseMenu &&
    selectedNumberSenseActivity === "pictureAscending"
  ) {
    return (
      <PictureAscendingOrder
        onBack={() => setSelectedNumberSenseActivity(null)}
      />
    );
  }

  /* =========================================
     NUMBER SENSE - ADDITION QUIZ
  ========================================= */

  if (
    selectedNumberSenseMenu &&
    selectedNumberSenseActivity === "addition"
  ) {
    return (
      <AdditionQuiz
        onBack={() => setSelectedNumberSenseActivity(null)}
      />
    );
  }

  /* =========================================
     NUMBER SENSE - SUBTRACTION QUIZ
  ========================================= */

  if (
    selectedNumberSenseMenu &&
    selectedNumberSenseActivity === "subtraction"
  ) {
    return (
      <SubtractionQuiz
        onBack={() => setSelectedNumberSenseActivity(null)}
      />
    );
  }

  /* =========================================
     ENGLISH - TENALI RAMA
  ========================================= */

  if (selectedEnglishTopic === "tenali") {
    if (selectedTenaliOption === "story") {
      return (
        <TenaliStory
          onBack={() => setSelectedTenaliOption(null)}
        />
      );
    }

    if (selectedTenaliOption === "quiz") {
      return (
        <TenaliQuiz
          onBack={() => setSelectedTenaliOption(null)}
        />
      );
    }

    return (
      <TenaliLessonMenu
        onStory={() => setSelectedTenaliOption("story")}
        onQuiz={() => setSelectedTenaliOption("quiz")}
        onBack={() => {
          setSelectedEnglishTopic(null);
          setSelectedTenaliOption(null);
        }}
      />
    );
  }

  /* =========================================
     ENGLISH - LION AND THE MOUSE
  ========================================= */

  if (selectedEnglishTopic === "lionMouse") {
    if (selectedLionMouseOption === "video") {
      return (
        <LionMouseVideo
          onBack={() => setSelectedLionMouseOption(null)}
        />
      );
    }

    if (selectedLionMouseOption === "quiz") {
      return (
        <div className="new-page">
          <button
            className="top-back-button"
            type="button"
            onClick={() => setSelectedLionMouseOption(null)}
          >
            ← BACK
          </button>

          <h1>Lion and the Mouse</h1>

          <div className="coming-soon">
            <h2>Quiz</h2>
            <p>Coming Soon!</p>
          </div>
        </div>
      );
    }

    return (
      <LionMouseLessonMenu
        onVideo={() => setSelectedLionMouseOption("video")}
        onQuiz={() => setSelectedLionMouseOption("quiz")}
        onBack={() => {
          setSelectedEnglishTopic(null);
          setSelectedLionMouseOption(null);
        }}
      />
    );
  }

  /* =========================================
     ENGLISH - MOTHER TERESA
  ========================================= */

 /* =========================================
   ENGLISH - MOTHER TERESA
========================================= */

/* =========================================
   ENGLISH - MOTHER TERESA
========================================= */

if (selectedEnglishTopic === "motherTeresa") {

  if (selectedMotherTeresaOption === "video") {
    return (
      <MotherTeresaVideo
        onBack={() => setSelectedMotherTeresaOption(null)}
      />
    );
  }

  if (selectedMotherTeresaOption === "quiz") {
    return (
      <MotherTeresaQuiz
        onBack={() => setSelectedMotherTeresaOption(null)}
      />
    );
  }

  return (
    <div className="new-page">
      <button
        className="top-back-button"
        onClick={() => {
          setSelectedEnglishTopic(null);
          setSelectedMotherTeresaOption(null);
        }}
        type="button"
      >
        ← BACK
      </button>

      <h1>Mother Teresa and the Lost Puppy</h1>

      <div className="game-tabs">
        <button
          className="english-lesson-card"
          onClick={() => setSelectedMotherTeresaOption("video")}
          type="button"
        >
          <div className="english-lesson-icon">🎬</div>
          <span>Videos</span>
        </button>

        <button
          className="english-lesson-card"
          onClick={() => setSelectedMotherTeresaOption("quiz")}
          type="button"
        >
          <div className="english-lesson-icon">📝</div>
          <span>Quiz</span>
        </button>
      </div>
    </div>
  );
}

  /* =========================================
     TELUGU - PREPOSITION QUIZ PAGE
  ========================================= */

  if (
    selectedSubject === "Telugu" &&
    selectedTeluguOption === "quiz" &&
    selectedTeluguQuizTopic === "preposition"
  ) {
    return (
      <PrepositionQuiz
        onBack={() => setSelectedTeluguQuizTopic(null)}
      />
    );
  }

  /* =========================================
     TELUGU - QUIZ TOPICS
  ========================================= */

  if (
    selectedSubject === "Telugu" &&
    selectedTeluguOption === "quiz"
  ) {
    return (
      <div className="new-page">
        <button
          className="top-back-button"
          onClick={() => setSelectedTeluguOption(null)}
          type="button"
        >
          ← BACK
        </button>

        <h1>తెలుగు - Quiz</h1>

        <div className="game-tabs">
          <button
            className="game-card"
            onClick={() => setSelectedTeluguQuizTopic("preposition")}
            type="button"
          >
            <div className="game-icon">📝</div>
            <span>Preposition</span>
          </button>
        </div>
      </div>
    );
  }

  /* =========================================
     SUBJECT PAGE
  ========================================= */

  if (selectedSubject) {
    return (
      <div className="new-page">
        <button
          className="top-back-button"
          onClick={() => {
            setSelectedSubject(null);
            setSelectedGame(null);
            setSelectedMathsGame(null);
            setSelectedCalendarActivity(null);
            setSelectedLevel(null);
            setSelectedEnglishTopic(null);
            setSelectedTenaliOption(null);
            setSelectedLionMouseOption(null);
            setSelectedTeluguOption(null);
            setSelectedTeluguQuizTopic(null);
            setSelectedMoneyGame(false);
            setSelectedMoneyLevel(null);
            setSelectedMeasureGame(false);
            setSelectedMeasureLevel(null);
            setSelectedNumberSenseMenu(false);
            setSelectedNumberSenseActivity(null);
            setSelectedFoundationalNumeracy(false);
            setSelectedFoundationalActivity(null);
            setSelectedClockLevel(null);
          }}
          type="button"
        >
          ← BACK
        </button>

        <h1>{selectedSubject}</h1>

        {/* EVS */}

        {selectedSubject === "EVS" ? (
          <div className="game-tabs">
            <button
              className="game-card"
              onClick={() => setSelectedGame("animals")}
              type="button"
            >
              <div className="game-icon">🐘</div>
              <span>Animals</span>
            </button>

            <button
              className="game-card"
              onClick={() => setSelectedGame("plants")}
              type="button"
            >
              <div className="game-icon">🌳</div>
              <span>Plants</span>
            </button>

            <button
              className="game-card"
              onClick={() => setSelectedGame("festivals")}
              type="button"
            >
              <div className="game-icon">🎉</div>
              <span>Festivals</span>
            </button>

            <button
              className="game-card"
              onClick={() => setSelectedGame("myBody")}
              type="button"
            >
              <div className="game-icon">🖐️</div>
              <span>My Body</span>
            </button>

            <button
              className="game-card"
              onClick={() => setSelectedGame("miscellaneous")}
              type="button"
            >
              <div className="game-icon">📚</div>
              <span>Miscellaneous</span>
            </button>

          </div>
        ) : selectedSubject === "Maths" ? (
          /* MATHS */

          <div className="game-tabs maths-tabs">

            {/* CALENDAR */}
            <button
              className="game-card"
              onClick={() => {
                setSelectedMathsGame("levels");
                setSelectedCalendarActivity(null);
                setSelectedLevel(null);
                setSelectedMoneyGame(false);
                setSelectedMoneyLevel(null);
                setSelectedMeasureGame(false);
                setSelectedMeasureLevel(null);
                setSelectedNumberSenseMenu(false);
                setSelectedNumberSenseActivity(null);
                setSelectedFoundationalNumeracy(false);
                setSelectedFoundationalActivity(null);
                setSelectedClockLevel(null);
              }}
              type="button"
            >
              <div className="game-icon">📅</div>
              <span>Calendar</span>
            </button>

            {/* MONEY */}
            <button
              className="game-card"
              onClick={() => {
                setSelectedMoneyGame(true);
                setSelectedMoneyLevel(null);
                setSelectedMathsGame(null);
                setSelectedLevel(null);
                setSelectedMeasureGame(false);
                setSelectedMeasureLevel(null);
                setSelectedNumberSenseMenu(false);
                setSelectedNumberSenseActivity(null);
                setSelectedFoundationalNumeracy(false);
                setSelectedFoundationalActivity(null);
                setSelectedClockLevel(null);
              }}
              type="button"
            >
              <div className="game-icon">💰</div>
              <span>Money</span>
            </button>

            {/* LENGTH */}
            <button
              className="game-card"
              onClick={() => {
                setSelectedMeasureGame(true);
                setSelectedMeasureLevel(null);
                setSelectedMathsGame(null);
                setSelectedLevel(null);
                setSelectedMoneyGame(false);
                setSelectedMoneyLevel(null);
                setSelectedNumberSenseMenu(false);
                setSelectedNumberSenseActivity(null);
                setSelectedFoundationalNumeracy(false);
                setSelectedFoundationalActivity(null);
                setSelectedClockLevel(null);
              }}
              type="button"
            >
              <div className="game-icon">📏</div>
              <span>Length</span>
            </button>

            {/* CLOCK */}
            <button
              className="game-card"
              onClick={() => {
                setSelectedMathsGame("clock");
                setSelectedClockLevel(null);
                setSelectedLevel(null);
                setSelectedMoneyGame(false);
                setSelectedMoneyLevel(null);
                setSelectedMeasureGame(false);
                setSelectedMeasureLevel(null);
                setSelectedNumberSenseMenu(false);
                setSelectedNumberSenseActivity(null);
                setSelectedFoundationalNumeracy(false);
                setSelectedFoundationalActivity(null);
              }}
              type="button"
            >
              <div className="game-icon">🕒</div>
              <span>Clock</span>
            </button>

            {/* NUMBER SENSE */}
            <button
              className="game-card"
              onClick={() => {
                setSelectedNumberSenseMenu(true);
                setSelectedNumberSenseActivity(null);
                setSelectedMathsGame(null);
                setSelectedLevel(null);
                setSelectedMoneyGame(false);
                setSelectedMoneyLevel(null);
                setSelectedMeasureGame(false);
                setSelectedMeasureLevel(null);
                setSelectedFoundationalNumeracy(false);
                setSelectedFoundationalActivity(null);
                setSelectedClockLevel(null);
              }}
              type="button"
            >
              <div className="game-icon">🔢</div>
              <span>Number Sense</span>
            </button>

            {/* FOUNDATIONAL NUMERACY */}
            <button
              className="game-card"
              onClick={() => {
                setSelectedFoundationalNumeracy(true);
                setSelectedFoundationalActivity(null);
                setSelectedNumberSenseMenu(false);
                setSelectedNumberSenseActivity(null);
                setSelectedMathsGame(null);
                setSelectedLevel(null);
                setSelectedMoneyGame(false);
                setSelectedMoneyLevel(null);
                setSelectedMeasureGame(false);
                setSelectedMeasureLevel(null);
                setSelectedClockLevel(null);
              }}
              type="button"
            >
              <div className="game-icon">🧮</div>
              <span>Foundational Numeracy</span>
            </button>

            {/* MENTAL MATH */}
            <button
              className="game-card"
              onClick={() => {
                setSelectedMathsGame("mentalMath");
                setSelectedCalendarActivity(null);
                setSelectedLevel(null);
                setSelectedClockLevel(null);
                setSelectedMoneyGame(false);
                setSelectedMoneyLevel(null);
                setSelectedMeasureGame(false);
                setSelectedMeasureLevel(null);
                setSelectedNumberSenseMenu(false);
                setSelectedNumberSenseActivity(null);
                setSelectedFoundationalNumeracy(false);
                setSelectedFoundationalActivity(null);
              }}
              type="button"
            >
              <div className="game-icon">🧠</div>
              <span>Mental Math</span>
            </button>

            {/* MATHS MIXED LEVEL */}
            <button
              className="game-card"
              onClick={() => {
                setSelectedMathsGame("mathsMixed");
                setSelectedCalendarActivity(null);
                setSelectedLevel(null);
                setSelectedClockLevel(null);
                setSelectedMoneyGame(false);
                setSelectedMoneyLevel(null);
                setSelectedMeasureGame(false);
                setSelectedMeasureLevel(null);
                setSelectedNumberSenseMenu(false);
                setSelectedNumberSenseActivity(null);
                setSelectedFoundationalNumeracy(false);
                setSelectedFoundationalActivity(null);
              }}
              type="button"
            >
              <div className="game-icon">🎯</div>
              <span>Maths Mixed Level</span>
            </button>

          </div>
        ) : selectedSubject === "English" ? (
          /* ENGLISH */

          <div className="game-tabs">
            {/* TENALI RAMA */}
            <button
              className="english-lesson-card"
              onClick={() => {
                setSelectedEnglishTopic("tenali");
                setSelectedTenaliOption(null);
                setSelectedLionMouseOption(null);
              }}
              type="button"
            >
              <div className="english-lesson-icon">📖</div>
              <span>Tenali Rama and the Greedy Farmer</span>
            </button>

            {/* THE LION AND THE LITTLE MOUSE */}
            <button
              className="english-lesson-card"
              onClick={() => {
                setSelectedEnglishTopic("lionMouse");
                setSelectedLionMouseOption(null);
                setSelectedTenaliOption(null);
              }}
              type="button"
            >
              <div className="english-lesson-icon">🦁</div>
              <span>The Lion and the Little Mouse</span>
            </button>

            {/* MOTHER TERESA */}
            <button
              className="english-lesson-card"
              onClick={() => {
                setSelectedEnglishTopic("motherTeresa");
                setSelectedTenaliOption(null);
                setSelectedLionMouseOption(null);
              }}
              type="button"
            >
              <div className="english-lesson-icon">❤️</div>
              <span>Mother Teresa and the Lost Puppy</span>
            </button>
          </div>
        ) : selectedSubject === "Telugu" ? (
          /* TELUGU */

          <div className="game-tabs">
            <button
              className="game-card"
              onClick={() => {
                setSelectedTeluguOption("quiz");
                setSelectedTeluguQuizTopic(null);
              }}
              type="button"
            >
              <div className="game-icon">📝</div>
              <span>Quiz</span>
            </button>
          </div>
        ) : (
          <div className="coming-soon">
            <p>Games for {selectedSubject} will be added here.</p>
          </div>
        )}
      </div>
    );
  }

  /* =========================================
     MAIN NEW HOME
  ========================================= */

  return (
    <div className="new-home">
      <h1 className="new-title">Learning App</h1>
      <KidMascot />

      {/* Online class hides questions and other extras around the pictures;
          the language is for the questions and answers of the whole app */}
      <div className="home-switches">
        <OnlineClassSwitch />
        <LanguageSwitch />
      </div>

      <div className="subject-grid">

        {/* TELUGU */}
        <button
          className="subject-card"
          onClick={() => setSelectedSubject("Telugu")}
          type="button"
        >
          <span className="subject-icon">తెలుగు</span>
          <span className="subject-name">Telugu</span>
        </button>

        {/* ENGLISH */}
        <button
          className="subject-card"
          onClick={() => setSelectedSubject("English")}
          type="button"
        >
          <span className="subject-icon">A B C</span>
          <span className="subject-name">English</span>
        </button>

        {/* MATHS */}
        <button
          className="subject-card"
          onClick={() => setSelectedSubject("Maths")}
          type="button"
        >
          <span className="subject-icon">123</span>
          <span className="subject-name">Maths</span>
        </button>

        {/* EVS */}
        <button
          className="subject-card"
          onClick={() => setSelectedSubject("EVS")}
          type="button"
        >
          <span className="subject-icon">🌱</span>
          <span className="subject-name">EVS</span>
        </button>

        {/* ROBOTICS */}
        <button
          className="subject-card"
          onClick={() => setSelectedSubject("Robotics")}
          type="button"
        >
          <span className="subject-icon">🤖</span>
          <span className="subject-name">Robotics</span>
        </button>

        {/* FUN ACTIVITIES */}
        <button
          className="subject-card"
          onClick={() => setSelectedSubject("Fun Activities")}
          type="button"
        >
          <span className="subject-icon">🎮</span>
          <span className="subject-name">Fun Activities</span>
        </button>

        {/* SPEECH THERAPY */}
        <button
          className="subject-card"
          onClick={() => setSelectedSubject("Speech Therapy")}
          type="button"
        >
          <span className="subject-icon">🗣️</span>
          <span className="subject-name">Speech Therapy</span>
        </button>

        {/* MISCELLANEOUS (the old version of the app) */}
        <button
          className="subject-card"
          onClick={() => setSelectedSubject("Planner")}
          type="button"
        >
          <span className="subject-icon">🗓️</span>
          <span className="subject-name">Planner</span>
        </button>

        {/* COOKING (components/Cooking.jsx) */}
        <button
          className="subject-card"
          onClick={() => setSelectedSubject("Cooking")}
          type="button"
        >
          <span className="subject-icon">🍳</span>
          <span className="subject-name">Cooking</span>
        </button>

        {/* BEDTIME STORIES (components/BedtimeStories.jsx) */}
        <button
          className="subject-card"
          onClick={() => setSelectedSubject("Bedtime Stories")}
          type="button"
        >
          <span className="subject-icon">🌙</span>
          <span className="subject-name">Bedtime Stories</span>
        </button>

        {/* QUESTION PAPER (components/QuestionPaper.jsx) */}
        <button
          className="subject-card"
          onClick={() => setSelectedSubject("Question Paper")}
          type="button"
        >
          <span className="subject-icon">📝</span>
          <span className="subject-name">Question Paper</span>
        </button>

        {/* APP LOCK (only in the Android app) */}
        {isAndroidApp && (
          <button className="subject-card" onClick={openAppLock} type="button">
            <span className="subject-icon">🔒</span>
            <span className="subject-name">App Lock</span>
          </button>
        )}

        <button
          className="subject-card"
          onClick={onOpenMiscellaneous}
          type="button"
        >
          <span className="subject-icon">🧩</span>
          <span className="subject-name">Miscellaneous</span>
        </button>

      </div>

      {/* colour of the mouse pointer for the whole app (hidden on tablets) */}
      <div className="home-pointer-picker">
        <PointerPicker />
      </div>
    </div>
  );
}

export default NewHome;