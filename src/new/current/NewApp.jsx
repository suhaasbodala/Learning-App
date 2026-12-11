import NewHome from "./pages/NewHome";
import { KidSky } from "./pages/KidHomeDecor";
import "./pages/KidTheme.css";

// "kid-app" gives every page of the new app the same playful
// sky, font and buttons (see pages/KidTheme.css).
function NewApp({ onBack }) {
  return (
    <div className="kid-app">
      <KidSky />
      <NewHome onBack={onBack} />
    </div>
  );
}

export default NewApp;