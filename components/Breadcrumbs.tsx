"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { SITE_URL } from "@/lib/seo";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  /** Явный список крошек. Если не задан, строится по текущему пути. */
  items?: BreadcrumbItem[];
  className?: string;
}

/**
 * Автоматически строит крошки для известных разделов. Возвращает null
 * на страницах без иерархии (лендинг, PIN, корень кабинета).
 */
function getAutoItems(pathname: string): BreadcrumbItem[] | null {
  if (pathname === "/parent/settings") {
    return [
      { label: "Главная", href: "/" },
      { label: "Родительский кабинет", href: "/parent" },
      { label: "Настройки" },
    ];
  }

  if (pathname.startsWith("/parent/analytics/")) {
    return [
      { label: "Главная", href: "/" },
      { label: "Родительский кабинет", href: "/parent" },
      { label: "Аналитика" },
    ];
  }

  if (pathname.startsWith("/child/")) {
    return [
      { label: "Главная", href: "/" },
      { label: "Профиль" },
    ];
  }

  return null;
}

function absoluteUrl(item: BreadcrumbItem, pathname: string): string {
  if (!item.href) {
    return `${SITE_URL}${pathname === "/" ? "" : pathname}`;
  }

  return item.href === "/" ? SITE_URL : `${SITE_URL}${item.href}`;
}

/** Навигационная цепочка с разметкой Schema.org BreadcrumbList. */
export function Breadcrumbs({ items, className }: BreadcrumbsProps) {
  const pathname = usePathname();
  const crumbs = items ?? getAutoItems(pathname);

  if (!crumbs || crumbs.length === 0) {
    return null;
  }

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: absoluteUrl(item, pathname),
    })),
  };

  return (
    <>
      <nav
        aria-label="Хлебные крошки"
        className={cn("mb-4", className)}
      >
        <ol className="flex flex-wrap items-center gap-2 text-sm font-semibold text-ink-muted">
          {crumbs.map((item, index) => {
            const isLast = index === crumbs.length - 1;

            return (
              <li
                key={`${item.label}-${index}`}
                className="flex items-center gap-2"
              >
                {index > 0 ? (
                  <span aria-hidden="true" className="text-ink-muted/50">
                    /
                  </span>
                ) : null}
                {isLast || !item.href ? (
                  <span aria-current={isLast ? "page" : undefined}>
                    {item.label}
                  </span>
                ) : (
                  <Link
                    href={item.href}
                    className="inline-flex items-center py-1 underline-offset-4 transition-colors duration-base hover:text-ink hover:underline"
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd),
        }}
      />
    </>
  );
}
