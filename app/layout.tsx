import type { Metadata, Viewport } from "next";
import { Comfortaa, Nunito, Russo_One } from "next/font/google";
import localFont from "next/font/local";
import Script from "next/script";
import type { ReactNode } from "react";

import AnimatedBackground from "@/components/AnimatedBackground";
import CookieBanner from "@/components/CookieBanner";
import Footer from "@/components/Footer";
import InstallPrompt from "@/components/InstallPrompt";
import { MotionProvider } from "@/components/MotionProvider";
import { StoreHydrator } from "@/components/StoreHydrator";
import {
  OG_IMAGE_ALT,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";

import SWRegister from "./sw-register";

import "@/styles/globals.css";

const nunito = Nunito({
  subsets: ["latin", "cyrillic"],
  variable: "--font-nunito",
  display: "swap",
});

const comfortaa = Comfortaa({
  subsets: ["latin", "cyrillic"],
  variable: "--font-comfortaa",
  display: "swap",
});

/**
 * Fredoka One снят с витрины Google Fonts (заменён вариативным Fredoka),
 * поэтому храним точный оригинал локально и раздаём через next/font.
 * Это сохраняет текущий вид заголовков и убирает внешний запрос.
 */
const fredokaOne = localFont({
  src: "./fonts/FredokaOne-Regular.ttf",
  weight: "400",
  style: "normal",
  variable: "--font-fredoka",
  display: "swap",
  preload: true,
});

/** Russo One подхватывает кириллицу там, где в Fredoka One нет глифов. */
const russoOne = Russo_One({
  subsets: ["latin", "cyrillic"],
  weight: "400",
  variable: "--font-russo",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default:
      "Умножай-ка — таблица умножения для детей 2-4 класса | Учить онлайн",
    template: "%s — Умножай-ка",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "таблица умножения",
    "учить таблицу умножения",
    "таблица умножения для детей",
    "онлайн тренажер",
    "2 класс",
    "3 класс",
    "4 класс",
    "умножение",
    "математика для детей",
  ],
  authors: [{ name: "Игорь Радченков" }],
  creator: "Игорь Радченков",
  publisher: "ИП Радченков И.В.",
  category: "education",
  openGraph: {
    type: "website",
    locale: "ru_RU",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "Умножай-ка — таблица умножения для детей 2-4 класса",
    description: SITE_DESCRIPTION,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: OG_IMAGE_ALT,
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Умножай-ка — таблица умножения для детей 2-4 класса",
    description: SITE_DESCRIPTION,
    images: [{ url: "/og-image.png", alt: OG_IMAGE_ALT }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.svg",
    apple: [
      {
        url: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  appleWebApp: {
    capable: true,
    title: "Умножай-ка",
    statusBarStyle: "black-translucent",
  },
  other: {
    "apple-mobile-web-app-capable": "yes",
    "yandex-verification": "2711f884c3924c19",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
  themeColor: "#6C5CE7",
  colorScheme: "light",
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/logo.png`,
  description: "Интерактивная таблица умножения для детей 2-4 класса",
  email: "project1975@list.ru",
  founder: {
    "@type": "Person",
    name: "Игорь Радченков",
  },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: SITE_URL,
  inLanguage: "ru-RU",
  publisher: { "@id": `${SITE_URL}/#organization` },
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="ru"
      className={`${nunito.variable} ${comfortaa.variable} ${fredokaOne.variable} ${russoOne.variable}`}
    >
      <head>
        {/* Логотип нужен шапке на каждой странице — грузим заранее. */}
        <link rel="preload" href="/logo.png" as="image" type="image/png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </head>
      <body>
        <AnimatedBackground />
        <MotionProvider>
          <StoreHydrator />
          {children}
          <InstallPrompt />
          <Footer />
          <CookieBanner />
        </MotionProvider>
        <SWRegister />
        {/* Yandex.Metrika counter */}
        <Script
          id="yandex-metrika"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
      (function(m,e,t,r,i,k,a){
          m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
          m[i].l=1*new Date();
          for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
          k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
      })(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=115038338', 'ym');

      ym(115038338, 'init', {ssr:true, webvisor:true, clickmap:true, ecommerce:"dataLayer", referrer: document.referrer, url: location.href, accurateTrackBounce:true, trackLinks:true});
    `,
          }}
        />
        <noscript>
          <div>
            <img
              src="https://mc.yandex.ru/watch/115038338"
              style={{ position: "absolute", left: "-9999px" }}
              alt=""
            />
          </div>
        </noscript>
      </body>
    </html>
  );
}
