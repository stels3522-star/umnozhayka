import { forwardRef, type HTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export type CardPadding = "none" | "sm" | "md" | "lg";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Внутренние отступы карточки. */
  padding?: CardPadding;
  /**
   * Визуальная интерактивность: подъём и scale 1.05 при наведении,
   * scale 0.95 при нажатии. Если карточка действительно кликабельна,
   * оберните её содержимое в ссылку или кнопку — так будет доступно
   * с клавиатуры и для скринридеров.
   */
  interactive?: boolean;
}

const paddingStyles: Record<CardPadding, string> = {
  none: "",
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
};

/**
 * Белая карточка с мягкой тенью, скруглением 24px и тёплой рамкой.
 *
 * ```tsx
 * <Card padding="lg">
 *   <h2>Пример</h2>
 * </Card>
 * ```
 */
export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  {
    className,
    padding = "md",
    interactive = false,
    children,
    ...props
  },
  ref,
) {
  return (
    <div
      ref={ref}
      className={cn(
        "rounded-card border border-border/70 bg-surface shadow-card",
        "transition-[transform,box-shadow] duration-base ease-out-soft",
        interactive && [
          "cursor-pointer hover:-translate-y-1 hover:scale-hover hover:shadow-lifted",
          "active:scale-tap",
          "motion-reduce:hover:translate-y-0 motion-reduce:hover:scale-100 motion-reduce:active:scale-100",
        ],
        paddingStyles[padding],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
});

Card.displayName = "Card";
