import type { Metadata } from "next";

import SeoLandingPage from "@/components/SeoLandingPage";
import { createPageMetadata } from "@/lib/seo";
import { getSeoPage } from "@/lib/seo-pages";

const page = getSeoPage("matematika-dlya-detey-7-10-let");

export const metadata: Metadata = createPageMetadata({
  title: page.title,
  description: page.description,
  path: `/${page.slug}`,
  keywords: page.keywords,
});

export default function Page() {
  return <SeoLandingPage page={page} />;
}
