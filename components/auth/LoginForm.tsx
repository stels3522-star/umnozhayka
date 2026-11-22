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

export function LoginForm() {
  const router = useRouter();
  const configured = isSupabaseConfigured();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!email.includes("@")) {
      setError("Введите корректный email.");
      return;
    }

    if (password.length < 6) {
      setError("Пароль должен быть не короче 6 символов.");
      return;
    }

    setLoading(true);

    try {
      const supabase = getSupabaseClient();

      if (supabase) {
        const { error: authError } =
          await supabase.auth.signInWithPassword({
            email,
            password,
          });

        if (authError) {
          setError(
            "Не получилось войти. Проверьте email и пароль.",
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
        Вход для родителя
      </p>
      <h1 className="mt-2 text-h2">С возвращением!</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Войдите, чтобы открыть профили детей, прогресс и настройки
        семьи.
      </p>

      {!configured ? (
        <div className="mt-5 rounded-control border border-secondary/50 bg-secondary-soft p-4 text-sm text-ink">
          <span className="font-extrabold">Демо-режим.</span>{" "}
          Supabase не подключён, поэтому можно войти с любыми
          данными или сразу продолжить без входа.
        </div>
      ) : null}

      <form
        className="mt-6 space-y-5"
        onSubmit={handleSubmit}
        noValidate
      >
        <Input
          id="login-email"
          type="email"
          label="Email"
          autoComplete="email"
          placeholder="parent@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />

        <Input
          id="login-password"
          type="password"
          label="Пароль"
          autoComplete="current-password"
          placeholder="Минимум 6 символов"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />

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
          Войти
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3 text-caption font-semibold text-ink-muted">
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
        или
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
      </div>

      <Button
        type="button"
        variant="secondary"
        fullWidth
        onClick={() => router.push("/dashboard")}
      >
        Продолжить в демо-режиме
      </Button>

      <p className="mt-6 text-center text-sm text-ink-muted">
        Ещё нет аккаунта?{" "}
        <Link
          href="/register"
          className="font-extrabold text-primary-active underline-offset-4 hover:underline"
        >
          Зарегистрироваться
        </Link>
      </p>
    </Card>
  );
}
