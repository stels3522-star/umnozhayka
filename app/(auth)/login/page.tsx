import type { Metadata } from "next";

import { LoginForm } from "@/components/auth/LoginForm";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Вход в родительский кабинет — Умножай-ка",
  description:
    "Вход в родительский кабинет «Умножай-ки» по коду из письма: профили детей, прогресс и настройки семьи.",
  path: "/login",
  keywords: [
    "вход в кабинет",
    "родительский кабинет",
    "таблица умножения для детей",
  ],
});

export default function LoginPage() {
  return <LoginForm />;
}
