interface MatchRingProps {
  score: number;
  size?: number;
}

export function MatchRing({ score, size = 48 }: MatchRingProps) {
  const strokeWidth = 4;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));
  const offset = circumference - (clamped / 100) * circumference;

  const tone =
    clamped >= 85 ? "excellent" : clamped >= 70 ? "good" : "fair";

  return (
    <div
      className={`match-ring ${tone}`}
      style={{ width: size, height: size }}
      aria-label={`${clamped}% match score`}
      title={`${clamped}% Match`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          className="match-ring-bg"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <circle
          className="match-ring-fill"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <span className="match-ring-text">{clamped}%</span>
    </div>
  );
}
