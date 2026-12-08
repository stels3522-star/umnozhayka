import { cn } from "@/lib/utils";

export type GameButtonVariant = "primary" | "secondary" | "danger";
export type GameButtonSize = "md" | "lg";

/**
 * Общая «3D-кнопка» в стиле Roblox: объёмная цветная плашка,
 * нижняя грань-тень и проседание при нажатии.
 *
 * Классы вынесены отдельно от клиентского компонента, чтобы тем же
 * видом можно было стилизовать ссылки и span в серверных компонентах.
 */
export const gameButtonBaseStyles = cn(
  "relative inline-flex min-h-touch min-w-touch select-none items-center justify-center gap-2",
  "rounded-2xl font-display font-bold leading-none",
  "transition-all duration-150 ease-out",
  "hover:-translate-y-0.5 active:translate-y-1 active:shadow-none",
  "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30",
  "focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  "disabled:pointer-events-none disabled:shadow-none",
  "motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:translate-y-0",
);

const variantStyles: Record<GameButtonVariant, string> = {
  primary: cn(
    "bg-purple-600 text-white shadow-[0_8px_0_#6b21a8,0_10px_20px_rgba(147,51,234,0.3)]",
    "hover:shadow-[0_6px_0_#6b21a8,0_8px_15px_rgba(147,51,234,0.4)]",
    "disabled:bg-purple-200 disabled:text-purple-900",
  ),
  secondary: cn(
    "bg-brand-yellow text-ink shadow-[0_6px_0_#d4a017]",
    "hover:shadow-[0_4px_0_#d4a017]",
    "disabled:bg-secondary-soft disabled:text-ink",
  ),
  danger: cn(
    "bg-brand-red text-white shadow-[0_6px_0_#c0392b]",
    "hover:shadow-[0_4px_0_#c0392b]",
    "disabled:bg-error-soft disabled:text-error-text",
  ),
};

const sizeStyles: Record<GameButtonSize, string> = {
  md: "px-6 py-3 text-lg",
  lg: "px-8 py-4 text-xl",
};

export interface GameButtonVariantOptions {
  variant?: GameButtonVariant;
  size?: GameButtonSize;
  fullWidth?: boolean;
  className?: string;
}

/**
 * Готовые классы 3D-кнопки для ссылок и span:
 *
 * ```tsx
 * <Link href="/register" className={gameButtonVariants({ size: "lg" })}>
 *   Начать бесплатно
 * </Link>
 * ```
 */
export function gameButtonVariants({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
}: GameButtonVariantOptions = {}) {
  return cn(
    gameButtonBaseStyles,
    variantStyles[variant],
    sizeStyles[size],
    fullWidth && "w-full",
    className,
  );
}
