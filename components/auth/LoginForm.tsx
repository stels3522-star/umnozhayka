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

type LoginStep = "email" | "code";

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

export function LoginForm() {
  const router = useRouter();

  const [step, setStep] = useState<LoginStep>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const normalizedEmail = email.trim().toLowerCase();

  async function handleSendCode(event?: { preventDefault: () => void }) {
    event?.preventDefault();
    setError(null);
    setNotice(null);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Введите корректный email.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/send-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: normalizedEmail }),
      });

      const data: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        setError(
          readErrorMessage(data) ??
            "Не удалось отправить код. Попробуйте ещё раз.",
        );
        return;
      }

      setStep("code");
      setCode("");
      setNotice(
        `Код отправлен на ${normalizedEmail}. Проверьте почту и папку «Спам».`,
      );
    } catch {
      setError("Что-то пошло не так. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    const trimmedCode = code.trim();

    if (!/^\d{6}$/.test(trimmedCode)) {
      setError("Код состоит из 6 цифр.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: normalizedEmail,
          code: trimmedCode,
        }),
      });

      const data: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        setError(
          readErrorMessage(data) ??
            "Не удалось войти. Попробуйте ещё раз.",
        );
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Что-то пошло не так. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  }

  function handleEditEmail() {
    setStep("email");
    setCode("");
    setError(null);
    setNotice(null);
  }

  return (
    <Card padding="lg" className="w-full">
      <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-primary-active">
        Вход для родителя
      </p>
      <h1 className="mt-2 text-h2">
        {step === "email" ? "С возвращением!" : "Введите код"}
      </h1>
      <p className="mt-2 text-sm text-ink-muted">
        {step === "email"
          ? "Пришлём код на email — пароль не нужен."
          : `Мы отправили 6-значный код на ${normalizedEmail}.`}
      </p>

      <form
        className="mt-6 space-y-5"
        onSubmit={step === "email" ? handleSendCode : handleVerify}
        noValidate
      >
        <Input
          id="login-email"
          type="email"
          label="Email"
          autoComplete="email"
          placeholder="parent@example.com"
          hint={
            step === "email"
              ? "На этот адрес придёт код для входа."
              : undefined
          }
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={step === "code"}
        />

        {step === "code" ? (
          <>
            <Input
              id="login-code"
              type="text"
              label="Код из письма"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]*"
              maxLength={6}
              placeholder="123456"
              autoFocus
              value={code}
              onChange={(event) =>
                setCode(event.target.value.replace(/\D/g, "").slice(0, 6))
              }
            />

            <div className="flex flex-wrap items-center justify-between gap-3 text-sm font-semibold">
              <button
                type="button"
                onClick={handleEditEmail}
                className="inline-flex min-h-touch items-center text-primary-active underline-offset-4 hover:underline"
              >
                Изменить email
              </button>
              <button
                type="button"
                onClick={handleSendCode}
                disabled={loading}
                className="inline-flex min-h-touch items-center text-primary-active underline-offset-4 hover:underline disabled:opacity-60"
              >
                Отправить код ещё раз
              </button>
            </div>
          </>
        ) : null}

        {notice ? (
          <p
            aria-live="polite"
            className="rounded-control bg-success-soft p-3 text-sm font-semibold text-success-text"
          >
            {notice}
          </p>
        ) : null}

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
          {step === "email" ? "Получить код" : "Войти"}
        </GameButton>
      </form>

      <p className="mt-6 text-center text-sm text-ink-muted">
        Ещё нет аккаунта?{" "}
        <Link
          href="/register"
          className="inline-flex min-h-touch items-center font-extrabold text-primary-active underline-offset-4 hover:underline"
        >
          Зарегистрироваться
        </Link>
      </p>
    </Card>
  );
}
