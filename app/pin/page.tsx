"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

interface PinLoginResponse {
  success?: boolean;
  childId?: unknown;
  error?: unknown;
}

export default function PinPage() {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (pin.length !== 4) {
      setError("PIN должен содержать 4 цифры");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/pin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });

      const data: unknown = await response.json().catch(() => null);

      if (data && typeof data === "object") {
        const result = data as PinLoginResponse;

        if (result.success && typeof result.childId === "string") {
          router.push(`/child/${result.childId}`);
          return;
        }

        setError(
          typeof result.error === "string"
            ? result.error
            : "Неверный PIN",
        );
        setPin("");
        return;
      }

      setError("Неверный PIN");
      setPin("");
    } catch {
      setError("Ошибка соединения");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-gradient-to-br from-purple-600 via-pink-500 to-yellow-400 p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="w-full max-w-md rounded-3xl border-4 border-purple-400 bg-white p-8 shadow-2xl md:p-12">
        <h1 className="mb-2 text-center font-display text-3xl font-black text-purple-800 md:text-4xl">
          Привет! 👋
        </h1>
        <p className="mb-8 text-center font-display text-lg text-gray-600">
          Введи свой PIN-код
        </p>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="child-pin" className="sr-only">
              PIN-код
            </label>
            <input
              id="child-pin"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="one-time-code"
              maxLength={4}
              value={pin}
              onChange={(event) =>
                setPin(
                  event.target.value.replace(/\D/g, "").slice(0, 4),
                )
              }
              placeholder="••••"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "child-pin-error" : undefined}
              className="w-full rounded-2xl border-4 border-purple-300 py-4 text-center font-display text-5xl font-black tracking-widest text-ink focus:border-purple-600 focus:outline-none"
              autoFocus
            />
          </div>

          {error ? (
            <p
              id="child-pin-error"
              role="alert"
              aria-live="polite"
              className="text-center font-bold text-red-600"
            >
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading || pin.length !== 4}
            className="w-full rounded-2xl bg-purple-700 py-4 text-xl font-black text-white shadow-lg transition-colors hover:bg-purple-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Проверяем..." : "Войти"}
          </button>
        </form>

        <div className="mt-8 text-center">
          <a
            href="/"
            className="font-bold text-purple-700 hover:underline"
          >
            ← Я родитель
          </a>
        </div>
      </div>
    </main>
  );
}
