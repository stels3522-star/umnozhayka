"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";

import { cn } from "@/lib/utils";
import type { Emotion } from "@/types";

const SIZE_STYLES = {
  sm: "w-16 h-16",
  md: "w-24 h-24",
  lg: "w-32 h-32",
} as const;

const EMOTION_LABELS: Record<Emotion, string> = {
  happy: "Алёна улыбается",
  thinking: "Алёна задумалась",
  excited: "Алёна радуется",
  sad: "Алёна немного расстроена",
  encouraging: "Алёна подбадривает",
  celebrating: "Алёна празднует победу",
};

interface AlyonaCharacterProps {
  emotion?: Emotion;
  size?: keyof typeof SIZE_STYLES;
  className?: string;
  /** Размер самого изображения, если нужен нестандартный. */
  imageClassName?: string;
  /** Для изображения первого экрана: отключает ленивую загрузку. */
  priority?: boolean;
}

/**
 * Алёна — проводник по островам умножения.
 * Использует реальное изображение наставницы; эмоция остаётся
 * в доступном описании, а персонаж мягко покачивается.
 */
export function AlyonaCharacter({
  emotion = "happy",
  size = "md",
  className,
  imageClassName,
  priority = false,
}: AlyonaCharacterProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      role="img"
      aria-label={EMOTION_LABELS[emotion]}
      className={cn("relative mx-auto select-none", className)}
      animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
      transition={
        reduceMotion
          ? undefined
          : { duration: 4.5, repeat: Infinity, ease: "easeInOut" }
      }
    >
      <Image
        src="/alyona.png"
        alt="Алёна — наставница в фиолетовом платье с волшебной палочкой"
        width={384}
        height={384}
        priority={priority}
        sizes="(max-width: 640px) 96px, 192px"
        className={cn(
          "w-16 h-16 max-w-none object-contain drop-shadow-lg",
          SIZE_STYLES[size],
          imageClassName,
        )}
      />
    </motion.div>
  );
}
