import { useEffect } from "react";
import type { CurrencyCode, RecommendedCar } from "../types";
import { formatPrice } from "../utils/formatters";
import { CarIllustration } from "./CarIllustration";
import { MatchRing } from "./MatchRing";

interface CompareModalProps {
  cars: RecommendedCar[];
  currency: CurrencyCode;
  onRemove: (slug: string) => void;
  onClose: () => void;
}

export function CompareModal({
  cars,
  currency,
  onRemove,
  onClose,
}: CompareModalProps) {
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const lowestPrice = Math.min(...cars.map((c) => c.price));
  const bestMpg = Math.max(...cars.map((c) => c.mpgCombined));
  const bestHp = Math.max(...cars.map((c) => c.horsepower));
  const bestCargo = Math.max(...cars.map((c) => c.cargoCuFt));
  const bestMatch = Math.max(...cars.map((c) => c.matchScore));

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
      onClick={onClose}
    >
      <div className="modal-panel large" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h2 id="compare-modal-title">Side-by-Side Comparison</h2>
            <p className="modal-subtitle">
              Comparing {cars.length} shortlisted vehicles — green highlights show
              the category leader.
            </p>
          </div>
          <button type="button" className="secondary-btn" onClick={onClose}>
            Close
          </button>
        </div>

        <div className="compare-table-wrap">
          <table className="compare-table">
            <thead>
              <tr>
                <th>Specification</th>
                {cars.map((car) => (
                  <th key={car.slug}>
                    <div className="compare-col-head">
                      <div className="compare-col-visual">
                        <CarIllustration
                          bodyStyle={car.bodyStyle}
                          accentColor={car.accentColor}
                          compact
                          showBeam={false}
                        />
                        <MatchRing score={car.matchScore} size={40} />
                      </div>
                      <strong>
                        {car.year} {car.make} {car.model}
                      </strong>
                      <span>{car.trim}</span>
                      <button
                        type="button"
                        className="link-btn"
                        onClick={() => onRemove(car.slug)}
                      >
                        Remove
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Match Score</td>
                {cars.map((car) => (
                  <td
                    key={car.slug}
                    className={car.matchScore === bestMatch ? "winner-cell" : ""}
                  >
                    <strong>{car.matchScore}%</strong>
                    {car.matchScore === bestMatch && (
                      <span className="winner-tag">Top Match</span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td>Price</td>
                {cars.map((car) => (
                  <td
                    key={car.slug}
                    className={car.price === lowestPrice ? "winner-cell" : ""}
                  >
                    <strong>{formatPrice(car.price, currency)}</strong>
                    {car.price === lowestPrice && (
                      <span className="winner-tag">Best Value</span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td>Body &amp; Size</td>
                {cars.map((car) => (
                  <td key={car.slug}>
                    {car.bodyStyle} ({car.sizeClass})
                  </td>
                ))}
              </tr>
              <tr>
                <td>Powertrain</td>
                {cars.map((car) => (
                  <td key={car.slug}>
                    {car.fuelType} • {car.drivetrain}
                  </td>
                ))}
              </tr>
              <tr>
                <td>Efficiency</td>
                {cars.map((car) => (
                  <td
                    key={car.slug}
                    className={car.mpgCombined === bestMpg ? "winner-cell" : ""}
                  >
                    {car.mpgCombined}{" "}
                    {car.fuelType === "Electric" ? "MPGe" : "MPG"}
                    {car.mpgCombined === bestMpg && (
                      <span className="winner-tag">Most Efficient</span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td>Range</td>
                {cars.map((car) => (
                  <td key={car.slug}>{car.rangeMiles} miles</td>
                ))}
              </tr>
              <tr>
                <td>Horsepower</td>
                {cars.map((car) => (
                  <td
                    key={car.slug}
                    className={car.horsepower === bestHp ? "winner-cell" : ""}
                  >
                    {car.horsepower} hp
                    {car.horsepower === bestHp && (
                      <span className="winner-tag">Most Power</span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td>Seats</td>
                {cars.map((car) => (
                  <td key={car.slug}>{car.seats} passengers</td>
                ))}
              </tr>
              <tr>
                <td>Max Cargo</td>
                {cars.map((car) => (
                  <td
                    key={car.slug}
                    className={car.cargoCuFt === bestCargo ? "winner-cell" : ""}
                  >
                    {car.cargoCuFt} cu.ft
                    {car.cargoCuFt === bestCargo && (
                      <span className="winner-tag">Most Space</span>
                    )}
                  </td>
                ))}
              </tr>
              <tr>
                <td>Reliability</td>
                {cars.map((car) => (
                  <td key={car.slug}>{car.reliabilityScore} / 10</td>
                ))}
              </tr>
              <tr>
                <td>Best For</td>
                {cars.map((car) => (
                  <td key={car.slug}>{car.bestFor.join(", ")}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
