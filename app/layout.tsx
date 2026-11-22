import type { Metadata, Viewport } from "next";
import { Comfortaa, Nunito } from "next/font/google";
import type { ReactNode } from "react";

import { MotionProvider } from "@/components/MotionProvider";
import { StoreHydrator } from "@/components/StoreHydrator";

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
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FFF8E7",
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
      <body>
        <MotionProvider>
          <StoreHydrator />
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
