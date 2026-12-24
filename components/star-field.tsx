"use client";

import { useMemo } from "react";

interface StarFieldProps {
  count?: number;
  seed?: number;
  maxSize?: number;
  className?: string;
}

interface Star {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
}

// Small deterministic PRNG so server and client render identical stars and
// typing in a CMS form never regenerates the background.
function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function StarField({
  count = 30,
  seed = 1,
  maxSize = 3,
  className = "",
}: StarFieldProps) {
  const stars = useMemo<Star[]>(() => {
    const random = mulberry32(seed);
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      x: random() * 100,
      y: random() * 100,
      size: random() * (maxSize - 1) + 1,
      duration: random() * 3 + 2,
      delay: -(random() * 5),
    }));
  }, [count, seed, maxSize]);

  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {stars.map((star) => (
        <span
          key={star.id}
          className="star-twinkle absolute rounded-full bg-white"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            animationDuration: `${star.duration}s`,
            animationDelay: `${star.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
