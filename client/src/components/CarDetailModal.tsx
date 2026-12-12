import { useEffect, useState } from "react";
import type { CurrencyCode, NeedKey, RecommendedCar } from "../types";
import {
  calculateMonthlyPayment,
  formatExactCurrency,
  formatPrice,
  NEED_OPTIONS,
} from "../utils/formatters";
import { CarIllustration } from "./CarIllustration";
import { MatchRing } from "./MatchRing";

interface CarDetailModalProps {
  car: RecommendedCar;
  currency: CurrencyCode;
  isSaved: boolean;
  onToggleSave: (slug: string) => void;
  onClose: () => void;
}

type ModalToolTab = "scores" | "emi" | "fuel";

export function CarDetailModal({
  car,
  currency,
  isSaved,
  onToggleSave,
  onClose,
}: CarDetailModalProps) {
  const [selectedPaint, setSelectedPaint] = useState(car.accentColor);
  const [toolTab, setToolTab] = useState<ModalToolTab>("emi");

  // EMI controls
  const [downPct, setDownPct] = useState(20);
  const [months, setMonths] = useState(60);
  const [rate, setRate] = useState(6.2);

  // Energy cost controls
  const [monthlyMiles, setMonthlyMiles] = useState(900);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const paintSwatches = [
    { name: "Signature", color: car.accentColor },
    { name: "Cobalt Blue", color: "#2563eb" },
    { name: "Crimson Red", color: "#dc2626" },
    { name: "Emerald Green", color: "#059669" },
    { name: "Obsidian Slate", color: "#1e293b" },
    { name: "Sunset Copper", color: "#d97706" },
  ];

  const monthlyUsd = calculateMonthlyPayment(car.price, downPct, rate, months);
  const downPaymentUsd = car.price * (downPct / 100);
  const totalPaidUsd = monthlyUsd * months + downPaymentUsd;
  const totalInterestUsd = Math.max(0, totalPaidUsd - car.price);

  // Simple transparent fuel / electricity monthly estimate (USD baseline)
  const monthlyEnergyUsd =
    car.fuelType === "Electric"
      ? (monthlyMiles / 3.4) * 0.16 // ~3.4 mi/kWh at $0.16/kWh
      : (monthlyMiles / car.mpgCombined) * 3.6; // $3.60/gal reference

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
      onClick={onClose}
    >
      <div className="modal-panel large" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <MatchRing score={car.matchScore} size={54} />
            <div>
              <div className="modal-badges-inline">
                <span className="rank-badge">{car.bodyStyle}</span>
                <span className="best-for-pill">{car.bestFor.join(" • ")}</span>
              </div>
              <h2 id="detail-modal-title">
                {car.year} {car.make} {car.model} — {car.trim}
              </h2>
              <p className="modal-subtitle">{car.summary}</p>
            </div>
          </div>

          <div className="modal-header-actions">
            <button
              type="button"
              className={`secondary-btn ${isSaved ? "active-compare" : ""}`}
              onClick={() => onToggleSave(car.slug)}
            >
              {isSaved ? "★ In Garage" : "☆ Save to Garage"}
            </button>
            <button
              type="button"
              className="secondary-btn"
              onClick={onClose}
              aria-label="Close modal"
            >
              Close
            </button>
          </div>
        </div>

        <div className="detail-grid">
          <div className="detail-overview">
            <div
              className="detail-stage"
              style={{
                background: `radial-gradient(circle at 35% 45%, ${selectedPaint}28, transparent 68%), var(--surface-subtle)`,
              }}
            >
              <CarIllustration
                bodyStyle={car.bodyStyle}
                accentColor={selectedPaint}
              />
              <div className="detail-stage-right">
                <div className="detail-price-tag">
                  <span>Estimated MSRP</span>
                  <strong>{formatPrice(car.price, currency)}</strong>
                </div>

                <div className="paint-picker" aria-label="Showroom paint preview">
                  <span>Paint Preview:</span>
                  <div className="swatch-row">
                    {paintSwatches.map((swatch) => (
                      <button
                        key={swatch.name}
                        type="button"
                        title={swatch.name}
                        aria-label={`Preview ${swatch.name} paint`}
                        className={`paint-swatch ${
                          selectedPaint === swatch.color ? "active" : ""
                        }`}
                        style={{ backgroundColor: swatch.color }}
                        onClick={() => setSelectedPaint(swatch.color)}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="detail-specs-grid">
              <div className="spec-cell">
                <span>Body / Size</span>
                <strong>
                  {car.bodyStyle} ({car.sizeClass})
                </strong>
              </div>
              <div className="spec-cell">
                <span>Powertrain</span>
                <strong>{car.fuelType}</strong>
              </div>
              <div className="spec-cell">
                <span>Efficiency</span>
                <strong>
                  {car.mpgCombined}{" "}
                  {car.fuelType === "Electric" ? "MPGe" : "MPG"}
                </strong>
              </div>
              <div className="spec-cell">
                <span>Driving Range</span>
                <strong>{car.rangeMiles} mi</strong>
              </div>
              <div className="spec-cell">
                <span>Horsepower</span>
                <strong>{car.horsepower} hp</strong>
              </div>
              <div className="spec-cell">
                <span>Drivetrain</span>
                <strong>
                  {car.drivetrain} • {car.transmission}
                </strong>
              </div>
              <div className="spec-cell">
                <span>Seating / Cargo</span>
                <strong>
                  {car.seats} seats • {car.cargoCuFt} cu.ft
                </strong>
              </div>
              <div className="spec-cell">
                <span>Reliability / Safety</span>
                <strong>
                  {car.reliabilityScore}/10 • {car.safetyRating}/5 ★
                </strong>
              </div>
            </div>

            <div className="pros-cons-grid">
              <div className="pros-box">
                <h3>Standout Strengths</h3>
                <ul>
                  {car.pros.map((pro) => (
                    <li key={pro}>{pro}</li>
                  ))}
                </ul>
              </div>
              <div className="cons-box">
                <h3>Things to Keep in Mind</h3>
                <ul>
                  {car.cons.map((con) => (
                    <li key={con}>{con}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="detail-sidebar">
            <div className="sidebar-tool-tabs" role="tablist" aria-label="Vehicle analysis tools">
              <button
                type="button"
                role="tab"
                aria-selected={toolTab === "emi"}
                className={toolTab === "emi" ? "active" : ""}
                onClick={() => setToolTab("emi")}
              >
                EMI Estimator
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={toolTab === "fuel"}
                className={toolTab === "fuel" ? "active" : ""}
                onClick={() => setToolTab("fuel")}
              >
                Running Cost
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={toolTab === "scores"}
                className={toolTab === "scores" ? "active" : ""}
                onClick={() => setToolTab("scores")}
              >
                Capabilities
              </button>
            </div>

            {toolTab === "emi" && (
              <div className="emi-card">
                <h3>Monthly Payment Estimator</h3>
                <div className="emi-result">
                  <div>
                    <span>Estimated Monthly</span>
                    <small className="emi-sub">
                      Down: {formatExactCurrency(downPaymentUsd, currency)} •
                      Interest: {formatExactCurrency(totalInterestUsd, currency)}
                    </small>
                  </div>
                  <strong>{formatExactCurrency(monthlyUsd, currency)} / mo</strong>
                </div>

                <div className="emi-control">
                  <div className="pref-label-row">
                    <label htmlFor="emi-down">Down Payment</label>
                    <span>{downPct}%</span>
                  </div>
                  <input
                    id="emi-down"
                    type="range"
                    min={0}
                    max={50}
                    step={5}
                    value={downPct}
                    onChange={(e) => setDownPct(Number(e.target.value))}
                  />
                </div>

                <div className="emi-control">
                  <div className="pref-label-row">
                    <label htmlFor="emi-term">Loan Term</label>
                    <span>{months} months</span>
                  </div>
                  <div className="seat-pills">
                    {[36, 48, 60, 72].map((term) => (
                      <button
                        key={term}
                        type="button"
                        className={`mini-pill ${months === term ? "active" : ""}`}
                        onClick={() => setMonths(term)}
                      >
                        {term}m
                      </button>
                    ))}
                  </div>
                </div>

                <div className="emi-control">
                  <div className="pref-label-row">
                    <label htmlFor="emi-rate">Interest Rate (APR)</label>
                    <span>{rate.toFixed(1)}%</span>
                  </div>
                  <input
                    id="emi-rate"
                    type="range"
                    min={2}
                    max={14}
                    step={0.2}
                    value={rate}
                    onChange={(e) => setRate(Number(e.target.value))}
                  />
                </div>
              </div>
            )}

            {toolTab === "fuel" && (
              <div className="emi-card">
                <h3>Estimated Fuel / Energy Cost</h3>
                <div className="emi-result">
                  <div>
                    <span>Monthly Energy Spend</span>
                    <small className="emi-sub">
                      5-yr estimate:{" "}
                      {formatExactCurrency(monthlyEnergyUsd * 60, currency)}
                    </small>
                  </div>
                  <strong>
                    {formatExactCurrency(monthlyEnergyUsd, currency)} / mo
                  </strong>
                </div>

                <div className="emi-control">
                  <div className="pref-label-row">
                    <label htmlFor="monthly-miles">Monthly Driving Distance</label>
                    <span>
                      {monthlyMiles.toLocaleString()} mi (
                      {Math.round(monthlyMiles * 1.609).toLocaleString()} km)
                    </span>
                  </div>
                  <input
                    id="monthly-miles"
                    type="range"
                    min={250}
                    max={2500}
                    step={50}
                    value={monthlyMiles}
                    onChange={(e) => setMonthlyMiles(Number(e.target.value))}
                  />
                </div>

                <p className="energy-note">
                  {car.fuelType === "Electric"
                    ? "Calculated using ~3.4 mi/kWh home charging baseline."
                    : `Calculated using ${car.mpgCombined} MPG combined rating.`}
                </p>
              </div>
            )}

            {toolTab === "scores" && (
              <div className="score-card">
                <h3>Capability Breakdown</h3>
                <div className="need-bars">
                  {NEED_OPTIONS.map((opt) => {
                    const val = car.needsScores[opt.key as NeedKey] || 0;
                    return (
                      <div key={opt.key} className="need-bar-row">
                        <div className="need-bar-label">
                          <span>{opt.short}</span>
                          <strong>{val}/10</strong>
                        </div>
                        <div className="need-bar-track">
                          <div
                            className="need-bar-fill"
                            style={{ width: `${val * 10}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {car.matchReasons.length > 0 && (
              <div className="score-card">
                <h3>Why AutoMart Recommended This</h3>
                <ul className="modal-reasons-list">
                  {car.matchReasons.map((reason) => (
                    <li key={reason}>{reason}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
