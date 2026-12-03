"use client";

/**
 * Живой фон игры: плавный градиент, звёзды и облака.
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

interface Cloud {
  left: number;
  top: number;
  size: number;
  delay: string;
  duration: string;
}

const STARS: readonly Star[] = [
  { left: 6, top: 12, size: 16, delay: "-1.5s", duration: "15s" },
  { left: 18, top: 32, size: 22, delay: "-4.2s", duration: "12s" },
  { left: 27, top: 70, size: 14, delay: "-2.4s", duration: "17s" },
  { left: 38, top: 20, size: 20, delay: "-0.6s", duration: "11s" },
  { left: 45, top: 55, size: 12, delay: "-5s", duration: "14s" },
  { left: 54, top: 8, size: 24, delay: "-1.8s", duration: "18s" },
  { left: 62, top: 42, size: 16, delay: "-6.4s", duration: "13s" },
  { left: 71, top: 76, size: 20, delay: "-0.3s", duration: "16s" },
  { left: 78, top: 24, size: 14, delay: "-3.7s", duration: "12s" },
  { left: 85, top: 62, size: 22, delay: "-1.1s", duration: "19s" },
  { left: 92, top: 15, size: 12, delay: "-5.6s", duration: "15s" },
  { left: 12, top: 85, size: 18, delay: "-7.4s", duration: "14s" },
  { left: 33, top: 45, size: 10, delay: "-2.1s", duration: "13s" },
  { left: 66, top: 88, size: 15, delay: "-0.9s", duration: "17s" },
  { left: 96, top: 48, size: 19, delay: "-4.3s", duration: "12s" },
];

const CLOUDS: readonly Cloud[] = [
  { left: 10, top: 12, size: 58, delay: "-3s", duration: "34s" },
  { left: 28, top: 38, size: 42, delay: "-12s", duration: "28s" },
  { left: 55, top: 20, size: 68, delay: "-20s", duration: "38s" },
  { left: 74, top: 44, size: 36, delay: "-7s", duration: "30s" },
  { left: 88, top: 8, size: 50, delay: "-16s", duration: "36s" },
];

export default function AnimatedBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute inset-0 animate-gradient bg-gradient-to-br from-purple-200 via-pink-100 to-yellow-100 bg-[length:200%_200%] motion-reduce:animate-none motion-reduce:bg-[length:100%_100%]" />

      {STARS.map((star, index) => (
        <div
          key={`star-${index}`}
          className="pointer-events-none absolute select-none animate-float text-yellow-400 opacity-60 motion-reduce:animate-none"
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

      {CLOUDS.map((cloud, index) => (
        <div
          key={`cloud-${index}`}
          className="pointer-events-none absolute select-none animate-drift whitespace-nowrap text-white opacity-40 motion-reduce:animate-none"
          style={{
            left: `${cloud.left}%`,
            top: `${cloud.top}%`,
            fontSize: `${cloud.size}px`,
            animationDelay: cloud.delay,
            animationDuration: cloud.duration,
          }}
        >
          ☁
        </div>
      ))}
    </div>
  );
}
