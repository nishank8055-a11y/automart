import { useId } from "react";
import type { BodyStyle } from "../types";

interface CarIllustrationProps {
  bodyStyle: BodyStyle;
  accentColor: string;
  compact?: boolean;
  showBeam?: boolean;
}

export function CarIllustration({
  bodyStyle,
  accentColor,
  compact = false,
  showBeam = true,
}: CarIllustrationProps) {
  const uid = useId().replace(/:/g, "");
  const height = compact ? 62 : 94;

  const bodyGradId = `body-${uid}`;
  const glassGradId = `glass-${uid}`;
  const beamGradId = `beam-${uid}`;

  return (
    <div
      className={`car-illustration ${compact ? "compact" : ""}`}
      style={{ ["--car-accent" as string]: accentColor }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 260 108"
        height={height}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={bodyGradId} x1="0" y1="20" x2="0" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.92" />
            <stop offset="55%" stopColor={accentColor} />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0.88" />
          </linearGradient>
          <linearGradient id={glassGradId} x1="80" y1="26" x2="180" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.92" />
            <stop offset="50%" stopColor="#bae6fd" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#e2e8f0" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id={beamGradId} x1="214" y1="56" x2="258" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Studio ground shadow */}
        <ellipse cx="126" cy="91" rx="98" ry="8" fill="rgba(15, 23, 42, 0.16)" />
        <ellipse cx="126" cy="91" rx="68" ry="4" fill="rgba(15, 23, 42, 0.18)" />

        {/* Subtle headlight beam on hover */}
        {showBeam && (
          <path
            className="car-headlight-beam"
            d="M214 55 L258 46 L258 72 L214 61 Z"
            fill={`url(#${beamGradId})`}
          />
        )}

        {bodyStyle === "Pickup Truck" ? (
          <>
            <path
              d="M26 70 L30 48 L72 45 L94 27 L146 27 L150 48 L218 50 L223 70 Z"
              fill={`url(#${bodyGradId})`}
            />
            <path
              d="M97 31 L141 31 L144 48 L79 47 Z"
              fill={`url(#${glassGradId})`}
            />
            <rect x="152" y="44" width="62" height="4" rx="2" fill="rgba(255,255,255,0.4)" />
            <path d="M52 57 L196 57" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
          </>
        ) : bodyStyle === "3-Row SUV" ||
          bodyStyle === "Midsize SUV" ||
          bodyStyle === "Compact SUV" ? (
          <>
            {/* Roof rail */}
            <path
              d={
                bodyStyle === "3-Row SUV"
                  ? "M86 24 L190 24"
                  : "M94 25 L176 25"
              }
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d={
                bodyStyle === "3-Row SUV"
                  ? "M24 72 L29 50 L60 45 L83 25 L198 26 L218 48 L223 72 Z"
                  : "M28 72 L35 49 L68 45 L91 26 L182 27 L212 49 L219 72 Z"
              }
              fill={`url(#${bodyGradId})`}
            />
            <path
              d={
                bodyStyle === "3-Row SUV"
                  ? "M87 30 L191 31 L206 48 L70 47 Z"
                  : "M94 31 L177 32 L200 48 L76 47 Z"
              }
              fill={`url(#${glassGradId})`}
            />
            <line x1="130" y1="29" x2="130" y2="48" stroke={accentColor} strokeWidth="3.2" />
            {bodyStyle === "3-Row SUV" && (
              <line x1="168" y1="30" x2="171" y2="48" stroke={accentColor} strokeWidth="2.8" />
            )}
            <path d="M52 58 L194 58" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
          </>
        ) : bodyStyle === "Hatchback" ? (
          <>
            <path
              d="M30 72 L35 52 L70 47 L96 29 L166 29 L198 48 L216 58 L219 72 Z"
              fill={`url(#${bodyGradId})`}
            />
            <path
              d="M98 33 L162 33 L188 48 L78 48 Z"
              fill={`url(#${glassGradId})`}
            />
            <line x1="128" y1="32" x2="128" y2="49" stroke={accentColor} strokeWidth="3" />
            <path d="M56 59 L192 59" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
          </>
        ) : bodyStyle === "Sports Coupe" ? (
          <>
            {/* Subtle rear spoiler */}
            <path d="M26 49 L38 49 L34 43 L24 44 Z" fill={accentColor} />
            <path
              d="M24 72 L29 55 L76 48 L106 31 L160 31 L200 49 L222 57 L222 72 Z"
              fill={`url(#${bodyGradId})`}
            />
            <path
              d="M107 35 L156 35 L186 49 L84 49 Z"
              fill={`url(#${glassGradId})`}
            />
            <path d="M58 60 L198 59" stroke="rgba(255,255,255,0.28)" strokeWidth="1.6" />
          </>
        ) : (
          <>
            {/* Sedan */}
            <path
              d="M24 72 L30 53 L70 48 L96 29 L160 29 L190 48 L218 54 L222 72 Z"
              fill={`url(#${bodyGradId})`}
            />
            <path
              d="M98 33 L156 33 L180 48 L78 48 Z"
              fill={`url(#${glassGradId})`}
            />
            <line x1="126" y1="32" x2="126" y2="49" stroke={accentColor} strokeWidth="3" />
            <path d="M56 59 L196 59" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
          </>
        )}

        {/* LED Headlight & Taillight */}
        <rect x="206" y="54" width="13" height="5" rx="2.5" fill="#fef9c3" />
        <rect x="27" y="55" width="10" height="5" rx="2" fill="#fca5a5" />

        {/* Wheels with alloy spokes */}
        {[70, 180].map((cx) => (
          <g key={cx} className="car-wheel">
            <circle cx={cx} cy="74" r="16" fill="#0f172a" />
            <circle cx={cx} cy="74" r="10.5" fill="#e2e8f0" />
            <circle cx={cx} cy="74" r="4" fill="#334155" />
            <line x1={cx - 8} y1="74" x2={cx + 8} y2="74" stroke="#64748b" strokeWidth="1.5" />
            <line x1={cx} y1="66" x2={cx} y2="82" stroke="#64748b" strokeWidth="1.5" />
          </g>
        ))}
      </svg>
    </div>
  );
}
