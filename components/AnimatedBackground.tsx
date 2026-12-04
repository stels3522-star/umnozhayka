"use client";

/**
 * Живой «неоновый» фон игры: насыщенный градиент, светящиеся круги
 * и мерцающие звёзды.
 *
 * Позиции заданы заранее, а не через Math.random(): компонент
 * рендерится и на сервере, поэтому случайные значения привели бы
 * к расхождению гидратации. Слой декоративный и не перехватывает
 * клики — pointer-events-none.
 */

interface Star {
  left: number;
  top: number;
  size: number;
  delay: string;
  duration: string;
}

const STARS: readonly Star[] = [
  { left: 4, top: 8, size: 18, delay: "-0.4s", duration: "3.1s" },
  { left: 12, top: 26, size: 14, delay: "-2.7s", duration: "4.2s" },
  { left: 21, top: 63, size: 22, delay: "-1.2s", duration: "2.6s" },
  { left: 30, top: 15, size: 16, delay: "-3.8s", duration: "4.6s" },
  { left: 39, top: 44, size: 20, delay: "-0.9s", duration: "3.4s" },
  { left: 48, top: 78, size: 12, delay: "-2.1s", duration: "4.8s" },
  { left: 57, top: 32, size: 24, delay: "-4.4s", duration: "2.9s" },
  { left: 66, top: 55, size: 15, delay: "-1.7s", duration: "3.9s" },
  { left: 75, top: 10, size: 19, delay: "-3.1s", duration: "4.1s" },
  { left: 84, top: 70, size: 13, delay: "-0.6s", duration: "3.6s" },
  { left: 93, top: 24, size: 21, delay: "-2.4s", duration: "2.8s" },
  { left: 8, top: 88, size: 17, delay: "-4.9s", duration: "4.4s" },
  { left: 19, top: 52, size: 23, delay: "-1.1s", duration: "3.2s" },
  { left: 33, top: 34, size: 14, delay: "-3.5s", duration: "4.7s" },
  { left: 44, top: 72, size: 18, delay: "-2.9s", duration: "2.7s" },
  { left: 59, top: 18, size: 20, delay: "-0.2s", duration: "3.8s" },
  { left: 68, top: 47, size: 16, delay: "-4.1s", duration: "4.3s" },
  { left: 79, top: 82, size: 22, delay: "-1.9s", duration: "3.3s" },
  { left: 88, top: 60, size: 12, delay: "-3.3s", duration: "4.9s" },
  { left: 96, top: 90, size: 24, delay: "-2.3s", duration: "2.5s" },
];

export default function AnimatedBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      {/* Яркий градиент */}
      <div className="absolute inset-0 animate-gradient-slow bg-gradient-to-br from-purple-600 via-pink-500 to-yellow-400 bg-[length:200%_200%] motion-reduce:animate-none motion-reduce:bg-[length:100%_100%]" />

      {/* Лёгкая светлая вуаль — чтобы тёмный текст оставался читаемым. */}
      <div className="absolute inset-0 bg-white/20" />

      {/* Светящиеся круги */}
      <div className="absolute left-10 top-10 h-64 w-64 animate-blob rounded-full bg-purple-400 opacity-30 mix-blend-multiply blur-3xl motion-reduce:animate-none" />
      <div className="animation-delay-2000 absolute right-10 top-10 h-64 w-64 animate-blob rounded-full bg-yellow-400 opacity-30 mix-blend-multiply blur-3xl motion-reduce:animate-none" />
      <div className="animation-delay-4000 absolute bottom-10 left-1/2 h-64 w-64 animate-blob rounded-full bg-pink-400 opacity-30 mix-blend-multiply blur-3xl motion-reduce:animate-none" />

      {/* Звёзды */}
      {STARS.map((star, index) => (
        <div
          key={`star-${index}`}
          className="pointer-events-none absolute select-none animate-twinkle text-yellow-300 motion-reduce:animate-none"
          style={{
            left: `${star.left}%`,
            top: `${star.top}%`,
            fontSize: `${star.size}px`,
            animationDelay: star.delay,
            animationDuration: star.duration,
          }}
        >
          ✦
        </div>
      ))}
    </div>
  );
}
