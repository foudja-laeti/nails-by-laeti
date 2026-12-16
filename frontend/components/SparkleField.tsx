import type { CSSProperties } from "react";

const STAR_PATH = "M12 0C12 7 17 12 24 12C17 12 12 17 12 24C12 17 7 12 0 12C7 12 12 7 12 0Z";

function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

const random = seeded(42);

const STARS = Array.from({ length: 24 }, () => ({
  left: `${(random() * 100).toFixed(2)}%`,
  top: `${(random() * 100).toFixed(2)}%`,
  size: 8 + Math.round(random() * 16),
  delay: (random() * 5).toFixed(2),
  duration: (2.5 + random() * 3.5).toFixed(2),
  gold: random() > 0.6,
}));

export default function SparkleField() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {STARS.map((star, index) => (
        <svg
          key={index}
          viewBox="0 0 24 24"
          width={star.size}
          height={star.size}
          className={`sparkle absolute ${star.gold ? "text-gold-400" : "text-blush-400"}`}
          style={
            {
              left: star.left,
              top: star.top,
              "--twinkle-delay": `${star.delay}s`,
              "--twinkle-duration": `${star.duration}s`,
            } as CSSProperties
          }
        >
          <path d={STAR_PATH} fill="currentColor" />
        </svg>
      ))}
    </div>
  );
}