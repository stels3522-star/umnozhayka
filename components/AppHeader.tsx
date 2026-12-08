import Link from "next/link";

import { Brand } from "@/components/Brand";
import { cn } from "@/lib/utils";

type NavKey = "dashboard" | "parent";

interface AppHeaderProps {
  active?: NavKey;
  homeHref?: string;
}

const NAV_ITEMS: ReadonlyArray<{
  href: string;
  label: string;
  key: NavKey;
}> = [
  { href: "/dashboard", label: "Профили", key: "dashboard" },
  { href: "/parent", label: "Родителям", key: "parent" },
];

/** Общая шапка игровых и родительских страниц. */
export function AppHeader({
  active,
  homeHref = "/dashboard",
}: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/60 bg-white/80 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="page-shell flex min-h-[72px] items-center justify-between gap-2 py-3">
        <Brand href={homeHref} />

        <nav
          aria-label="Основная навигация"
          className="flex items-center gap-0.5 sm:gap-2"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = active === item.key;

            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-touch items-center rounded-pill px-2 text-sm font-extrabold sm:px-4",
                  "transition-colors duration-base ease-out-soft",
                  "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30",
                  isActive
                    ? "bg-primary-soft text-primary-active"
                    : "text-ink-muted hover:bg-surface hover:text-ink",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
