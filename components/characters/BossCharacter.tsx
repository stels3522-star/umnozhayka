"use client";

import { motion, useReducedMotion } from "framer-motion";

import { cn } from "@/lib/utils";
import { characterColors as c } from "@/styles/design-system";

export type BossMood = "idle" | "hit" | "defeated";

interface BossCharacterProps {
  mood?: BossMood;
  className?: string;
}

/**
 * Дракон Нехочуха — дружелюбный «босс» острова.
 * Не пугает: он мягкий, зелёный и немного сонный.
 */
export function BossCharacter({
  mood = "idle",
  className,
}: BossCharacterProps) {
  const reduceMotion = useReducedMotion();

  const animation = reduceMotion
    ? undefined
    : mood === "hit"
      ? { x: [0, -9, 9, -5, 5, 0], rotate: [0, -2, 2, 0] }
      : mood === "defeated"
        ? { rotate: -7, y: 10, opacity: 0.8 }
        : { y: [0, -7, 0] };

  return (
    <motion.div
      role="img"
      aria-label={
        mood === "defeated"
          ? "Дракон Нехочуха побеждён"
          : mood === "hit"
            ? "Дракон Нехочуха получил урон"
            : "Дракон Нехочуха ждёт ответа"
      }
      className={cn("mx-auto w-48 sm:w-60", className)}
      animate={animation}
      transition={
        reduceMotion
          ? undefined
          : mood === "hit"
            ? { duration: 0.45 }
            : mood === "defeated"
              ? { duration: 0.4 }
              : { duration: 4, repeat: Infinity, ease: "easeInOut" }
      }
    >
      <svg
        viewBox="0 0 280 230"
        className="h-auto w-full drop-shadow-[0_16px_24px_rgba(45,52,54,0.12)]"
        aria-hidden="true"
      >
        <ellipse cx="140" cy="210" rx="92" ry="14" fill="#E6D5B8" opacity="0.65" />

        {/* Крылья */}
        <path
          d="M60 130q-40-30-42-4 10-4 16 8-14 0-8 14 16-6 28 6Z"
          fill={c.bossWing}
        />
        <path
          d="M220 130q40-30 42-4-10-4-16 8 14 0 8 14-16-6-28 6Z"
          fill={c.bossWing}
        />

        {/* Тело */}
        <ellipse cx="140" cy="160" rx="76" ry="52" fill={c.boss} />
        <ellipse cx="140" cy="172" rx="50" ry="34" fill={c.bossBelly} />

        {/* Лапки */}
        <ellipse cx="102" cy="204" rx="24" ry="10" fill={c.bossDark} />
        <ellipse cx="178" cy="204" rx="24" ry="10" fill={c.bossDark} />

        {/* Голова */}
        <ellipse cx="140" cy="92" rx="72" ry="56" fill={c.bossLight} />
        <ellipse cx="140" cy="108" rx="50" ry="34" fill={c.boss} />

        {/* Рожки */}
        <path d="M92 54l-4-30 24 18Z" fill={c.horn} />
        <path d="M188 54l4-30-24 18Z" fill={c.horn} />

        {/* Гребень */}
        <path d="M128 38l12-20 12 20Z" fill={c.star} />
        <path d="M110 48l10-16 10 16Z" fill={c.star} />
        <path d="M150 48l10-16 10 16Z" fill={c.star} />

        {/* Глаза */}
        {mood === "defeated" ? (
          <>
            <path
              d="M102 90q12-10 24 0"
              stroke={c.eye}
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M154 90q12-10 24 0"
              stroke={c.eye}
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
            />
          </>
        ) : (
          <>
            <ellipse cx="114" cy="88" rx="15" ry="17" fill={c.eyeShine} />
            <ellipse cx="166" cy="88" rx="15" ry="17" fill={c.eyeShine} />
            <circle cx="117" cy="91" r="7" fill={c.eye} />
            <circle cx="163" cy="91" r="7" fill={c.eye} />
            <circle cx="119" cy="88" r="2.5" fill={c.eyeShine} />
            <circle cx="165" cy="88" r="2.5" fill={c.eyeShine} />
          </>
        )}

        {/* Ноздри и рот */}
        <circle cx="128" cy="112" r="4" fill={c.bossDark} />
        <circle cx="152" cy="112" r="4" fill={c.bossDark} />

        {mood === "hit" ? (
          <ellipse cx="140" cy="132" rx="13" ry="10" fill={c.mouth} />
        ) : mood === "defeated" ? (
          <path
            d="M126 136q14-10 28 0"
            stroke={c.mouth}
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
        ) : (
          <>
            <path
              d="M120 130q20 16 40 0"
              stroke={c.mouth}
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
            <path d="M134 132l6 8 6-8Z" fill={c.tooth} />
          </>
        )}

        {/* Ручки */}
        <path
          d="M70 154q-18 8-16 24"
          stroke={c.boss}
          strokeWidth="14"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M210 154q18 8 16 24"
          stroke={c.boss}
          strokeWidth="14"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
    </motion.div>
  );
}
