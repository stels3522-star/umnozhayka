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
        "inline-flex min-h-touch items-center gap-3 rounded-pill",
        "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30",
        "focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
    >
      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary font-heading text-3xl font-extrabold leading-none text-white shadow-button">
        ×
      </span>
      <span>
        <span className="block font-heading text-lg font-bold leading-tight text-ink">
          Умножай-ка
        </span>
        <span className="block text-caption font-semibold text-ink-muted">
          {subtitle}
        </span>
      </span>
    </Link>
  );
}
