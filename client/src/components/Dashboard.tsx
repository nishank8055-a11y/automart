import { useEffect, useMemo, useRef, useState } from "react";
import type { ThemeMode } from "../App";
import {
  deleteSavedSearchApi,
  fetchRecommendations,
  saveSearchProfileApi,
  toggleSavedCarApi,
} from "../services/api";
import type {
  CurrencyCode,
  RecommendationPreferences,
  RecommendedCar,
  SavedSearch,
  User,
} from "../types";
import {
  DEFAULT_PREFERENCES,
  formatPrice,
  PRESET_PROFILES,
} from "../utils/formatters";
import { CarCard } from "./CarCard";
import { CarDetailModal } from "./CarDetailModal";
import { CarIllustration } from "./CarIllustration";
import { CompareModal } from "./CompareModal";
import { GuidedFinder } from "./GuidedFinder";
import { PreferencePanel } from "./PreferencePanel";

interface DashboardProps {
  user: User | null;
  token: string | null;
  backendMessage: string;
  storageMode: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onUpdateUser: (user: User) => void;
  onOpenAuth: () => void;
  onLogout: () => void;
}

type ActiveTab = "recommend" | "garage" | "catalog";
type SortOption = "match" | "price-asc" | "efficiency" | "cargo";
type FinderView = "wizard" | "presets";

const GUEST_GARAGE_KEY = "automart_guest_garage";

