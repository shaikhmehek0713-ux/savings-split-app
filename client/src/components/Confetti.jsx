import { useMemo } from "react";

const COLORS = ["#FFD84D", "#E5BD72", "#D6A17B", "#A9C28D", "#F9E89A", "#F29C7E"];

/* Confetti burst. Pass a number that goes up by 1 each time you want a new burst (0 = none). */
export default function Confetti({ burst }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: 56 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.4,
        duration: 1.8 + Math.random() * 1.4,
        color: COLORS[i % COLORS.length],
        size: 7 + Math.random() * 8,
        rotate: Math.random() * 360,
        drift: (Math.random() - 0.5) * 200,
      })),
    [burst]
  );

  if (!burst) return null;

  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((p) => (
        <i
          key={`${burst}-${p.id}`}
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 0.45,
            background: p.color,
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            "--drift": `${p.drift}px`,
            "--rot": `${p.rotate}deg`,
          }}
        />
      ))}
    </div>
  );
}
