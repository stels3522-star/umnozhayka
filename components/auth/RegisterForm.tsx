"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
  getSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase";

export function RegisterForm() {
  const router = useRouter();
  const configured = isSupabaseConfigured();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [consent, setConsent] = useState(false);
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

    if (password.length < 6) {
      setError("Пароль должен быть не короче 6 символов.");
      return;
    }

    if (!consent) {
      setError("Подтвердите согласие на обработку данных.");
      return;
    }

    setLoading(true);

    try {
      const supabase = getSupabaseClient();

      if (supabase) {
        const { error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: name.trim() },
          },
        });

        if (authError) {
          setError(
            "Не получилось создать аккаунт. Проверьте данные и попробуйте ещё раз.",
          );
          return;
        }
      }

      router.push("/dashboard");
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

      {!configured ? (
        <div className="mt-5 rounded-control border border-secondary/50 bg-secondary-soft p-4 text-sm text-ink">
          <span className="font-extrabold">Демо-режим.</span>{" "}
          Supabase не подключён, поэтому аккаунт создаётся только
          на этом устройстве.
        </div>
      ) : null}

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
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />

        <Input
          id="register-password"
          type="password"
          label="Пароль"
          autoComplete="new-password"
          placeholder="Минимум 6 символов"
          hint="Пароль понадобится для входа в родительский кабинет."
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />

        <label className="flex items-start gap-3 text-sm text-ink-muted">
          <input
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
            className="mt-1 h-5 w-5 shrink-0 rounded accent-primary"
          />
          <span>
            Согласен на обработку данных и хранение прогресса
            ребёнка.
          </span>
        </label>

        {error ? (
          <p
            role="alert"
            className="rounded-control bg-error-soft p-3 text-sm font-semibold text-error-text"
          >
            {error}
          </p>
        ) : null}

        <Button
          type="submit"
          size="lg"
          fullWidth
          loading={loading}
        >
          Создать аккаунт
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-ink-muted">
        Уже есть аккаунт?{" "}
        <Link
          href="/login"
          className="font-extrabold text-primary-active underline-offset-4 hover:underline"
        >
          Войти
        </Link>
      </p>
    </Card>
  );
}
