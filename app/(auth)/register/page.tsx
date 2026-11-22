import type { Metadata } from "next";

import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata: Metadata = {
  title: "Регистрация",
  description:
    "Создайте семейный аккаунт «Умножай-ки»: профили детей и прогресс в одном месте.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
