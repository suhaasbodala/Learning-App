import { useState } from "react";
import { useNavigate } from "react-router-dom";
import NewHome from "./pages/NewHome";
import OldApp from "../../old/version-1/App";
import AlarmCenter from "./components/AlarmCenter";
import SchedulerCenter from "./components/SchedulerCenter";
import { StorySync } from "./components/StoryCloud";
import QuestionLanguage from "./components/QuestionLanguage";
import { useOnlineClass } from "./components/OnlineClass";
import OnlineClassRoom, { hasRoom, isInsideRoom } from "./components/OnlineClassRoom";
import { KidSky, useTimeOfDay } from "./pages/KidHomeDecor";
import "./pages/KidTheme.css";

// The sky colours follow the time of day (kid-morning, kid-afternoon,
// kid-evening, kid-night in KidTheme.css).
// "kid-app" gives every page of the new app the same playful
// sky, font and buttons (see pages/KidTheme.css).
// Planner alarms ring on every page (AlarmCenter), and
// Planner → Scheduler reminders pop up on every page (SchedulerCenter).
// StorySync keeps the Bedtime Stories the same on all devices.
// QuestionLanguage shows the questions in English or Tenglish.
// Home → Miscellaneous opens the old version; its BACK button
// comes back to this home page.
function AppPages() {
  const [showOld, setShowOld] = useState(false);
  const period = useTimeOfDay(); // morning / afternoon / evening / night
  const navigate = useNavigate();

  const openOld = () => {
    navigate("/"); // the old version starts on its own home page
    setShowOld(true);
  };

  const closeOld = () => {
    navigate("/");
    setShowOld(false);
  };

  // AlarmCenter rings Planner alarms on every page
  if (showOld) {
    return (
      <>
        <OldApp onBack={closeOld} />
        <AlarmCenter />
        <SchedulerCenter />
        <StorySync />
      </>
    );
  }

  return (
    <>
      <div className={`kid-app kid-${period}`}>
        <KidSky period={period} />
        <NewHome onOpenMiscellaneous={openOld} />
      </div>
      <QuestionLanguage />
      <AlarmCenter />
      <SchedulerCenter />
      <StorySync />
    </>
  );
}

// During an online class the app is in a smaller window on the left,
// and the right side is empty for the teacher's video.
function NewApp() {
  const onlineClass = useOnlineClass();
  if (onlineClass && hasRoom() && !isInsideRoom()) return <OnlineClassRoom />;
  return <AppPages />;
}

export default NewApp;