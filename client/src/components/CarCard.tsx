import { useState } from "react";
import type { CurrencyCode, RecommendedCar } from "../types";
import { formatPrice } from "../utils/formatters";
import { CarIllustration } from "./CarIllustration";
import { MatchRing } from "./MatchRing";

interface CarCardProps {
  car: RecommendedCar;
  rank?: number;
  currency: CurrencyCode;
  isSaved: boolean;
  isCompared: boolean;
  onToggleSave: (slug: string) => void;
  onToggleCompare: (slug: string) => void;
  onInspect: (car: RecommendedCar) => void;
  featured?: boolean;
}

export function CarCard({
  car,
  rank,
  currency,
  isSaved,
  isCompared,
  onToggleSave,
  onToggleCompare,
  onInspect,
  featured = false,
}: CarCardProps) {
  const [showAllReasons, setShowAllReasons] = useState(false);

  const visibleReasons = showAllReasons
    ? car.matchReasons
    : car.matchReasons.slice(0, featured ? 3 : 2);

  return (
    <article
      className={`car-card ${featured ? "featured" : ""} ${
        rank === 1 ? "top-winner" : ""
      }`}
    >
      <div className="car-card-top">
        <div className="car-badges">
          {rank !== undefined && (
            <span className={`rank-badge ${rank === 1 ? "winner" : ""}`}>
              {rank === 1 ? "🏆 #1 Best Pick" : `#${rank} Pick`}
            </span>
          )}
          <span className="best-for-pill">{car.bestFor[0]}</span>
        </div>

        <div className="card-top-right">
          <MatchRing score={car.matchScore} size={featured ? 48 : 42} />
          <button
            type="button"
            className={`icon-action-btn ${isSaved ? "saved" : ""}`}
            onClick={() => onToggleSave(car.slug)}
            aria-pressed={isSaved}
            title={isSaved ? "Remove from Saved Garage" : "Save to Garage"}
          >
            {isSaved ? "★" : "☆"}
          </button>
        </div>
      </div>

      <div
        className="car-visual-stage"
        style={{
          background: `radial-gradient(circle at 50% 35%, ${car.accentColor}20, transparent 70%), var(--surface-subtle)`,
        }}
        onClick={() => onInspect(car)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onInspect(car);
          }
        }}
        aria-label={`Inspect ${car.year} ${car.make} ${car.model}`}
      >
        <CarIllustration
          bodyStyle={car.bodyStyle}
          accentColor={car.accentColor}
          compact={!featured}
        />
        <div className="stage-meta-row">
          <span className="body-tag">
            {car.bodyStyle} • {car.sizeClass}
          </span>
          <span className="inspect-hint">Quick Specs &rarr;</span>
        </div>
      </div>

      <div className="car-title-row">
        <div>
          <h3>
            {car.year} {car.make} {car.model}
          </h3>
          <p className="car-trim">
            {car.trim} • {car.drivetrain} • {car.transmission}
          </p>
        </div>
        <div className="car-price">{formatPrice(car.price, currency)}</div>
      </div>

      <div className="spec-strip">
        <div>
          <span>Fuel</span>
          <strong>{car.fuelType}</strong>
        </div>
        <div>
          <span>Economy</span>
          <strong>
            {car.mpgCombined} {car.fuelType === "Electric" ? "MPGe" : "MPG"}
          </strong>
        </div>
        <div>
          <span>Seats</span>
          <strong>{car.seats} seats</strong>
        </div>
        <div>
          <span>Cargo</span>
          <strong>{car.cargoCuFt} cu.ft</strong>
        </div>
      </div>

      <div className="reasons-box">
        <div className="reasons-head">
          <span className="reasons-title">Why it matches you</span>
          {car.matchReasons.length > (featured ? 3 : 2) && (
            <button
              type="button"
              className="link-btn"
              onClick={() => setShowAllReasons((prev) => !prev)}
            >
              {showAllReasons ? "Less" : `+${car.matchReasons.length - (featured ? 3 : 2)} more`}
            </button>
          )}
        </div>
        <ul>
          {visibleReasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
        {car.tradeoffs.length > 0 && (
          <p className="tradeoff-note">Trade-off: {car.tradeoffs[0]}</p>
        )}
      </div>

      <div className="car-card-actions">
        <button
          type="button"
          className="primary-btn small-btn"
          onClick={() => onInspect(car)}
        >
          Specs, EMI &amp; Paint
        </button>
        <button
          type="button"
          className={`secondary-btn small-btn ${
            isCompared ? "active-compare" : ""
          }`}
          onClick={() => onToggleCompare(car.slug)}
        >
          {isCompared ? "✓ In Compare" : "+ Compare"}
        </button>
      </div>
    </article>
  );
}
