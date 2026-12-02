
import { useEffect, useState, useId } from "react";
import { Info } from "lucide-react";

type ScoreRingProps = {
  title: string;
  value: number | null;
  color: string;
  description: string;
};

export function ScoreRing({
  title,
  value,
  color,
  description,
}: ScoreRingProps) {
  const [progress, setProgress] = useState(0);
  const [showInfo, setShowInfo] = useState(false);
  const infoId = useId();

  const radius = 58;
  const circumference = 2 * Math.PI * radius;

  const score =
    value === null || !Number.isFinite(value)
      ? null
      : Math.max(0, Math.min(100, value));

  useEffect(() => {
    setProgress(0);

    const timer = requestAnimationFrame(() => {
      setProgress(score ?? 0);
    });

    return () => cancelAnimationFrame(timer);
  }, [score]);

  return (
    <div className="flex flex-col items-center gap-3 py-4">
      <div className="flex items-center justify-center gap-2">
        <h3 className="text-center text-sm font-semibold">
          {title}
        </h3>

        <div
          className="relative"
          onMouseEnter={() => setShowInfo(true)}
          onMouseLeave={() => setShowInfo(false)}
        >
          <button
            type="button"
            aria-label={`Інформація: ${title}`}
            aria-expanded={showInfo}
            aria-describedby={showInfo ? infoId : undefined}
            className="text-muted-foreground transition hover:text-primary"
            onClick={() => setShowInfo(!showInfo)}
            onFocus={() => setShowInfo(true)}
            onBlur={() => setShowInfo(false)}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                setShowInfo(false);
              }
            }}
          >
            <Info className="h-4 w-4" />
          </button>

          {showInfo && (
            <div
              id={infoId}
              role="tooltip"
              className="absolute left-1/2 top-full z-50 mt-2 w-56 -translate-x-1/2 rounded-xl border border-border bg-background p-4 text-xs leading-relaxed text-foreground shadow-xl"
            >
              {description}
            </div>
          )}
        </div>
      </div>

      <svg
        viewBox="0 0 140 140"
        className="h-36 w-36"
        role="img"
        aria-label={`${title}: ${
          score === null ? "недостатньо даних" : `${score}%`
        }`}
      >
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          className="text-muted opacity-70"
        />

        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={
            circumference * (1 - progress / 100)
          }
          transform="rotate(-90 70 70)"
          className="transition-all duration-1000 ease-out motion-reduce:transition-none"
        />

        <text
          x="70"
          y="70"
          textAnchor="middle"
          dominantBaseline="central"
          fill={score === null ? "currentColor" : color}
          className="font-display text-3xl font-bold"
        >
          {score === null ? "—" : `${Math.round(score)}%`}
        </text>
      </svg>

      {score === null && (
        <p className="text-center text-xs text-muted-foreground">
          Недостатньо даних
        </p>
      )}
    </div>
  );
}
