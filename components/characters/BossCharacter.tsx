"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";

import { cn } from "@/lib/utils";

export type BossMood = "idle" | "hit" | "defeated";

interface BossCharacterProps {
  mood?: BossMood;
  className?: string;
  /** Размер самого изображения — обёртка задаёт только внешний блок. */
  imageClassName?: string;
}

/**
 * Дракон Нехочуха — дружелюбный «босс» острова.
 * Использует реальное изображение дракона, а настроение
 * передаётся анимацией: покачивание, вздрагивание и поражение.
 */
export function BossCharacter({
  mood = "idle",
  className,
  imageClassName,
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
      className={cn("mx-auto", className)}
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
      <Image
        src="/dragon.png"
        alt="Дракон Нехочуха — противник в битве"
        width={384}
        height={384}
        sizes="(max-width: 640px) 128px, 192px"
        className={cn(
          "w-32 h-32 max-w-none object-contain drop-shadow-lg mx-auto",
          imageClassName,
        )}
      />
    </motion.div>
  );
}
