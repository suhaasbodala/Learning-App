import { useState } from "react";
import { useNavigate } from "react-router-dom";
import NewHome from "./pages/NewHome";
import OldApp from "../../old/version-1/App";
import { KidSky, useTimeOfDay } from "./pages/KidHomeDecor";
import "./pages/KidTheme.css";

// The sky colours follow the time of day (kid-morning, kid-afternoon,
// kid-evening, kid-night in KidTheme.css).
// "kid-app" gives every page of the new app the same playful
// sky, font and buttons (see pages/KidTheme.css).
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

  if (showOld) {
    return <OldApp onBack={closeOld} />;
  }

  return (
    <div className={`kid-app kid-${period}`}>
      <KidSky period={period} />
      <NewHome onOpenMiscellaneous={openOld} />
    </div>
  );
}

export default NewApp;