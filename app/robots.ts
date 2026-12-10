import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/seo";

/**
 * Приватные разделы (API, аналитика, профиль ребёнка, дашборд)
 * закрыты от обхода. Публичные страницы открыты и перечислены
 * в sitemap.xml.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/parent/analytics/",
        "/child/",
        "/dashboard",
        "/onboarding",
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
