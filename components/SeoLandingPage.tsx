import Link from "next/link";

import { SEO_PAGES, type SeoPageContent } from "@/lib/seo-pages";

/**
 * Единый шаблон SEO-страниц: H1, два абзаца, CTA, список преимуществ,
 * блок про возраст и перелинковка со всеми SEO-страницами.
 */
export default function SeoLandingPage({ page }: { page: SeoPageContent }) {
  return (
    <main style={{ maxWidth: "800px", margin: "0 auto", padding: "20px" }}>
      <h1 style={{ fontSize: "32px", marginBottom: "20px" }}>{page.h1}</h1>

      {page.intro.map((paragraph) => (
        <p
          key={paragraph.slice(0, 40)}
          style={{ fontSize: "18px", lineHeight: "1.6", marginBottom: "20px" }}
        >
          {paragraph}
        </p>
      ))}

      <div
        style={{
          backgroundColor: "#f3e8ff",
          padding: "20px",
          borderRadius: "12px",
          marginBottom: "30px",
          textAlign: "center",
        }}
      >
        <h2 style={{ fontSize: "24px", marginBottom: "15px" }}>
          Попробовать бесплатно
        </h2>
        <p style={{ marginBottom: "15px" }}>Первые примеры — без регистрации</p>
        <Link
          href="/"
          style={{
            display: "inline-block",
            backgroundColor: "#7c3aed",
            color: "white",
            padding: "12px 30px",
            borderRadius: "8px",
            textDecoration: "none",
            fontSize: "16px",
            fontWeight: "bold",
          }}
        >
          Начать играть →
        </Link>
      </div>

      <h2 style={{ fontSize: "24px", marginBottom: "15px" }}>
        {page.listTitle}
      </h2>
      <ul style={{ fontSize: "16px", lineHeight: "1.8", paddingLeft: "20px" }}>
        {page.listItems.map((item) => (
          <li key={item.slice(0, 40)}>{item}</li>
        ))}
      </ul>

      <h2 style={{ fontSize: "24px", marginBottom: "15px", marginTop: "30px" }}>
        {page.ageTitle}
      </h2>
      {page.ageParagraphs.map((paragraph) => (
        <p
          key={paragraph.slice(0, 40)}
          style={{ fontSize: "16px", lineHeight: "1.6", marginBottom: "15px" }}
        >
          {paragraph}
        </p>
      ))}

      <div
        style={{
          marginTop: "40px",
          padding: "20px",
          backgroundColor: "#f8f9fa",
          borderRadius: "8px",
        }}
      >
        <h3 style={{ fontSize: "20px", marginBottom: "10px" }}>
          Другие страницы
        </h3>
        <ul
          style={{
            listStyle: "none",
            padding: 0,
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: "8px",
          }}
        >
          {SEO_PAGES.map((item) => (
            <li key={item.slug}>
              <Link href={`/${item.slug}`} style={{ color: "#0066cc" }}>
                {item.linkLabel}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
