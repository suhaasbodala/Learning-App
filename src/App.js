import { useState } from "react";
import NewApp from "./new/current/NewApp";
import Login from "./Login";
import "./App.css"; // style of the old version's BACK button

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => sessionStorage.getItem("learningAppLoggedIn") === "true"
  );

  // LOGIN
  const handleLogin = () => {
    sessionStorage.setItem("learningAppLoggedIn", "true");
    setIsLoggedIn(true);
  };

  // SHOW LOGIN FIRST
  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} />;
  }

  // After login the app opens straight on the new home page.
  // The old version is inside Home → Miscellaneous.
  return <NewApp />;
}

export default App;