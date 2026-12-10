/**
 * Дизайн-система «Умножай-ка»
 * ------------------------------------------------------------------
 * Единый источник правды для цветов, типографики, отступов, радиусов,
 * теней и анимаций. `tailwind.config.js` импортирует значения отсюда,
 * поэтому TS-токены и Tailwind-классы не расходятся.
 *
 * Принципы:
 *  • тёплая сказочная палитра без кислотных оттенков;
 *  • все углы скруглены (16–24px);
 *  • кликабельные зоны не меньше 48×48px;
 *  • плавные анимации 300–500ms ease-out;
 *  • много воздуха и мягкие тени с большим blur.
 */

/* ------------------------------------------------------------------ */
/*  Цвета                                                              */
/* ------------------------------------------------------------------ */

export const colors = {
  /* Базовые цвета из брифа */
  primary: "#6C5CE7", // мягкий фиолетовый — магия
  secondary: "#FFD93D", // тёплый жёлтый — радость и награды
  success: "#6BCB77", // мягкий зелёный — правильно, победа
  error: "#FF6B6B", // мягкий красный — ошибка без испуга
  background: "#FFF8E7", // кремовый, как пергамент
  surface: "#FFFFFF", // белый для карточек
  text: "#2D3436", // тёмно-серый, не чёрный

  /* Производные оттенки primary */
  primaryHover: "#5B4BD5",
  primaryActive: "#4A3CC0",
  primarySoft: "#EFECFF",

  /* Производные оттенки secondary */
  secondaryHover: "#FFCD0F",
  secondaryActive: "#F2BE00",
  secondarySoft: "#FFF7D6",

  /* Производные оттенки success */
  successHover: "#55B962",
  successActive: "#46A653",
  successSoft: "#E9F8EC",
  successText: "#2F7D3A", // тёмно-зелёный для текста (контраст AA)

  /* Производные оттенки error */
  errorHover: "#F25555",
  errorActive: "#DE4646",
  errorSoft: "#FFEBEB",
  errorText: "#B23B3B", // тёмно-красный для текста (контраст AA)

  /* Нейтральные оттенки */
  surfaceMuted: "#FFFCF3",
  textMuted: "#646C6F", // тёплый серый, контраст ≥ 4.5:1 на фоне
  border: "#F0E4CC",

  /* Цвета текста на цветных поверхностях */
  textOnPrimary: "#FFFFFF",
  textOnAccent: "#2D3436", // тёмный текст на жёлтом и зелёном
} as const;

/**
 * Палитра персонажей. Вынесена в дизайн-систему, чтобы Алёна и дракон
 * не использовали «случайные» цвета в SVG.
 */
export const characterColors = {
  skin: "#FFD9B3",
  skinShadow: "#F0C39A",
  hair: "#6B4226",
  hairLight: "#8A5A38",
  blush: "#FF9AA2",
  dress: "#6C5CE7",
  dressLight: "#8B7CF6",
  dressDark: "#4A3CC0",
  white: "#FFFFFF",
  eye: "#2D3436",
  eyeShine: "#FFFFFF",
  mouth: "#7A3E3E",
  tongue: "#FF8A8A",
  star: "#FFD93D",
  starDark: "#F2BE00",
  boss: "#6BCB77",
  bossLight: "#8ADE95",
  bossDark: "#46A653",
  bossBelly: "#E9F8EC",
  bossWing: "#B8EBC0",
  horn: "#FFD93D",
  tooth: "#FFFFFF",
} as const;

/* ------------------------------------------------------------------ */
/*  Типографика                                                        */
/* ------------------------------------------------------------------ */

/**
 * Игровой дисплейный шрифт. Fredoka One не содержит кириллицу,
 * поэтому для русских заголовков сразу идёт Russo One, а Comfortaa
 * остаётся запасным вариантом из next/font.
 */
const displayFontStack = [
  "var(--font-fredoka)",
  '"Fredoka One"',
  "var(--font-russo)",
  '"Russo One"',
  "var(--font-comfortaa)",
  "Comfortaa",
  "ui-rounded",
  "system-ui",
  "sans-serif",
] as const;

/**
 * Массивы для Tailwind. Первым идёт CSS-переменная из next/font,
 * затем запасные варианты на случай, если шрифт ещё не загрузился.
 */
export const fontFamilies = {
  display: displayFontStack,
  heading: displayFontStack,
  body: [
    "var(--font-nunito)",
    "Nunito",
    "ui-rounded",
    "system-ui",
    "sans-serif",
  ],
} as const;

