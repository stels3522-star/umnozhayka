import type { Metadata } from "next";

import SeoLandingPage from "@/components/SeoLandingPage";
import { createPageMetadata } from "@/lib/seo";
import { getSeoPage } from "@/lib/seo-pages";

const page = getSeoPage("kak-vyuchit-tablicu-umnozheniya");

export const metadata: Metadata = createPageMetadata({
  title: page.title,
  description: page.description,
  path: `/${page.slug}`,
  keywords: page.keywords,
});

export default function Page() {
  return <SeoLandingPage page={page} />;
}
