import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "success";
export type ButtonSize = "sm" | "md" | "lg";

export const buttonBaseStyles = cn(
  "relative inline-flex min-h-touch min-w-touch select-none items-center justify-center gap-2",
  "rounded-control px-6 font-sans font-extrabold leading-none",
  "transition-[transform,background-color,box-shadow,color] duration-base ease-out-soft",
  "hover:scale-hover active:scale-tap",
  "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30",
  "focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  "disabled:pointer-events-none",
  "motion-reduce:hover:scale-100 motion-reduce:active:scale-100",
);

const variantStyles: Record<ButtonVariant, string> = {
  primary: cn(
    "bg-primary text-white shadow-button",
    "hover:bg-primary-hover active:bg-primary-active",
  ),
  secondary: cn(
    "bg-secondary text-ink shadow-button-secondary",
    "hover:bg-secondary-hover active:bg-secondary-active",
  ),
  success: cn(
    "bg-success text-ink shadow-button-success",
    "hover:bg-success-hover active:bg-success-active",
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