export const typography = {
  families: {
    heading: "Comfortaa, Nunito, ui-rounded, system-ui, sans-serif",
    body: "Nunito, ui-rounded, system-ui, sans-serif",
  },
  /**
   * Размеры подобраны для детского чтения: основной текст 18px,
   * цифры в примерах — минимум 48px на мобильных.
   */
  sizes: {
    display: "clamp(2.5rem, 6vw, 4rem)", // 40 → 64px
    h1: "clamp(2rem, 5vw, 3rem)", // 32 → 48px
    h2: "clamp(1.625rem, 4vw, 2.25rem)", // 26 → 36px
    h3: "1.5rem", // 24px
    body: "1.125rem", // 18px
    small: "1rem", // 16px
    caption: "0.875rem", // 14px
    math: "clamp(3rem, 8vw, 4.5rem)", // 48 → 72px, не меньше 48px
  },
  weights: {
    regular: 400,
    semibold: 600,
    bold: 700,
    extrabold: 800,
  },
  lineHeights: {
    display: 1.05,
    heading: 1.15,
    body: 1.65,
    math: 1,
  },
  letterSpacing: {
    heading: "-0.01em",
    math: "0.02em",
  },
} as const;

/* ------------------------------------------------------------------ */
/*  Отступы, радиусы, размеры                                          */
/* ------------------------------------------------------------------ */

/** Шкала отступов для JS-стилей и layout-компонентов. */
export const spacing = {
  xs: "0.25rem", // 4px
  sm: "0.5rem", // 8px
  md: "1rem", // 16px
  lg: "1.5rem", // 24px
  xl: "2rem", // 32px
  "2xl": "3rem", // 48px
  "3xl": "4rem", // 64px
  "4xl": "6rem", // 96px
} as const;

/** Скругления: никаких острых углов. */
export const radii = {
  sm: "0.75rem", // 12px — мелкие чипы
  control: "1rem", // 16px — кнопки, поля
  lg: "1.25rem", // 20px
  card: "1.5rem", // 24px — карточки
  pill: "9999px", // пилюли и круглые кнопки
} as const;

/** Минимальная кликабельная зона — 48×48px. */
export const touchTarget = {
  minSize: 48,
  minSizeCss: "48px",
} as const;

export const layout = {
  container: "72rem", // 1152px
  prose: "42rem", // 672px
  pageGutter: {
    mobile: "1rem",
    tablet: "1.5rem",
    desktop: "2rem",
  },
} as const;

/* ------------------------------------------------------------------ */
/*  Тени                                                               */
/* ------------------------------------------------------------------ */

/** Мягкие тени с большим blur — без резких контуров. */
export const shadows = {
  soft: "0 10px 30px rgba(45, 52, 54, 0.07)",
  card: "0 16px 44px rgba(45, 52, 54, 0.09), 0 2px 10px rgba(45, 52, 54, 0.04)",
  lifted:
    "0 24px 64px rgba(45, 52, 54, 0.14), 0 8px 20px rgba(45, 52, 54, 0.06)",
  button: "0 8px 24px rgba(108, 92, 231, 0.28)",
  "button-secondary": "0 8px 24px rgba(255, 217, 61, 0.42)",
  "button-success": "0 8px 24px rgba(107, 203, 119, 0.38)",
  focus: "0 0 0 4px rgba(108, 92, 231, 0.24)",
  innerSoft: "inset 0 2px 6px rgba(45, 52, 54, 0.06)",
} as const;

/* ------------------------------------------------------------------ */
/*  Движение                                                           */
/* ------------------------------------------------------------------ */

export const motion = {
  duration: {
    fast: "200ms",
    base: "300ms",
    slow: "500ms",
  },
  easing: {
    out: "cubic-bezier(0.22, 1, 0.36, 1)",
    inOut: "cubic-bezier(0.65, 0, 0.35, 1)",
  },
  scale: {
    hover: 1.05,
    tap: 0.95,
  },
} as const;

