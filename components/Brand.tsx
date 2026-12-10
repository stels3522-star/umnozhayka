import Image from "next/image";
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
      <Image
        src="/logo.png"
        alt="Умножай-ка — логотип"
        width={40}
        height={40}
        loading="eager"
        unoptimized
        className="h-10 w-10 object-contain"
      />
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
