import React, { useState } from "react";
import { logIn } from "./new/current/components/onlineStories";
import { startWith } from "./new/current/components/sameStories";
import "./Login.css";

// The password is checked by the server (api/stories.js) with
// APP_PASSWORD from Vercel → Settings → Environment Variables.
// The login also connects the Bedtime Stories of all devices.
// "npm start" on the laptop opens without login (App.js).
// OLD_PASSWORD works on the website only until APP_PASSWORD is
// set there. It never opens the stories.
const OLD_PASSWORD = "Suhaas@123a";

function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);

  const correctUsername = "suhaas";

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (checking) return;
    setError("");

    // phones like to write the first letter big
    if (username.trim().toLowerCase() !== correctUsername) {
      setError("Incorrect username or password!");
      return;
    }

    setChecking(true);
    try {
      const { device, reason } = await logIn(password);
      startWith(device, reason);
      onLogin();
    } catch (problem) {
      const cannotCheck = ["no-password", "old-password", "website-only"].includes(problem.code);
      if (cannotCheck && password === OLD_PASSWORD) {
        startWith(null, problem.message);
        onLogin();
        return;
      }
      setError(
        cannotCheck
          ? "Incorrect username or password!"
          : problem.code
          ? problem.message
          : "The server did not answer. Please try again."
      );
      setChecking(false);
    }
  };

  return (
    <div className="login-container">
      <form className="login-box" onSubmit={handleSubmit}>
        <h1>Learning App</h1>
        <p>Please login to continue</p>

        <input
          type="text"
          placeholder="Enter Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
        />

        {/* PASSWORD FIELD */}
        <div className="password-wrapper">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="button"
            className="toggle-password"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? "🙈" : "👁"}
          </button>
        </div>

        {error && (
          <p className="login-error">{error}</p>
        )}

        <button type="submit" disabled={checking}>
          {checking ? "PLEASE WAIT…" : "LOGIN"}
        </button>
      </form>
    </div>
  );
}

export default Login;