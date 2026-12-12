import type {
  BodyStyle,
  CurrencyCode,
  FuelType,
  NeedKey,
  RecommendationPreferences,
} from "../types";
import {
  BODY_STYLE_OPTIONS,
  DEFAULT_PREFERENCES,
  formatPrice,
  FUEL_OPTIONS,
  NEED_OPTIONS,
} from "../utils/formatters";

interface PreferencePanelProps {
  preferences: RecommendationPreferences;
  currency: CurrencyCode;
  onChange: (next: RecommendationPreferences) => void;
  onSaveSearch?: () => void;
  canSaveSearch: boolean;
}

const BUDGET_PRESETS = [
  { label: "Under $25k", min: 15000, max: 25000 },
  { label: "$25k–$35k", min: 25000, max: 35000 },
  { label: "$35k–$48k", min: 35000, max: 48000 },
  { label: "$45k+", min: 35000, max: 65000 },
];

export function PreferencePanel({
  preferences,
  currency,
  onChange,
  onSaveSearch,
  canSaveSearch,
}: PreferencePanelProps) {
  function toggleBodyStyle(style: BodyStyle) {
    const exists = preferences.bodyStyles.includes(style);
    onChange({
      ...preferences,
      bodyStyles: exists
        ? preferences.bodyStyles.filter((item) => item !== style)
        : [...preferences.bodyStyles, style],
    });
  }

  function toggleFuelType(fuel: FuelType) {
    const exists = preferences.fuelTypes.includes(fuel);
    onChange({
      ...preferences,
      fuelTypes: exists
        ? preferences.fuelTypes.filter((item) => item !== fuel)
        : [...preferences.fuelTypes, fuel],
    });
  }

  function toggleNeed(need: NeedKey) {
    const exists = preferences.needs.includes(need);
    onChange({
      ...preferences,
      needs: exists
        ? preferences.needs.filter((item) => item !== need)
        : [...preferences.needs, need],
    });
  }

  return (
    <aside className="pref-panel" aria-label="Car recommendation filters">
      <div className="pref-header">
        <div>
          <h2>Your Needs &amp; Budget</h2>
          <p>Recommendations update automatically</p>
        </div>
        <button
          type="button"
          className="link-btn"
          onClick={() => onChange(DEFAULT_PREFERENCES)}
        >
          Reset
        </button>
      </div>

      {/* Budget Section */}
      <div className="pref-section">
        <div className="pref-label-row">
          <label htmlFor="max-budget">Max Price Ceiling</label>
          <strong>{formatPrice(preferences.maxBudget, currency)}</strong>
        </div>
        <input
          id="max-budget"
          type="range"
          min={20000}
          max={65000}
          step={1000}
          value={preferences.maxBudget}
          onChange={(e) => {
            const nextMax = Number(e.target.value);
            onChange({
              ...preferences,
              maxBudget: nextMax,
              minBudget: Math.min(preferences.minBudget, nextMax - 2000),
            });
          }}
        />
        <div className="range-bounds">
          <span>{formatPrice(20000, currency)}</span>
          <span>Min: {formatPrice(preferences.minBudget, currency)}</span>
          <span>{formatPrice(65000, currency)}</span>
        </div>

        <div className="chip-grid compact-chips">
          {BUDGET_PRESETS.map((preset) => {
            const active =
              preferences.minBudget === preset.min &&
              preferences.maxBudget === preset.max;
            return (
              <button
                key={preset.label}
                type="button"
                className={`chip-btn ${active ? "active" : ""}`}
                onClick={() =>
                  onChange({
                    ...preferences,
                    minBudget: preset.min,
                    maxBudget: preset.max,
                  })
                }
              >
                {currency === "INR"
                  ? `≤ ${formatPrice(preset.max, "INR")}`
                  : preset.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Size & Seating */}
      <div className="pref-section">
        <label className="pref-title">Vehicle Size &amp; Seating</label>
        <div className="segmented-control">
          {[
            { id: "any", label: "Any Size", seats: 2 },
            { id: "compact", label: "Compact", seats: 4 },
            { id: "midsize", label: "Midsize", seats: 5 },
            { id: "family", label: "3-Row (7+)", seats: 7 },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`seg-btn ${
                preferences.sizePreference === opt.id ? "active" : ""
              }`}
              onClick={() =>
                onChange({
                  ...preferences,
                  sizePreference:
                    opt.id as RecommendationPreferences["sizePreference"],
                  minSeats: opt.seats,
                })
              }
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="pref-label-row sub-row">
          <span>Minimum seats needed</span>
          <div className="seat-pills">
            {[2, 4, 5, 7].map((count) => (
              <button
                key={count}
                type="button"
                className={`mini-pill ${
                  preferences.minSeats === count ? "active" : ""
                }`}
                onClick={() => onChange({ ...preferences, minSeats: count })}
              >
                {count}+
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Primary Needs */}
      <div className="pref-section">
        <div className="pref-label-row">
          <span className="pref-title">What Matters Most?</span>
          <span className="muted-hint">{preferences.needs.length} selected</span>
        </div>
        <div className="chip-grid">
          {NEED_OPTIONS.map((need) => {
            const active = preferences.needs.includes(need.key);
            return (
              <button
                key={need.key}
                type="button"
                className={`chip-btn ${active ? "active" : ""}`}
                onClick={() => toggleNeed(need.key)}
              >
                {need.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Body Styles */}
      <div className="pref-section">
        <div className="pref-label-row">
          <span className="pref-title">Body Style</span>
          <span className="muted-hint">
            {preferences.bodyStyles.length === 0 ? "All styles" : "Filtered"}
          </span>
        </div>
        <div className="chip-grid">
          {BODY_STYLE_OPTIONS.map((style) => {
            const active = preferences.bodyStyles.includes(style);
            return (
              <button
                key={style}
                type="button"
                className={`chip-btn ${active ? "active" : ""}`}
                onClick={() => toggleBodyStyle(style)}
              >
                {style}
              </button>
            );
          })}
        </div>
      </div>

      {/* Powertrain & Drivetrain */}
      <div className="pref-section">
        <span className="pref-title">Fuel / Powertrain</span>
        <div className="chip-grid">
          {FUEL_OPTIONS.map((fuel) => {
            const active = preferences.fuelTypes.includes(fuel);
            return (
              <button
                key={fuel}
                type="button"
                className={`chip-btn ${active ? "active" : ""}`}
                onClick={() => toggleFuelType(fuel)}
              >
                {fuel}
              </button>
            );
          })}
        </div>

        <div className="select-row">
          <div className="select-field">
            <label htmlFor="drivetrain-select">Drivetrain</label>
            <select
              id="drivetrain-select"
              value={preferences.drivetrain}
              onChange={(e) =>
                onChange({
                  ...preferences,
                  drivetrain:
                    e.target.value as RecommendationPreferences["drivetrain"],
                })
              }
            >
              <option value="Any">Any Drivetrain</option>
              <option value="AWD/4WD">AWD / 4WD</option>
              <option value="FWD">FWD</option>
              <option value="RWD">RWD</option>
            </select>
          </div>

          <div className="select-field">
            <label htmlFor="transmission-select">Transmission</label>
            <select
              id="transmission-select"
              value={preferences.transmission}
              onChange={(e) =>
                onChange({
                  ...preferences,
                  transmission:
                    e.target.value as RecommendationPreferences["transmission"],
                })
              }
            >
              <option value="Any">Any</option>
              <option value="Automatic">Automatic</option>
              <option value="Manual">Manual</option>
            </select>
          </div>
        </div>
      </div>

      {/* Strict vs Smart Ranking */}
      <div className="pref-section strict-row">
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={preferences.strictFilters}
            onChange={(e) =>
              onChange({ ...preferences, strictFilters: e.target.checked })
            }
          />
          <span>Strict match only (hide stretch cars)</span>
        </label>
      </div>

      {canSaveSearch && onSaveSearch && (
        <button
          type="button"
          className="secondary-btn full-width"
          onClick={onSaveSearch}
        >
          Save This Search Profile
        </button>
      )}
    </aside>
  );
}
