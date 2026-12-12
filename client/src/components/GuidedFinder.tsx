import { useState } from "react";
import type {
  CurrencyCode,
  NeedKey,
  RecommendationPreferences,
} from "../types";
import { formatPrice, NEED_OPTIONS } from "../utils/formatters";

interface GuidedFinderProps {
  preferences: RecommendationPreferences;
  currency: CurrencyCode;
  topMatchName: string | null;
  topMatchScore: number | null;
  onChange: (next: RecommendationPreferences) => void;
  onJumpToTop: () => void;
}

const BUDGET_CARDS = [
  { label: "Value Focus", min: 15000, max: 25000, hint: "Best affordability" },
  { label: "Sweet Spot", min: 24000, max: 36000, hint: "Most popular range" },
  { label: "Family / EV", min: 32000, max: 48000, hint: "Spacious & hybrid/EV" },
  { label: "Premium", min: 40000, max: 65000, hint: "Flagship & luxury" },
];

const SIZE_CARDS: {
  id: RecommendationPreferences["sizePreference"];
  title: string;
  seats: number;
  desc: string;
}[] = [
  { id: "any", title: "Flexible Size", seats: 2, desc: "Open to any class" },
  { id: "compact", title: "Compact", seats: 4, desc: "Easy city parking" },
  { id: "midsize", title: "Midsize", seats: 5, desc: "Balanced 5-seater" },
  { id: "family", title: "3-Row Family", seats: 7, desc: "7–8 passenger space" },
];

const NEED_ICONS: Record<NeedKey, string> = {
  commute: "🏙️",
  efficiency: "⛽",
  family: "🛡️",
  cargo: "🧳",
  offroad: "⛰️",
  performance: "⚡",
  tech: "✨",
  electric: "🔋",
};

export function GuidedFinder({
  preferences,
  currency,
  topMatchName,
  topMatchScore,
  onChange,
  onJumpToTop,
}: GuidedFinderProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);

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
    <div className="guided-finder">
      <div className="guided-steps-bar">
        <div className="guided-tabs" role="tablist" aria-label="Guided car finder steps">
          {[
            { num: 1 as const, label: "1. Budget" },
            { num: 2 as const, label: "2. Size & Seats" },
            { num: 3 as const, label: "3. Priorities" },
          ].map((item) => (
            <button
              key={item.num}
              type="button"
              role="tab"
              aria-selected={step === item.num}
              className={`guided-step-tab ${step === item.num ? "active" : ""}`}
              onClick={() => setStep(item.num)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {topMatchName && topMatchScore !== null && (
          <button
            type="button"
            className="jump-top-btn"
            onClick={onJumpToTop}
          >
            <span className="pulse-dot" aria-hidden="true" />
            <span>
              Top Pick: <strong>{topMatchName}</strong> ({topMatchScore}%) &darr;
            </span>
          </button>
        )}
      </div>

      <div className="guided-stage">
        {step === 1 && (
          <div className="guided-step-content">
            <div className="guided-step-head">
              <div>
                <h3>How much are you planning to spend?</h3>
                <p>
                  Current ceiling:{" "}
                  <strong>{formatPrice(preferences.maxBudget, currency)}</strong>
                </p>
              </div>
              <button
                type="button"
                className="primary-btn small-btn"
                onClick={() => setStep(2)}
              >
                Next: Size &rarr;
              </button>
            </div>

            <div className="guided-card-grid four">
              {BUDGET_CARDS.map((card) => {
                const active =
                  preferences.maxBudget >= card.min &&
                  preferences.maxBudget <= card.max &&
                  preferences.minBudget === card.min;
                return (
                  <button
                    key={card.label}
                    type="button"
                    className={`guided-choice-card ${active ? "active" : ""}`}
                    onClick={() =>
                      onChange({
                        ...preferences,
                        minBudget: card.min,
                        maxBudget: card.max,
                      })
                    }
                  >
                    <strong>{card.label}</strong>
                    <span className="choice-metric">
                      Up to {formatPrice(card.max, currency)}
                    </span>
                    <span className="choice-hint">{card.hint}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="guided-step-content">
            <div className="guided-step-head">
              <div>
                <h3>What size &amp; seating fits your daily routine?</h3>
                <p>
                  Targeting at least <strong>{preferences.minSeats}+ seats</strong>
                </p>
              </div>
              <div className="guided-nav-btns">
                <button
                  type="button"
                  className="secondary-btn small-btn"
                  onClick={() => setStep(1)}
                >
                  &larr; Back
                </button>
                <button
                  type="button"
                  className="primary-btn small-btn"
                  onClick={() => setStep(3)}
                >
                  Next: Priorities &rarr;
                </button>
              </div>
            </div>

            <div className="guided-card-grid four">
              {SIZE_CARDS.map((card) => {
                const active = preferences.sizePreference === card.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    className={`guided-choice-card ${active ? "active" : ""}`}
                    onClick={() =>
                      onChange({
                        ...preferences,
                        sizePreference: card.id,
                        minSeats: card.seats,
                      })
                    }
                  >
                    <strong>{card.title}</strong>
                    <span className="choice-metric">{card.seats}+ seats</span>
                    <span className="choice-hint">{card.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="guided-step-content">
            <div className="guided-step-head">
              <div>
                <h3>Select the driving needs that matter most</h3>
                <p>
                  Click multiple priorities to weight your recommendations (
                  {preferences.needs.length} active)
                </p>
              </div>
              <div className="guided-nav-btns">
                <button
                  type="button"
                  className="secondary-btn small-btn"
                  onClick={() => setStep(2)}
                >
                  &larr; Back
                </button>
                <button
                  type="button"
                  className="primary-btn small-btn"
                  onClick={onJumpToTop}
                >
                  View Ranked Picks &darr;
                </button>
              </div>
            </div>

            <div className="guided-needs-grid">
              {NEED_OPTIONS.map((need) => {
                const active = preferences.needs.includes(need.key);
                return (
                  <button
                    key={need.key}
                    type="button"
                    className={`guided-need-pill ${active ? "active" : ""}`}
                    onClick={() => toggleNeed(need.key)}
                  >
                    <span aria-hidden="true">{NEED_ICONS[need.key]}</span>
                    <span>{need.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
