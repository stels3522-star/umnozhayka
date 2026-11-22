import { cn } from "@/lib/utils";

interface StarRatingProps {
  value: number;
  max?: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  className?: string;
}

const SIZE_STYLES = {
  sm: "text-base",
  md: "text-xl",
  lg: "text-3xl",
} as const;

/** Декоративные звёзды; смысл дублируется в aria-label. */
export function StarRating({
  value,
  max = 3,
  size = "md",
  showLabel = false,
  className,
}: StarRatingProps) {
  const safeValue = Math.max(0, Math.min(max, value));

  return (
    <span
      role="img"
      aria-label={`${safeValue} из ${max} звёзд`}
      className={cn("inline-flex items-center gap-0.5", className)}
    >
      {Array.from({ length: max }, (_, index) => (
        <span
          key={index}
          aria-hidden="true"
          className={cn(
            "leading-none",
            SIZE_STYLES[size],
            index < safeValue
              ? "text-secondary-active"
              : "text-border",
          )}
        >
          ★
        </span>
      ))}
      {showLabel ? (
        <span className="ml-1 text-sm font-bold text-ink-muted">
          {safeValue}/{max}
        </span>
      ) : null}
    </span>
  );
}
