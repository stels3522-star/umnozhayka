import Link from "next/link";

import { cn } from "@/lib/utils";

interface BrandProps {
  href?: string;
  subtitle?: string;
  className?: string;
}

/** Логотип проекта. Работает и в серверных, и в клиентских компонентах. */
export function Brand({
  href = "/",
  subtitle = "остров умножения",
  className,
}: BrandProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex min-h-touch items-center gap-2 rounded-pill sm:gap-3",
        "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30",
        "focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="grid h-10 w-10 place-items-center rounded-xl bg-primary font-heading text-2xl font-extrabold leading-none text-white shadow-button sm:h-12 sm:w-12 sm:rounded-2xl sm:text-3xl"
      >
        ×
      </span>
      <span className="sr-only min-[360px]:not-sr-only">
        <span className="block font-heading text-base font-bold leading-tight text-ink sm:text-lg">
          Умножай-ка
        </span>
        <span className="hidden text-caption font-semibold text-ink-muted sm:block">
          {subtitle}
        </span>
      </span>
    </Link>
  );
}
