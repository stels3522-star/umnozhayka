import type { Metadata } from "next";

import { RegisterForm } from "@/components/auth/RegisterForm";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Регистрация семейного аккаунта — Умножай-ка",
  description:
    "Создайте семейный аккаунт «Умножай-ки»: профили детей и прогресс в одном месте.",
  path: "/register",
  keywords: [
    "регистрация",
    "семейный аккаунт",
    "таблица умножения для детей",
    "тренажёр умножения",
  ],
});

export default function RegisterPage() {
  return <RegisterForm />;
}
