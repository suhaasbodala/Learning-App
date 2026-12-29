import { rememberLogin } from "./new/current/components/androidApp"; // must be the first
import { useState } from "react";
import NewApp from "./new/current/NewApp";
import Login from "./Login";
import AppPointer from "./new/current/components/AppPointer";
import "./App.css"; // style of the old version's BACK button

// "npm start" on the laptop opens without login. The website that
// Vercel builds is always "production", so it always asks for it.
const ON_LAPTOP = process.env.NODE_ENV === "development";

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => ON_LAPTOP || sessionStorage.getItem("learningAppLoggedIn") === "true"
  );

  // LOGIN
  const handleLogin = () => {
    sessionStorage.setItem("learningAppLoggedIn", "true");
    rememberLogin(); // only in the Android app
    setIsLoggedIn(true);
  };

  // SHOW LOGIN FIRST
  if (!isLoggedIn) {
    return (
      <>
        <AppPointer />
        <Login onLogin={handleLogin} />
      </>
    );
  }

  // After login the app opens straight on the new home page.
  // The old version is inside Home → Miscellaneous.
  // AppPointer = the coloured mouse pointer on every page.
  return (
    <>
      <AppPointer />
      <NewApp />
    </>
  );
}

export default App;