"use client";

import { motion, useReducedMotion } from "framer-motion";

import { cn } from "@/lib/utils";
import { characterColors as c } from "@/styles/design-system";
import type { Emotion } from "@/types";

const SIZE_STYLES = {
  sm: "w-40 sm:w-44",
  md: "w-56 sm:w-64",
  lg: "w-72 sm:w-80",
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
}

/**
 * Алёна — проводник по островам умножения.
 * Эмоции меняют глаза, брови и рот; персонаж мягко покачивается,
 * а при reduced-motion остаётся неподвижным.
 */
export function AlyonaCharacter({
  emotion = "happy",
  size = "md",
  className,
}: AlyonaCharacterProps) {
  const reduceMotion = useReducedMotion();
  const isCelebrating =
    emotion === "excited" || emotion === "celebrating";
  const isThinking = emotion === "thinking";
  const isSad = emotion === "sad";
  const isEncouraging = emotion === "encouraging";
  const isClosedEyes = emotion === "celebrating";

  return (
    <motion.div
      role="img"
      aria-label={EMOTION_LABELS[emotion]}
      className={cn(
        "relative mx-auto select-none",
        SIZE_STYLES[size],
        className,
      )}
      animate={reduceMotion ? undefined : { y: [0, -8, 0] }}
      transition={
        reduceMotion
          ? undefined
          : { duration: 4.5, repeat: Infinity, ease: "easeInOut" }
      }
    >
      <svg
        viewBox="0 0 320 380"
        className="h-auto w-full drop-shadow-[0_18px_28px_rgba(45,52,54,0.12)]"
        aria-hidden="true"
      >
        {/* Тень */}
        <ellipse
          cx="160"
          cy="352"
          rx="86"
          ry="14"
          fill="#E6D5B8"
          opacity="0.65"
        />

        {/* Задняя часть волос и хвостики */}
        <circle cx="88" cy="154" r="31" fill={c.hair} />
        <circle cx="232" cy="154" r="31" fill={c.hair} />
        <rect
          x="77"
          y="174"
          width="22"
          height="10"
          rx="5"
          fill={c.star}
        />
        <rect
          x="221"
          y="174"
          width="22"
          height="10"
          rx="5"
          fill={c.star}
        />
        <path
          d="M92 150C88 80 118 54 160 54s72 26 68 96l-4 70c-10 18-26 26-64 26s-54-8-64-26Z"
          fill={c.hair}
        />

        {/* Платье */}
        <path
          d="M108 252q52-20 104 0l16 86q-68 22-136 0Z"
          fill={c.dress}
        />
        <path
          d="M138 264q22-6 44 0l10 70q-32 10-64 0Z"
          fill={c.dressLight}
          opacity="0.6"
        />
        <path
          d="M142 246q18 16 36 0-18-8-36 0Z"
          fill={c.white}
        />
        <circle cx="112" cy="266" r="18" fill={c.dressLight} />
        <circle cx="208" cy="266" r="18" fill={c.dressLight} />

        {/* Руки */}
        <path
          d="M116 280q-18 22-6 40"
          stroke={c.skin}
          strokeWidth="16"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M206 280q22-20 28-48"
          stroke={c.skin}
          strokeWidth="16"
          strokeLinecap="round"
          fill="none"
        />

        {/* Волшебная палочка */}
        <line
          x1="236"
          y1="230"
          x2="262"
          y2="170"
          stroke={c.starDark}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M266 142l6 12 14 2-10 10 3 14-13-7-13 7 3-14-10-10 14-2Z"
          fill={c.star}
          stroke={c.starDark}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="236" cy="228" r="9" fill={c.skin} />

        {/* Шея и голова */}
        <rect x="148" y="208" width="24" height="32" rx="12" fill={c.skinShadow} />
        <circle cx="100" cy="156" r="12" fill={c.skin} />
        <circle cx="220" cy="156" r="12" fill={c.skin} />
        <ellipse cx="160" cy="150" rx="62" ry="66" fill={c.skin} />

        {/* Чёлка и боковые пряди */}
        <path
          d="M98 132C98 76 124 56 160 56s62 20 62 76c-12-20-30-32-62-24-32-8-50 4-62 24Z"
          fill={c.hair}
        />
        <path
          d="M100 132q-4 48 8 76"
          stroke={c.hair}
          strokeWidth="18"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M220 132q4 48-8 76"
          stroke={c.hair}
          strokeWidth="18"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M204 88l5 9 10 2-7 7 2 10-10-5-9 5 2-10-7-7 10-2Z"
          fill={c.star}
        />

        {/* Лицо */}
        <motion.g
          key={emotion}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
        >
          <ellipse cx="124" cy="172" rx="12" ry="7" fill={c.blush} opacity="0.65" />
          <ellipse cx="196" cy="172" rx="12" ry="7" fill={c.blush} opacity="0.65" />

          {isClosedEyes ? (
            <>
              <path
                d="M124 151q10-10 20 0"
                stroke={c.eye}
                strokeWidth="5"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M176 151q10-10 20 0"
                stroke={c.eye}
                strokeWidth="5"
                strokeLinecap="round"
                fill="none"
              />
            </>
          ) : (
            <>
              <ellipse
                cx="134"
                cy={isSad ? 154 : 150}
                rx={isCelebrating ? 11 : 9}
                ry={isCelebrating ? 14 : 12}
                fill={c.eye}
              />
              <ellipse
                cx="186"
                cy={isSad ? 154 : 150}
                rx={isCelebrating ? 11 : 9}
                ry={isCelebrating ? 14 : 12}
                fill={c.eye}
              />
              <circle cx="137" cy={isSad ? 150 : 146} r="3" fill={c.eyeShine} />
              <circle cx="189" cy={isSad ? 150 : 146} r="3" fill={c.eyeShine} />
            </>
          )}

          {/* Брови */}
          {isThinking ? (
            <>
              <path
                d="M124 128q10-7 20-1"
                stroke={c.hair}
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M176 127q10-4 20 2"
                stroke={c.hair}
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
              />
            </>
          ) : isSad ? (
            <>
              <path
                d="M124 132q10-6 20-2"
                stroke={c.hair}
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M176 130q10-4 20 2"
                stroke={c.hair}
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
              />
            </>
          ) : isEncouraging ? (
            <>
              <path
                d="M124 127q10-8 20-2"
                stroke={c.hair}
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M176 125q10-6 20 2"
                stroke={c.hair}
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
              />
            </>
          ) : (
            <>
              <path
                d="M124 127q10-5 20 0"
                stroke={c.hair}
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M176 127q10-5 20 0"
                stroke={c.hair}
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
              />
            </>
          )}

          <circle cx="160" cy="166" r="3" fill={c.skinShadow} />

          {isSad ? (
            <path
              d="M146 190q14-12 28 0"
              stroke={c.mouth}
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
          ) : isThinking ? (
            <circle cx="164" cy="184" r="4" fill={c.mouth} />
          ) : isEncouraging ? (
            <path
              d="M145 180q15 18 30 0-15 7-30 0Z"
              fill={c.mouth}
            />
          ) : isCelebrating ? (
            <>
              <path
                d="M144 179q16 25 32 0-16 8-32 0Z"
                fill={c.mouth}
              />
              <path
                d="M154 192q6 7 12 0-6-4-12 0Z"
                fill={c.tongue}
              />
            </>
          ) : (
            <path
              d="M146 181q14 13 28 0"
              stroke={c.mouth}
              strokeWidth="4"
              strokeLinecap="round"
              fill="none"
            />
          )}
        </motion.g>

        {/* Искры радости */}
        {isCelebrating ? (
          <motion.g
            animate={
              reduceMotion
                ? undefined
                : { opacity: [0.35, 1, 0.35] }
            }
            transition={
              reduceMotion
                ? undefined
                : { duration: 1.8, repeat: Infinity, ease: "easeInOut" }
            }
          >
            <path
              d="M64 96l4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1Z"
              fill={c.star}
            />
            <path
              d="M250 108l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z"
              fill={c.star}
            />
            <circle cx="72" cy="212" r="5" fill={c.dressLight} />
            <circle cx="248" cy="222" r="4" fill={c.star} />
          </motion.g>
        ) : null}

        {/* Сердечко поддержки */}
        {isEncouraging ? (
          <motion.path
            d="M64 116c-6-8-18-4-18 6 0 8 10 14 18 20 8-6 18-12 18-20 0-10-12-14-18-6Z"
            fill={c.blush}
            animate={
              reduceMotion
                ? undefined
                : { opacity: [0.45, 1, 0.45], y: [0, -4, 0] }
            }
            transition={
              reduceMotion
                ? undefined
                : { duration: 2.2, repeat: Infinity, ease: "easeInOut" }
            }
          />
        ) : null}
      </svg>
    </motion.div>
  );
}
