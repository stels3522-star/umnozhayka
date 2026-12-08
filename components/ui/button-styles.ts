import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "success";
export type ButtonSize = "sm" | "md" | "lg";

export const buttonBaseStyles = cn(
  "relative inline-flex min-h-touch min-w-touch select-none items-center justify-center gap-2",
  "rounded-control px-6 font-sans font-black leading-none",
  "transition-[transform,background-color,box-shadow,color] duration-base ease-out-soft",
  "hover:scale-hover active:scale-tap",
  "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30",
  "focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  "disabled:pointer-events-none disabled:shadow-none",
  "motion-reduce:hover:scale-100 motion-reduce:active:scale-100",
);

const variantStyles: Record<ButtonVariant, string> = {
  primary: cn(
    "bg-purple-700 text-white [text-shadow:0_2px_3px_rgba(0,0,0,0.55)] shadow-button",
    "hover:bg-purple-800 active:bg-purple-900",
    "disabled:bg-gray-900 disabled:text-white",
  ),
  secondary: cn(
    "bg-secondary text-ink shadow-button-secondary",
    "hover:bg-secondary-hover active:bg-secondary-active",
    "disabled:bg-yellow-200 disabled:text-gray-900",
  ),
  success: cn(
    "bg-success text-ink shadow-button-success",
    "hover:bg-success-hover active:bg-success-active",
    "disabled:bg-green-200 disabled:text-gray-900",
  ),
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "min-h-touch px-5 text-base",
  md: "min-h-touch px-6 text-lg",
  lg: "min-h-14 px-8 text-xl",
};

export interface ButtonVariantOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

/**
 * Готовые классы кнопки. Пригодятся, когда нужна семантическая ссылка
 * с внешним видом кнопки:
 *
 * ```tsx
 * <a href="/game" className={buttonVariants({ variant: "success" })}>
 *   Играть
 * </a>
 * ```
 */
export function buttonVariants({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
}: ButtonVariantOptions = {}) {
  return cn(
    buttonBaseStyles,
    variantStyles[variant],
    sizeStyles[size],
    fullWidth && "w-full",
    className,
  );
}