export const keyframes = {
  gradient: {
    "0%, 100%": { backgroundPosition: "0% 50%" },
    "50%": { backgroundPosition: "100% 50%" },
  },
  "gradient-slow": {
    "0%, 100%": { backgroundPosition: "0% 50%" },
    "50%": { backgroundPosition: "100% 50%" },
  },
  blob: {
    "0%": { transform: "translate(0px, 0px) scale(1)" },
    "33%": { transform: "translate(30px, -50px) scale(1.1)" },
    "66%": { transform: "translate(-20px, 20px) scale(0.9)" },
    "100%": { transform: "translate(0px, 0px) scale(1)" },
  },
  twinkle: {
    "0%, 100%": { opacity: "0.3", transform: "scale(0.8)" },
    "50%": { opacity: "1", transform: "scale(1.2)" },
  },
  float: {
    "0%, 100%": { transform: "translateY(0) rotate(0deg)" },
    "50%": { transform: "translateY(-20px) rotate(180deg)" },
  },
  drift: {
    "0%": { transform: "translateX(-100px)" },
    "100%": { transform: "translateX(calc(100vw + 100px))" },
  },
  "pop-in": {
    "0%": { opacity: "0", transform: "scale(0.92)" },
    "100%": { opacity: "1", transform: "scale(1)" },
  },
  wiggle: {
    "0%, 100%": { transform: "rotate(0deg)" },
    "25%": { transform: "rotate(-2deg)" },
    "75%": { transform: "rotate(2deg)" },
  },
  "pulse-soft": {
    "0%, 100%": { opacity: "1", transform: "scale(1)" },
    "50%": { opacity: "0.85", transform: "scale(1.03)" },
  },
  "pulse-slow": {
    "0%, 100%": { opacity: "1" },
    "50%": { opacity: "0.7" },
  },
  shake: {
    "0%, 100%": { transform: "translateX(0)" },
    "10%, 30%, 50%, 70%, 90%": { transform: "translateX(-8px)" },
    "20%, 40%, 60%, 80%": { transform: "translateX(8px)" },
  },
  hit: {
    "0%": { transform: "scale(1)", filter: "brightness(1)" },
    "20%": {
      transform: "scale(0.9)",
      filter: "brightness(2) hue-rotate(-30deg)",
    },
    "40%": { transform: "scale(1.05)", filter: "brightness(1.5)" },
    "60%": { transform: "scale(0.95)", filter: "brightness(1.2)" },
    "100%": { transform: "scale(1)", filter: "brightness(1)" },
  },
  attack: {
    "0%": { transform: "scale(1) translateX(0)" },
    "50%": { transform: "scale(1.2) translateX(20px)" },
    "100%": { transform: "scale(1) translateX(0)" },
  },
  flash: {
    "0%": { opacity: "0.55" },
    "100%": { opacity: "0" },
  },
} as const;

export const animations = {
  gradient: "gradient 15s ease infinite",
  "gradient-slow": "gradient-slow 20s ease infinite",
  blob: "blob 10s infinite",
  twinkle: "twinkle 3s ease-in-out infinite",
  float: "float 8s ease-in-out infinite",
  drift: "drift 30s linear infinite",
  "pop-in": "pop-in 400ms cubic-bezier(0.22, 1, 0.36, 1) both",
  wiggle: "wiggle 500ms ease-in-out",
  "pulse-soft": "pulse-soft 3s ease-in-out infinite",
  "pulse-slow": "pulse-slow 2.5s ease-in-out infinite",
  shake: "shake 0.6s ease-in-out",
  hit: "hit 0.5s ease-in-out",
  attack: "attack 0.4s ease-in-out",
  flash: "flash 300ms ease-out forwards",
} as const;

/* ------------------------------------------------------------------ */
/*  Градиенты                                                          */
/* ------------------------------------------------------------------ */

export const gradients = {
  page:
    "radial-gradient(circle at 12% 8%, rgba(255, 217, 61, 0.28), transparent 28rem), radial-gradient(circle at 88% 12%, rgba(108, 92, 231, 0.10), transparent 24rem), radial-gradient(circle at 50% 100%, rgba(107, 203, 119, 0.10), transparent 30rem)",
  sunshine: "linear-gradient(135deg, #FFE66D 0%, #FFD93D 100%)",
  magic: "linear-gradient(135deg, #8B7CF6 0%, #6C5CE7 100%)",
  meadow: "linear-gradient(135deg, #8ADE95 0%, #6BCB77 100%)",
} as const;

/* ------------------------------------------------------------------ */
/*  Экспорт всего набора                                               */
/* ------------------------------------------------------------------ */

export const designSystem = {
  colors,
  characterColors,
  typography,
  fontFamilies,
  spacing,
  radii,
  touchTarget,
  layout,
  shadows,
  motion,
  keyframes,
  animations,
  gradients,
} as const;

export type DesignSystem = typeof designSystem;
export type ColorToken = keyof typeof colors;
export type ColorValue = (typeof colors)[ColorToken];
export type RadiusToken = keyof typeof radii;
export type ShadowToken = keyof typeof shadows;

export default designSystem;
