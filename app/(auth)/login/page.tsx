import type { Metadata } from "next";

import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Вход",
  description:
    "Вход в родительский кабинет «Умножай-ки»: профили детей, прогресс и настройки семьи.",
};

export default function LoginPage() {
  return <LoginForm />;
}