export function Dashboard({
  user,
  token,
  backendMessage,
  storageMode,
  theme,
  onToggleTheme,
  onUpdateUser,
  onOpenAuth,
  onLogout,
}: DashboardProps) {
  const [activeTab, setActiveTab] = useState<ActiveTab>("recommend");
  const [finderView, setFinderView] = useState<FinderView>("wizard");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [preferences, setPreferences] =
    useState<RecommendationPreferences>(DEFAULT_PREFERENCES);
  const [recommendations, setRecommendations] = useState<RecommendedCar[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>("match");
  const [searchText, setSearchText] = useState("");
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  const resultsRef = useRef<HTMLDivElement | null>(null);

  const [guestSavedIds, setGuestSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(GUEST_GARAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [inspectedCar, setInspectedCar] = useState<RecommendedCar | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const savedCarIds = user ? user.savedCarIds : guestSavedIds;

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    const timer = window.setTimeout(() => {
      fetchRecommendations(preferences)
        .then((data) => {
          if (!active) return;
          setRecommendations(data.recommendations);
        })
        .catch((err) => {
          if (!active) return;
          setError(
            err instanceof Error
              ? err.message
              : "Failed to fetch recommendations from server."
          );
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 100);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [preferences]);

  async function handleToggleSave(carSlug: string) {
    if (user && token) {
      try {
        const updatedIds = await toggleSavedCarApi(token, carSlug);
        onUpdateUser({ ...user, savedCarIds: updatedIds });
        const added = updatedIds.includes(carSlug);
        setToast(added ? "Saved to your Garage" : "Removed from your Garage");
      } catch (err) {
        setToast(
          err instanceof Error ? err.message : "Could not update saved garage."
        );
      }
      return;
    }

    const exists = guestSavedIds.includes(carSlug);
    const next = exists
      ? guestSavedIds.filter((id) => id !== carSlug)
      : [...guestSavedIds, carSlug];
    setGuestSavedIds(next);
    localStorage.setItem(GUEST_GARAGE_KEY, JSON.stringify(next));
    setToast(exists ? "Removed from Garage" : "Saved to local Garage");
  }

  function handleToggleCompare(slug: string) {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) {
        return prev.filter((item) => item !== slug);
      }
      if (prev.length >= 3) {
        setToast("You can compare up to 3 vehicles at once.");
        return prev;
      }
      return [...prev, slug];
    });
  }

  async function handleSaveSearchProfile() {
    if (!user || !token) return;
    const label = `${formatPrice(preferences.maxBudget, currency)} • ${
      preferences.sizePreference === "any"
        ? "All Sizes"
        : preferences.sizePreference
    }`;
    try {
      const savedSearches = await saveSearchProfileApi(
        token,
        label,
        preferences
      );
      onUpdateUser({ ...user, savedSearches });
      setToast("Saved search profile to your account");
    } catch (err) {
      setToast(
        err instanceof Error ? err.message : "Could not save search profile."
      );
    }
  }

  async function handleDeleteSavedSearch(search: SavedSearch) {
    if (!user || !token) return;
    try {
      const savedSearches = await deleteSavedSearchApi(token, search.id);
      onUpdateUser({ ...user, savedSearches });
    } catch {
      setToast("Failed to delete saved search");
    }
  }

  function scrollToResults() {
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const displayedCars = useMemo(() => {
    let list = [...recommendations];

    if (activeTab === "garage") {
      list = list.filter((car) => savedCarIds.includes(car.slug));
    }

    if (searchText.trim()) {
      const q = searchText.trim().toLowerCase();
      list = list.filter((car) =>
        `${car.year} ${car.make} ${car.model} ${car.trim} ${car.bodyStyle} ${car.fuelType}`
          .toLowerCase()
          .includes(q)
      );
    }

    if (activeTab === "catalog" && sortBy === "match") {
      return list.sort((a, b) => a.price - b.price);
    }

    switch (sortBy) {
      case "price-asc":
        return list.sort((a, b) => a.price - b.price);
      case "efficiency":
        return list.sort((a, b) => b.mpgCombined - a.mpgCombined);
      case "cargo":
        return list.sort((a, b) => b.cargoCuFt - a.cargoCuFt);
      case "match":
      default:
        return list.sort(
          (a, b) => b.matchScore - a.matchScore || a.price - b.price
        );
    }
  }, [recommendations, activeTab, savedCarIds, searchText, sortBy]);

  const topPicks = useMemo(() => {
    if (activeTab !== "recommend" || searchText.trim() || sortBy !== "match") {
      return [];
    }
    return displayedCars.slice(0, 3);
  }, [activeTab, searchText, sortBy, displayedCars]);

  const remainingCars = useMemo(() => {
    if (topPicks.length > 0) {
      return displayedCars.slice(3);
    }
    return displayedCars;
  }, [topPicks, displayedCars]);

  const comparedCars = useMemo(
    () => recommendations.filter((car) => compareSlugs.includes(car.slug)),
    [recommendations, compareSlugs]
  );

  const activeFilterChips = useMemo(() => {
    const chips: { id: string; label: string; onClear: () => void }[] = [];

    if (preferences.sizePreference !== "any") {
      chips.push({
        id: "size",
        label: `Size: ${preferences.sizePreference}`,
        onClear: () =>
          setPreferences({
            ...preferences,
            sizePreference: "any",
            minSeats: 2,
          }),
      });
    }

    preferences.bodyStyles.forEach((style) => {
      chips.push({
        id: `body-${style}`,
        label: style,
        onClear: () =>
          setPreferences({
            ...preferences,
            bodyStyles: preferences.bodyStyles.filter((s) => s !== style),
          }),
      });
    });

    preferences.fuelTypes.forEach((fuel) => {
      chips.push({
        id: `fuel-${fuel}`,
        label: fuel,
        onClear: () =>
          setPreferences({
            ...preferences,
            fuelTypes: preferences.fuelTypes.filter((f) => f !== fuel),
          }),
      });
    });

    if (preferences.drivetrain !== "Any") {
      chips.push({
        id: "drive",
        label: preferences.drivetrain,
        onClear: () => setPreferences({ ...preferences, drivetrain: "Any" }),
      });
    }

    if (preferences.transmission !== "Any") {
      chips.push({
        id: "trans",
        label: preferences.transmission,
        onClear: () =>
          setPreferences({ ...preferences, transmission: "Any" }),
      });
    }

    if (preferences.strictFilters) {
      chips.push({
        id: "strict",
        label: "Strict Match Only",
        onClear: () =>
          setPreferences({ ...preferences, strictFilters: false }),
      });
    }

    return chips;
  }, [preferences]);

  const initials = user
    ? user.name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? "")
        .join("")
    : "G";

  const topWinner = topPicks[0] ?? displayedCars[0] ?? null;

  return (
    <div className="dashboard-shell">
      <header className="topbar">
        <div className="topbar-left">
          <div className="topbar-brand">
            <span className="brand-icon small" aria-hidden="true">
              AM
            </span>
            <div>
              <strong>AutoMart</strong>
              <span className="topbar-sub">
                Smart Car Recommender • {storageMode}
              </span>
            </div>
          </div>

          <nav className="topbar-nav" aria-label="Primary views">
            <button
              type="button"
              className={`nav-tab ${activeTab === "recommend" ? "active" : ""}`}
              onClick={() => setActiveTab("recommend")}
            >
              Recommender
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === "garage" ? "active" : ""}`}
              onClick={() => setActiveTab("garage")}
            >
              Saved Garage ({savedCarIds.length})
            </button>
            <button
              type="button"
              className={`nav-tab ${activeTab === "catalog" ? "active" : ""}`}
              onClick={() => setActiveTab("catalog")}
            >
              All Vehicles
            </button>
          </nav>
        </div>

        <div className="topbar-actions">
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={onToggleTheme}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          >
            {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
          </button>

          <div className="currency-toggle" role="group" aria-label="Currency">
            <button
              type="button"
              className={currency === "USD" ? "active" : ""}
              onClick={() => setCurrency("USD")}
            >
              $ USD
            </button>
            <button
              type="button"
              className={currency === "INR" ? "active" : ""}
              onClick={() => setCurrency("INR")}
            >
              ₹ INR
            </button>
          </div>

          {user ? (
            <>
              <div className="user-chip">
                <span className="user-avatar" aria-hidden="true">
                  {initials || "A"}
                </span>
                <div className="user-meta">
                  <strong>{user.name}</strong>
                  <span>{user.location}</span>
                </div>
              </div>
              <button
                type="button"
                className="secondary-btn"
                onClick={onLogout}
              >
                Sign Out
              </button>
            </>
          ) : (
            <button
              type="button"
              className="primary-btn small-btn"
              onClick={onOpenAuth}
            >
              Sign In / Save Garage
            </button>
          )}
        </div>
      </header>

      <main className="app-main">
        {/* Interactive Showroom Hero */}
        <section className="hero-strip">
          <div className="hero-top-row">
            <div className="hero-copy">
              <span className="pill-badge" title={backendMessage}>
                Interactive Car Showroom • {storageMode}
              </span>
              <h1>
                {activeTab === "garage"
                  ? "Your Saved Garage"
                  : activeTab === "catalog"
                    ? "Explore All Vehicles"
                    : "Find the Right Car for Your Budget & Life"}
              </h1>
              <p>
                {activeTab === "garage"
                  ? "Compare your shortlisted cars side by side, preview paint colors, or calculate monthly payments."
                  : "Answer 3 quick steps or choose a lifestyle preset—every match is scored live."}
              </p>
            </div>

            {activeTab === "recommend" && (
              <div className="finder-mode-switch" role="tablist" aria-label="Discovery mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected={finderView === "wizard"}
                  className={finderView === "wizard" ? "active" : ""}
                  onClick={() => setFinderView("wizard")}
                >
                  Guided 3-Step Finder
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={finderView === "presets"}
                  className={finderView === "presets" ? "active" : ""}
                  onClick={() => setFinderView("presets")}
                >
                  Lifestyle Presets
                </button>
              </div>
            )}
          </div>

          {activeTab === "recommend" && finderView === "wizard" && (
            <GuidedFinder
              preferences={preferences}
              currency={currency}
              topMatchName={
                topWinner ? `${topWinner.make} ${topWinner.model}` : null
              }
              topMatchScore={topWinner ? topWinner.matchScore : null}
              onChange={(next) => {
                setActivePresetId(null);
                setPreferences(next);
              }}
              onJumpToTop={scrollToResults}
            />
          )}

          {activeTab === "recommend" && finderView === "presets" && (
            <div className="preset-strip" aria-label="Quick lifestyle presets">
              {PRESET_PROFILES.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className={`preset-card ${
                    activePresetId === preset.id ? "active" : ""
                  }`}
                  onClick={() => {
                    setActivePresetId(preset.id);
                    setPreferences(preset.preferences);
                  }}
                >
                  <strong>{preset.title}</strong>
                  <span>{preset.subtitle}</span>
                </button>
              ))}
            </div>
          )}

          {user && user.savedSearches.length > 0 && activeTab === "recommend" && (
            <div className="saved-searches-row">
              <span className="saved-searches-label">Saved Searches:</span>
              {user.savedSearches.map((item) => (
                <div key={item.id} className="saved-search-chip">
                  <button
                    type="button"
                    className="saved-search-apply"
                    onClick={() => {
                      setActivePresetId(null);
                      setPreferences(item.preferences);
                    }}
                  >
                    {item.label}
                  </button>
                  <button
                    type="button"
                    className="saved-search-del"
                    onClick={() => handleDeleteSavedSearch(item)}
                    aria-label={`Delete ${item.label}`}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Workspace Layout */}
        <div
          className={`workspace-grid ${
            activeTab === "recommend" ? "with-sidebar" : "single-col"
          }`}
        >
          {activeTab === "recommend" && (
            <PreferencePanel
              preferences={preferences}
              currency={currency}
              onChange={(next) => {
                setActivePresetId(null);
                setPreferences(next);
              }}
              canSaveSearch={Boolean(user)}
              onSaveSearch={handleSaveSearchProfile}
            />
          )}

          <section className="results-column" ref={resultsRef}>
            <div className="results-toolbar">
              <div className="results-count">
                <strong>
                  {loading
                    ? "Scoring vehicles..."
                    : `${displayedCars.length} ${
                        displayedCars.length === 1 ? "vehicle" : "vehicles"
                      }`}
                </strong>
                {activeTab === "recommend" && !loading && (
                  <span>
                    ranked up to {formatPrice(preferences.maxBudget, currency)}
                  </span>
                )}
              </div>

              <div className="toolbar-controls">
                <input
                  type="search"
                  className="search-input"
                  placeholder="Filter by make, model, fuel..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                />

                <select
                  aria-label="Sort results"
                  className="sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                >
                  <option value="match">Sort: Best Match</option>
                  <option value="price-asc">Sort: Lowest Price</option>
                  <option value="efficiency">Sort: Best MPG / MPGe</option>
                  <option value="cargo">Sort: Most Cargo Space</option>
                </select>
              </div>
            </div>

            {activeTab === "recommend" && activeFilterChips.length > 0 && (
              <div className="active-filters-bar" aria-label="Active filters">
                <span className="active-filters-label">Active filters:</span>
                {activeFilterChips.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    className="active-filter-chip"
                    onClick={chip.onClear}
                    title="Click to remove filter"
                  >
                    <span>{chip.label}</span>
                    <span aria-hidden="true">×</span>
                  </button>
                ))}
                <button
                  type="button"
                  className="link-btn"
                  onClick={() => {
                    setActivePresetId(null);
                    setPreferences(DEFAULT_PREFERENCES);
                  }}
                >
                  Clear all
                </button>
              </div>
            )}

            {error && (
              <div className="auth-alert" role="alert">
                {error}
              </div>
            )}

            {!loading && displayedCars.length === 0 && (
              <div className="empty-state">
                <h3>
                  {activeTab === "garage"
                    ? "Your Garage is empty"
                    : "No cars match your strict filter criteria"}
                </h3>
                <p>
                  {activeTab === "garage"
                    ? "Click ☆ on any recommended car to shortlist it here."
                    : "Try turning off Strict match or raising your budget ceiling to see close recommendations."}
                </p>
                {activeTab === "recommend" ? (
                  <button
                    type="button"
                    className="primary-btn small-btn"
                    onClick={() =>
                      setPreferences({ ...preferences, strictFilters: false })
                    }
                  >
                    Show Smart Stretch Matches
                  </button>
                ) : (
                  <button
                    type="button"
                    className="primary-btn small-btn"
                    onClick={() => setActiveTab("recommend")}
                  >
                    Open Car Recommender
                  </button>
                )}
              </div>
            )}

            {topPicks.length > 0 && (
              <div
                className={`top-picks-section ${loading ? "is-updating" : ""}`}
              >
                <div className="section-heading">
                  <h2>Top 3 Recommendations For You</h2>
                  <span>Highest overall fit across price, size &amp; needs</span>
                </div>
                <div className="top-picks-grid">
                  {topPicks.map((car, index) => (
                    <CarCard
                      key={car.slug}
                      car={car}
                      rank={index + 1}
                      featured
                      currency={currency}
                      isSaved={savedCarIds.includes(car.slug)}
                      isCompared={compareSlugs.includes(car.slug)}
                      onToggleSave={handleToggleSave}
                      onToggleCompare={handleToggleCompare}
                      onInspect={setInspectedCar}
                    />
                  ))}
                </div>
              </div>
            )}

            {remainingCars.length > 0 && (
              <div
                className={`more-results-section ${loading ? "is-updating" : ""}`}
              >
                {topPicks.length > 0 && (
                  <div className="section-heading">
                    <h2>More Ranked Matches</h2>
                    <span>Sorted by your active preferences</span>
                  </div>
                )}
                <div className="cars-grid">
                  {remainingCars.map((car, idx) => (
                    <CarCard
                      key={car.slug}
                      car={car}
                      rank={topPicks.length > 0 ? idx + 4 : undefined}
                      currency={currency}
                      isSaved={savedCarIds.includes(car.slug)}
                      isCompared={compareSlugs.includes(car.slug)}
                      onToggleSave={handleToggleSave}
                      onToggleCompare={handleToggleCompare}
                      onInspect={setInspectedCar}
                    />
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Floating Compare Dock with Mini Previews */}
      {compareSlugs.length > 0 && (
        <div className="compare-dock" role="region" aria-label="Comparison tray">
          <div className="compare-dock-cars">
            {comparedCars.map((car) => (
              <div key={car.slug} className="compare-mini-chip">
                <CarIllustration
                  bodyStyle={car.bodyStyle}
                  accentColor={car.accentColor}
                  compact
                  showBeam={false}
                />
                <div>
                  <strong>
                    {car.make} {car.model}
                  </strong>
                  <span>{formatPrice(car.price, currency)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleCompare(car.slug)}
                  aria-label={`Remove ${car.make} ${car.model} from compare`}
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          <div className="compare-dock-actions">
            <button
              type="button"
              className="secondary-btn"
              onClick={() => setCompareSlugs([])}
            >
              Clear
            </button>
            <button
              type="button"
              className="primary-btn small-btn"
              disabled={comparedCars.length < 2}
              onClick={() => setShowCompareModal(true)}
            >
              {comparedCars.length < 2
                ? "Pick 1 more"
                : `Compare (${comparedCars.length})`}
            </button>
          </div>
        </div>
      )}

      {inspectedCar && (
        <CarDetailModal
          car={inspectedCar}
          currency={currency}
          isSaved={savedCarIds.includes(inspectedCar.slug)}
          onToggleSave={handleToggleSave}
          onClose={() => setInspectedCar(null)}
        />
      )}

      {showCompareModal && comparedCars.length >= 2 && (
        <CompareModal
          cars={comparedCars}
          currency={currency}
          onRemove={(slug) => {
            const next = compareSlugs.filter((s) => s !== slug);
            setCompareSlugs(next);
            if (next.length < 2) setShowCompareModal(false);
          }}
          onClose={() => setShowCompareModal(false)}
        />
      )}

      {toast && (
        <div className="toast-banner" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
