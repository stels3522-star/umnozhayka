import type { Metadata } from "next";

/** Единственный источник истины для домена в метаданных и sitemap. */
export const SITE_URL = "https://umnozhayka.ru";
export const SITE_NAME = "Умножай-ка";
export const SITE_DESCRIPTION =
  "Интерактивная таблица умножения для детей 2-4 класса. 8 островов, битвы с драконом, адаптивная тренировка. 2 острова бесплатно. Подписка от 149 ₽/мес или 990 ₽/год.";
export const OG_IMAGE_ALT = "Умножай-ка — таблица умножения для детей";

const OG_IMAGE = {
  url: "/og-image.png",
  width: 1200,
  height: 630,
  alt: OG_IMAGE_ALT,
  type: "image/png",
};

interface PageSeoOptions {
  /** Точный title страницы. Шаблон из layout к нему не применяется. */
  title: string;
  description: string;
  /** Путь от корня: "/", "/pin", "/parent/settings" и т.п. */
  path: string;
  keywords?: string | string[];
  /** Приватные страницы закрываем от индексации. */
  noindex?: boolean;
}

/**
 * Собирает полный SEO-набор страницы: canonical, Open Graph, Twitter Card
 * и (при необходимости) noindex. Все абсолютные адреса строятся из SITE_URL.
 */
export function createPageMetadata({
  title,
  description,
  path,
  keywords,
  noindex = false,
}: PageSeoOptions): Metadata {
  const normalizedPath =
    path === "/" ? "" : `/${path.replace(/^\/+|\/+$/g, "")}`;
  const canonical = `${SITE_URL}${normalizedPath}`;

  return {
    title: { absolute: title },
    description,
    ...(keywords ? { keywords } : {}),
    alternates: { canonical },
    openGraph: {
      type: "website",
      locale: "ru_RU",
      url: canonical,
      siteName: SITE_NAME,
      title,
      description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [{ url: "/og-image.png", alt: OG_IMAGE_ALT }],
    },
    ...(noindex
      ? {
          robots: {
            index: false,
            follow: false,
          },
        }
      : {}),
  };
}
