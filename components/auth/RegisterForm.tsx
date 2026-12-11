"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { GameButton } from "@/components/GameButton";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

interface ApiErrorBody {
  error?: unknown;
}

function readErrorMessage(data: unknown): string | null {
  if (
    data &&
    typeof data === "object" &&
    "error" in data &&
    typeof (data as ApiErrorBody).error === "string"
  ) {
    return (data as ApiErrorBody).error as string;
  }

  return null;
}

export function RegisterForm() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [promoOpen, setPromoOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("Как к вам обращаться? Укажите имя.");
      return;
    }

    if (!email.includes("@")) {
      setError("Введите корректный email.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          promoCode: promoOpen ? promoCode.trim() : "",
        }),
      });

      if (!response.ok) {
        const data: unknown = await response.json().catch(() => null);
        setError(
          readErrorMessage(data) ??
            "Не получилось создать аккаунт. Попробуйте ещё раз.",
        );
        return;
      }

      router.push("/onboarding");
      router.refresh();
    } catch {
      setError("Что-то пошло не так. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card padding="lg" className="w-full">
      <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-primary-active">
        Регистрация
      </p>
      <h1 className="mt-2 text-h2">Создайте семейный аккаунт</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Один аккаунт для родителей: профили детей, прогресс и
        отчёты — в одном месте.
      </p>

      <form
        className="mt-6 space-y-5"
        onSubmit={handleSubmit}
        noValidate
      >
        <Input
          id="register-name"
          type="text"
          label="Имя родителя"
          autoComplete="name"
          placeholder="Как к вам обращаться"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />

        <Input
          id="register-email"
          type="email"
          label="Email"
          autoComplete="email"
          placeholder="parent@example.com"
          hint="Пароль не нужен: входить будем по этому email."
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />

        {error ? (
          <p
            role="alert"
            className="rounded-control bg-error-soft p-3 text-sm font-semibold text-error-text"
          >
            {error}
          </p>
        ) : null}

        <GameButton
          type="submit"
          size="lg"
          fullWidth
          loading={loading}
        >
          Создать аккаунт
        </GameButton>

        <div className="text-center">
          <button
            type="button"
            onClick={() => setPromoOpen((open) => !open)}
            aria-expanded={promoOpen}
            aria-controls={promoOpen ? "register-promo" : undefined}
            className="text-sm font-semibold text-ink-muted underline-offset-4 transition-colors duration-base hover:text-primary-active hover:underline focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30"
          >
            {promoOpen ? "Скрыть промокод" : "Есть промокод?"}
          </button>
        </div>

        {promoOpen ? (
          <Input
            id="register-promo"
            type="text"
            label="Промокод"
            autoComplete="off"
            placeholder="Введите код"
            value={promoCode}
            onChange={(event) => setPromoCode(event.target.value)}
          />
        ) : null}
      </form>

      <p className="mt-6 text-center text-sm text-ink-muted">
        Уже есть аккаунт?{" "}
        <Link
          href="/login"
          className="inline-flex min-h-touch min-w-touch items-center justify-center font-extrabold text-primary-active underline-offset-4 hover:underline"
        >
          Войти
        </Link>
      </p>
    </Card>
  );
}
