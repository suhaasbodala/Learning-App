import { useState } from "react";
import { useNavigate } from "react-router-dom";
import NewHome from "./pages/NewHome";
import OldApp from "../../old/version-1/App";
import AlarmCenter from "./components/AlarmCenter";
import SchedulerCenter from "./components/SchedulerCenter";
import { StorySync } from "./components/StoryCloud";
import { KidSky, useTimeOfDay } from "./pages/KidHomeDecor";
import "./pages/KidTheme.css";

// The sky colours follow the time of day (kid-morning, kid-afternoon,
// kid-evening, kid-night in KidTheme.css).
// "kid-app" gives every page of the new app the same playful
// sky, font and buttons (see pages/KidTheme.css).
// Planner alarms ring on every page (AlarmCenter), and
// Planner → Scheduler reminders pop up on every page (SchedulerCenter).
// StorySync keeps the Bedtime Stories the same on all devices.
// Home → Miscellaneous opens the old version; its BACK button
// comes back to this home page.
function NewApp() {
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
      <AlarmCenter />
      <SchedulerCenter />
      <StorySync />
    </>
  );
}

export default NewApp;