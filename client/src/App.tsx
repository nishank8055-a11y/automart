import { useEffect, useState } from "react";
import { Dashboard } from "./components/Dashboard";
import { LoginPage } from "./components/LoginPage";
import { checkBackendHealth, fetchCurrentUser } from "./services/api";
import type { AuthResponse, User } from "./types";
import "./App.css";

const TOKEN_STORAGE_KEY = "automart_token";
const THEME_STORAGE_KEY = "automart_theme";

export type ThemeMode = "light" | "dark";

function getInitialTheme(): ThemeMode {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(TOKEN_STORAGE_KEY)
  );
  const [showAuthScreen, setShowAuthScreen] = useState(false);
  const [checkingSession, setCheckingSession] = useState(() =>
    Boolean(localStorage.getItem(TOKEN_STORAGE_KEY))
  );
  const [backendConnected, setBackendConnected] = useState<boolean | null>(
    null
  );
  const [backendMessage, setBackendMessage] = useState("Connecting...");
  const [storageMode, setStorageMode] = useState("Checking...");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  useEffect(() => {
    let active = true;

    checkBackendHealth()
      .then((health) => {
        if (!active) return;
        setBackendConnected(true);
        setBackendMessage(health.message);
        setStorageMode(health.storage);
      })
      .catch(() => {
        if (!active) return;
        setBackendConnected(false);
        setBackendMessage("Backend connection failed");
        setStorageMode("Offline");
      });

    const savedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!savedToken) {
      return () => {
        active = false;
      };
    }

    fetchCurrentUser(savedToken)
      .then((currentUser) => {
        if (!active) return;
        setUser(currentUser);
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        if (active) setToken(null);
      })
      .finally(() => {
        if (active) {
          setCheckingSession(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  function toggleTheme() {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }

  function handleAuthSuccess(auth: AuthResponse) {
    localStorage.setItem(TOKEN_STORAGE_KEY, auth.token);
    setToken(auth.token);
    setUser(auth.user);
    setShowAuthScreen(false);
  }

  function handleLogout() {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
    setShowAuthScreen(false);
  }

  if (checkingSession) {
    return (
      <div className="loading-screen">
        <div className="brand-icon" aria-hidden="true">
          AM
        </div>
        <p>Loading AutoMart Showroom...</p>
      </div>
    );
  }

  if (showAuthScreen && !user) {
    return (
      <LoginPage
        backendConnected={backendConnected}
        backendMessage={backendMessage}
        onAuthSuccess={handleAuthSuccess}
        onContinueAsGuest={() => setShowAuthScreen(false)}
      />
    );
  }

  return (
    <Dashboard
      user={user}
      token={token}
      backendMessage={backendMessage}
      storageMode={storageMode}
      theme={theme}
      onToggleTheme={toggleTheme}
      onUpdateUser={setUser}
      onOpenAuth={() => setShowAuthScreen(true)}
      onLogout={handleLogout}
    />
  );
}

export default App;
