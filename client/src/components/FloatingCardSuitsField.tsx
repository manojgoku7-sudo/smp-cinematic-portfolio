import { memo } from "react";

interface FloatingCardSuitsFieldProps {
  motionPaused?: boolean;
}

type SuitId = "spade" | "heart" | "diamond" | "club";

interface SuitSpec {
  id: SuitId;
  floatClass: string;
  offsetClass: string;
  outerPath: string;
  accentPaths: readonly string[];
  coreNode?: { cx: number; cy: number; r: number };
}

const SUIT_SPECS: readonly SuitSpec[] = [
  {
    id: "spade",
    floatClass: "cosmic-suit-float-1",
    offsetClass: "-translate-y-1.5 md:-translate-y-2.5",
    outerPath:
      "M32 7.5 C26.8 16.4 12.2 27.2 12.2 38.8 C12.2 46.2 17.9 50.8 24.4 50 C27.4 49.6 29.5 47.8 30.8 45.8 C30.4 50.4 28.4 54 24.8 56.5 H39.2 C35.6 54 33.6 50.4 33.2 45.8 C34.5 47.8 36.6 49.6 39.6 50 C46.1 50.8 51.8 46.2 51.8 38.8 C51.8 27.2 37.2 16.4 32 7.5 Z",
    accentPaths: [
      "M32 13.5 L32 44.5",
      "M25.6 22.8 C20.4 28.4 17.4 33.4 17.4 38.2",
    ],
    coreNode: { cx: 32, cy: 33.5, r: 1.55 },
  },
  {
    id: "heart",
    floatClass: "cosmic-suit-float-2",
    offsetClass: "translate-y-1.5 md:translate-y-2",
    outerPath:
      "M32 55.2 C29.4 52.8 11.5 39 11.5 25.4 C11.5 16.9 18.1 11.2 25.3 11.2 C28.7 11.2 31 13 32 15.4 C33 13 35.3 11.2 38.7 11.2 C45.9 11.2 52.5 16.9 52.5 25.4 C52.5 39 34.6 52.8 32 55.2 Z",
    accentPaths: [
      "M32 19 L32 48.2",
      "M17.2 24.6 C17.5 19.6 20.9 16.5 25.2 16.4",
    ],
    coreNode: { cx: 32, cy: 30, r: 1.55 },
  },
  {
    id: "diamond",
    floatClass: "cosmic-suit-float-3",
    offsetClass: "-translate-y-2 md:-translate-y-3",
    outerPath:
      "M32 7.5 C36.2 18.8 43.2 26.8 53 32 C43.2 37.2 36.2 45.2 32 56.5 C27.8 45.2 20.8 37.2 11 32 C20.8 26.8 27.8 18.8 32 7.5 Z",
    accentPaths: [
      "M32 13.5 L32 50.5",
      "M18.2 32 L45.8 32",
      "M32 19.2 L41.8 32 L32 44.8 L22.2 32 Z",
    ],
    coreNode: { cx: 32, cy: 32, r: 1.75 },
  },
  {
    id: "club",
    floatClass: "cosmic-suit-float-4",
    offsetClass: "translate-y-1 md:translate-y-1.5",
    outerPath:
      "M32 9 C26 9 21.4 13.6 21.4 19.4 C21.4 22.8 23 25.8 25.4 27.6 C23.8 26.5 21.8 25.8 19.6 25.8 C13.8 25.8 9.2 30.4 9.2 36.1 C9.2 41.8 13.8 46.2 19.6 46.2 C24.4 46.2 28.4 43.1 29.8 38.9 C30.1 46.8 28.1 52.6 24.4 56.5 H39.6 C35.9 52.6 33.9 46.8 34.2 38.9 C35.6 43.1 39.6 46.2 44.4 46.2 C50.2 46.2 54.8 41.8 54.8 36.1 C54.8 30.4 50.2 25.8 44.4 25.8 C42.2 25.8 40.2 26.5 38.6 27.6 C41 25.8 42.6 22.8 42.6 19.4 C42.6 13.6 38 9 32 9 Z",
    accentPaths: [
      "M27.1 19 C27.2 16 29.3 13.9 32 13.9",
      "M32 34 L32 52.5",
    ],
    coreNode: { cx: 32, cy: 33.2, r: 1.65 },
  },
];

export const FloatingCardSuitsField = memo(function FloatingCardSuitsField({
  motionPaused = false,
}: FloatingCardSuitsFieldProps) {
  return (
    <div
      className={`cosmic-suits-field relative mx-auto mt-4 md:mt-6 w-full max-w-[46rem] min-h-[68px] sm:min-h-[76px] md:min-h-[82px] flex items-center justify-center pointer-events-none select-none overflow-visible ${motionPaused ? "is-motion-paused" : ""}`}
      aria-hidden="true"
    >
      {/* 4 Sculpted Playing-Card Suits Floating in Mid-Air */}
      <div className="relative z-10 flex w-full max-w-[36rem] items-center justify-around sm:justify-between px-4 sm:px-10">
        {SUIT_SPECS.map((suit) => (
          <div
            key={suit.id}
            className={`cosmic-suit-anchor ${suit.offsetClass}`}
          >
            <div className={`cosmic-suit-orb ${suit.floatClass}`}>
              <span className="cosmic-suit-halo" />
              <svg
                className="cosmic-suit-svg w-9 h-9 sm:w-10 sm:h-10 md:w-11 md:h-11"
                viewBox="0 0 64 64"
                fill="none"
              >
                <defs>
                  <linearGradient
                    id={`suit-body-${suit.id}`}
                    x1="14%"
                    y1="8%"
                    x2="86%"
                    y2="92%"
                  >
                    <stop offset="0%" stopColor="#261b47" stopOpacity="0.96" />
                    <stop offset="46%" stopColor="#120d22" stopOpacity="0.97" />
                    <stop offset="100%" stopColor="#07050e" stopOpacity="0.98" />
                  </linearGradient>

                  <linearGradient
                    id={`suit-rim-${suit.id}`}
                    x1="12%"
                    y1="6%"
                    x2="88%"
                    y2="94%"
                  >
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                    <stop offset="38%" stopColor="#ddd4ff" stopOpacity="0.88" />
                    <stop offset="72%" stopColor="#9f7aea" stopOpacity="0.72" />
                    <stop offset="100%" stopColor="#c4b5fd" stopOpacity="0.9" />
                  </linearGradient>

                  <linearGradient
                    id={`suit-sheen-${suit.id}`}
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.5" />
                    <stop offset="55%" stopColor="#c4b5fd" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {/* Sculpted obsidian body with cosmic silver-violet rim */}
                <path
                  d={suit.outerPath}
                  fill={`url(#suit-body-${suit.id})`}
                  stroke={`url(#suit-rim-${suit.id})`}
                  strokeWidth="1.65"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />

                {/* Subtle inner specular facet lines */}
                {suit.accentPaths.map((d, pathIdx) => (
                  <path
                    key={pathIdx}
                    d={d}
                    stroke={`url(#suit-sheen-${suit.id})`}
                    strokeWidth="1.05"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ))}

                {/* Central cosmic silver pinpoint glint */}
                {suit.coreNode ? (
                  <circle
                    cx={suit.coreNode.cx}
                    cy={suit.coreNode.cy}
                    r={suit.coreNode.r}
                    fill="#f3efff"
                    fillOpacity="0.62"
                  />
                ) : null}
              </svg>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});
