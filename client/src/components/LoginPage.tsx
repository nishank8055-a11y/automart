import { useState, type FormEvent } from "react";
import { loginUser, registerUser } from "../services/api";
import type { AuthMode, AuthResponse } from "../types";

interface LoginPageProps {
  backendConnected: boolean | null;
  backendMessage: string;
  onAuthSuccess: (auth: AuthResponse) => void;
  onContinueAsGuest: () => void;
}

export function LoginPage({
  backendConnected,
  backendMessage,
  onAuthSuccess,
  onContinueAsGuest,
}: LoginPageProps) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [location, setLocation] = useState("San Jose, CA");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function switchMode(nextMode: AuthMode) {
    setMode(nextMode);
    setError(null);
  }

  function fillDemoCredentials() {
    setMode("login");
    setEmail("driver@automart.io");
    setPassword("automart123");
    setError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError("Please enter both your email and password.");
      return;
    }

    if (mode === "register" && name.trim().length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    setSubmitting(true);
    try {
      const response =
        mode === "login"
          ? await loginUser({
              email: trimmedEmail,
              password,
              rememberMe,
            })
          : await registerUser({
              name: name.trim(),
              email: trimmedEmail,
              password,
              location: location.trim() || "Metro Area",
            });

      onAuthSuccess(response);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to connect to AutoMart server.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-shell">
      <aside className="auth-brand-panel" aria-label="AutoMart overview">
        <div className="brand-top">
          <div className="brand-mark">
            <span className="brand-icon" aria-hidden="true">
              AM
            </span>
            <div>
              <span className="brand-name">AutoMart</span>
              <span className="brand-tag">Smart Car Recommender</span>
            </div>
          </div>

          <h1 className="brand-headline">
            Find the exact car built around your budget, size, and daily needs.
          </h1>
          <p className="brand-copy">
            Skip endless spec sheets. Tell AutoMart what you want to spend, how
            many seats you need, and how you drive—we rank the best matches with
            transparent reasons and side-by-side comparisons.
          </p>
        </div>

        <ul className="brand-highlights">
          <li>
            <span className="highlight-dot" aria-hidden="true" />
            <div>
              <strong>Personalized Match Scoring</strong>
              <span>Weighted recommendations across price, size, fuel, and utility</span>
            </div>
          </li>
          <li>
            <span className="highlight-dot" aria-hidden="true" />
            <div>
              <strong>Compare &amp; Calculate Payments</strong>
              <span>Side-by-side spec tables plus instant monthly EMI estimates</span>
            </div>
          </li>
          <li>
            <span className="highlight-dot" aria-hidden="true" />
            <div>
              <strong>Save Your Shortlist</strong>
              <span>Bookmark top picks and save search profiles to your garage</span>
            </div>
          </li>
        </ul>

        <div className="status-pill" title={backendMessage}>
          <span
            className={`status-indicator ${
              backendConnected === true
                ? "online"
                : backendConnected === false
                  ? "offline"
                  : "pending"
            }`}
            aria-hidden="true"
          />
          <span>
            {backendConnected === true
              ? backendMessage
              : backendConnected === false
                ? "Server offline (start backend on port 5000)"
                : "Checking server connection..."}
          </span>
        </div>
      </aside>

      <main className="auth-card-wrapper">
        <section className="auth-card" aria-labelledby="auth-heading">
          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              className={`auth-tab ${mode === "login" ? "active" : ""}`}
              onClick={() => switchMode("login")}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              className={`auth-tab ${mode === "register" ? "active" : ""}`}
              onClick={() => switchMode("register")}
            >
              Create Account
            </button>
          </div>

          <div className="auth-header">
            <h2 id="auth-heading">
              {mode === "login"
                ? "Welcome back to AutoMart"
                : "Create your AutoMart Garage"}
            </h2>
            <p>
              {mode === "login"
                ? "Sign in to sync your saved garage and search profiles."
                : "Save favorite cars and compare recommendations across sessions."}
            </p>
          </div>

          {error && (
            <div className="auth-alert" role="alert">
              {error}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {mode === "register" && (
              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="name">Full Name</label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    placeholder="Alex Rivera"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="location">City / Region</label>
                  <input
                    id="location"
                    name="location"
                    type="text"
                    placeholder="San Jose, CA"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="form-field">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <div className="label-row">
                <label htmlFor="password">Password</label>
                {mode === "login" && (
                  <button
                    type="button"
                    className="link-btn"
                    onClick={fillDemoCredentials}
                  >
                    Fill demo account
                  </button>
                )}
              </div>
              <div className="password-input-wrap">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                  placeholder={
                    mode === "login"
                      ? "Enter your password"
                      : "At least 6 characters"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="toggle-password-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {mode === "login" && (
              <div className="form-options">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Keep me signed in</span>
                </label>
              </div>
            )}

            <button
              type="submit"
              className="primary-btn"
              disabled={submitting}
            >
              {submitting
                ? mode === "login"
                  ? "Signing in..."
                  : "Creating account..."
                : mode === "login"
                  ? "Sign In & Open Garage"
                  : "Create Account"}
            </button>
          </form>

          <div className="guest-divider">
            <span>or</span>
          </div>

          <button
            type="button"
            className="secondary-btn full-width"
            onClick={onContinueAsGuest}
          >
            &larr; Back to Car Recommender Showroom
          </button>

          {mode === "login" && (
            <div className="demo-box">
              <span>Demo account:</span>
              <code>driver@automart.io</code> / <code>automart123</code>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
