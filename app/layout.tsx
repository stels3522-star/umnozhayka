import type { Metadata, Viewport } from "next";
import { Comfortaa, Nunito } from "next/font/google";
import type { ReactNode } from "react";

import AnimatedBackground from "@/components/AnimatedBackground";
import CookieBanner from "@/components/CookieBanner";
import Footer from "@/components/Footer";
import InstallPrompt from "@/components/InstallPrompt";
import { MotionProvider } from "@/components/MotionProvider";
import { StoreHydrator } from "@/components/StoreHydrator";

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

export const metadata: Metadata = {
  title: {
    default: "Умножай-ка — таблица умножения для детей",
    template: "%s — Умножай-ка",
  },
  description:
    "Игровая таблица умножения для 2–4 класса: 10 островов, уроки с Алёной, битвы с драконом и прогресс для родителей.",
  applicationName: "Умножай-ка",
  keywords: [
    "таблица умножения",
    "детское приложение",
    "математика для детей",
    "тренажёр умножения",
    "2 класс",
    "3 класс",
  ],
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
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

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="ru"
      className={`${nunito.variable} ${comfortaa.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Fredoka+One&family=Russo+One&family=Nunito:wght@400;600;700;800&display=swap"
          rel="stylesheet"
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
      </body>
    </html>
  );
}
