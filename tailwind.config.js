const {
  colors,
  typography,
  fontFamilies,
  radii,
  shadows,
  motion,
  gradients,
  keyframes,
  animations,
} = require("./styles/design-system");

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  future: {
    // hover-эффекты только там, где есть настоящий курсор:
    // на планшетах карточки не «залипают» после касания.
    hoverOnlyWhenSupported: true,
  },
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: colors.primary,
          hover: colors.primaryHover,
          active: colors.primaryActive,
          soft: colors.primarySoft,
        },
        secondary: {
          DEFAULT: colors.secondary,
          hover: colors.secondaryHover,
          active: colors.secondaryActive,
          soft: colors.secondarySoft,
        },
        success: {
          DEFAULT: colors.success,
          hover: colors.successHover,
          active: colors.successActive,
          soft: colors.successSoft,
          text: colors.successText,
        },
        error: {
          DEFAULT: colors.error,
          hover: colors.errorHover,
          active: colors.errorActive,
          soft: colors.errorSoft,
          text: colors.errorText,
        },
        background: colors.background,
        surface: {
          DEFAULT: colors.surface,
          muted: colors.surfaceMuted,
        },
        ink: {
          DEFAULT: colors.text,
          muted: colors.textMuted,
        },
        border: colors.border,
        brand: {
          yellow: "#FFD93D",
          purple: "#6C5CE7",
          pink: "#FD79A8",
          green: "#00B894",
          red: "#FF6B6B",
          cream: "#FFF8E7",
        },
      },
      fontFamily: {
        sans: fontFamilies.body,
        body: fontFamilies.body,
        display: fontFamilies.display,
        heading: fontFamilies.heading,
      },
      fontSize: {
        display: [
          typography.sizes.display,
          {
            lineHeight: "1.05",
            letterSpacing: "-0.02em",
            fontWeight: "700",
          },
        ],
        h1: [
          typography.sizes.h1,
          {
            lineHeight: "1.1",
            letterSpacing: "-0.01em",
            fontWeight: "700",
          },
        ],
        h2: [
          typography.sizes.h2,
          { lineHeight: "1.15", fontWeight: "700" },
        ],
        h3: [
          typography.sizes.h3,
          { lineHeight: "1.25", fontWeight: "700" },
        ],
        body: [typography.sizes.body, { lineHeight: "1.65" }],
        small: [typography.sizes.small, { lineHeight: "1.6" }],
        caption: [typography.sizes.caption, { lineHeight: "1.5" }],
        math: [
          typography.sizes.math,
          {
            lineHeight: "1",
            letterSpacing: "0.02em",
            fontWeight: "800",
          },
        ],
      },
      borderRadius: {
        control: radii.control,
        card: radii.card,
        pill: radii.pill,
      },
      boxShadow: shadows,
      transitionDuration: motion.duration,
      transitionTimingFunction: {
        "out-soft": motion.easing.out,
        "in-out-soft": motion.easing.inOut,
      },
      scale: {
        hover: String(motion.scale.hover),
        tap: String(motion.scale.tap),
      },
      backgroundImage: {
        sunshine: gradients.sunshine,
        magic: gradients.magic,
        meadow: gradients.meadow,
        "page-glow": gradients.page,
      },
      minHeight: {
        touch: "48px",
      },
      minWidth: {
        touch: "48px",
      },
      keyframes,
      animation: animations,
    },
  },
  plugins: [],
};
