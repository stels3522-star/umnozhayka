import { forwardRef, type InputHTMLAttributes } from "react";

import { cn } from "@/lib/utils";

export interface InputProps
  extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  containerClassName?: string;
}

/**
 * Крупное поле ввода в стиле дизайн-системы: 48px высоты,
 * мягкая рамка, заметный focus-ring и понятная ошибка.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  function Input(
    {
      id,
      label,
      hint,
      error,
      className,
      containerClassName,
      ...props
    },
    ref,
  ) {
    const hintId = id && hint ? `${id}-hint` : undefined;
    const errorId = id && error ? `${id}-error` : undefined;
    const describedBy =
      [hintId, errorId].filter(Boolean).join(" ") || undefined;

    return (
      <div className={cn("w-full", containerClassName)}>
        {label ? (
          <label
            htmlFor={id}
            className="mb-2 block text-small font-extrabold text-ink"
          >
            {label}
          </label>
        ) : null}

        <input
          ref={ref}
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "min-h-12 w-full rounded-control border-2 border-border bg-surface px-4 text-lg text-ink",
            "shadow-soft outline-none placeholder:text-ink-muted/70",
            "transition-[border-color,box-shadow,background-color] duration-base ease-out-soft",
            "focus:border-primary focus:ring-4 focus:ring-primary/20",
            "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-60",
            error &&
              "border-error focus:border-error focus:ring-error/20",
            className,
          )}
          {...props}
        />

        {error ? (
          <p
            id={errorId}
            className="mt-2 text-sm font-semibold text-error-text"
          >
            {error}
          </p>
        ) : hint ? (
          <p id={hintId} className="mt-2 text-sm text-ink-muted">
            {hint}
          </p>
        ) : null}
      </div>
    );
  },
);

Input.displayName = "Input";
