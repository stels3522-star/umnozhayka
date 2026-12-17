"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { GameButton } from "@/components/GameButton";
import { gameButtonVariants } from "@/components/game-button-styles";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import {
  formatChildAge,
  type ChildSummary,
} from "@/lib/children";
import { MAX_CHILDREN } from "@/lib/family";

interface OnboardingFormProps {
  parentName: string;
  initialChildren: ChildSummary[];
}

interface CreateChildResponse {
  success?: boolean;
  childId?: unknown;
  pin?: unknown;
  error?: unknown;
}

interface CreatedPin {
  childName: string;
  pin: string;
}

function readError(data: unknown): string | null {
  if (
    data &&
    typeof data === "object" &&
    "error" in data &&
    typeof (data as CreateChildResponse).error === "string"
  ) {
    return (data as CreateChildResponse).error as string;
  }

  return null;
}

function readChildId(data: unknown): string | null {
  if (!data || typeof data !== "object" || !("childId" in data)) {
    return null;
  }

  const childId = (data as CreateChildResponse).childId;

  return typeof childId === "string" ? childId : null;
}

function readPin(data: unknown): string | null {
  if (!data || typeof data !== "object" || !("pin" in data)) {
    return null;
  }

  const pin = (data as CreateChildResponse).pin;

  return typeof pin === "string" ? pin : null;
}

export function OnboardingForm({
  parentName,
  initialChildren,
}: OnboardingFormProps) {
  const [children, setChildren] =
    useState<ChildSummary[]>(initialChildren);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [createdPin, setCreatedPin] = useState<CreatedPin | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice("");

    if (name.trim().length < 1) {
      setError("Укажите имя ребёнка.");
      return;
    }

    const numericAge = Number(age);

    if (!Number.isInteger(numericAge) || numericAge < 1) {
      setError("Укажите возраст ребёнка.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/children/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          age: numericAge,
        }),
      });

      const data: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        setError(
          readError(data) ?? "Не удалось добавить ребёнка. Попробуйте ещё раз.",
        );
        return;
      }

      const childId = readChildId(data);
      const pin = readPin(data);

      if (!childId) {
        setError("Не удалось добавить ребёнка. Попробуйте ещё раз.");
        return;
      }

      if (pin) {
        setCreatedPin({ childName: name.trim(), pin });
      }

      setChildren((current) => [
        ...current,
        {
          id: childId,
          name: name.trim(),
          age: numericAge,
          grade: null,
          avatarKey: null,
          totalStars: 0,
          currentMultiplier: 2,
          createdAt: new Date().toISOString(),
        },
      ]);
      setName("");
      setAge("");
      setNotice("Профиль добавлен.");
    } catch {
      setError("Что-то пошло не так. Попробуйте ещё раз.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card padding="lg" className="mt-8 w-full">
      <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-primary-active">
        Первый шаг
      </p>
      <h1 className="mt-2 text-h2">Добавьте профили детей</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Здравствуйте, {parentName}! Создайте до {MAX_CHILDREN} профилей — у
        каждого ребёнка будет свой прогресс.
      </p>

      <p className="mt-4 inline-flex rounded-pill bg-primary-soft px-4 py-2 text-sm font-extrabold text-primary-active">
        Добавлено {children.length} из {MAX_CHILDREN}
      </p>

      <form
        className="mt-6 space-y-5"
        onSubmit={handleSubmit}
        noValidate
      >
        <Input
          id="child-name"
          type="text"
          label="Имя ребёнка"
          autoComplete="off"
          placeholder="Например, Тест"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />

        <Input
          id="child-age"
          type="number"
          label="Возраст"
          autoComplete="off"
          placeholder="Например, 8"
          min={1}
          max={18}
          inputMode="numeric"
          value={age}
          onChange={(event) => setAge(event.target.value)}
        />

        {error ? (
          <p
            role="alert"
            className="rounded-control bg-error-soft p-3 text-sm font-semibold text-error-text"
          >
            {error}
          </p>
        ) : null}

        {notice ? (
          <p
            aria-live="polite"
            className="rounded-control bg-success-soft p-3 text-sm font-semibold text-success-text"
          >
            {notice}
          </p>
        ) : null}

        <GameButton
          type="submit"
          size="lg"
          fullWidth
          loading={loading}
        >
          Добавить ребёнка
        </GameButton>
      </form>

      {children.length > 0 ? (
        <div className="mt-7">
          <h2 className="text-h3">Профили детей</h2>
          <ul className="mt-3 space-y-3">
            {children.map((child) => (
              <li key={child.id}>
                <Card
                  padding="sm"
                  className="flex items-center justify-between gap-4 border-border/70"
                >
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary-soft font-heading text-lg font-extrabold text-primary-active"
                    >
                      {child.name.slice(0, 1)}
                    </span>
                    <div>
                      <p className="font-extrabold text-ink">{child.name}</p>
                      <p className="text-sm text-ink-muted">
                        {formatChildAge(child.age)}
                      </p>
                    </div>
                  </div>
                </Card>
              </li>
            ))}
          </ul>

          <Link
            href="/dashboard"
            className={gameButtonVariants({
              size: "lg",
              fullWidth: true,
              className: "mt-5",
            })}
          >
            Перейти к карте
          </Link>
        </div>
      ) : null}

      {createdPin ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-gray-900/60 p-4 backdrop-blur-sm"
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="child-pin-title"
            className="w-full max-w-md rounded-card border-2 border-primary/30 bg-surface p-6 text-center shadow-lifted sm:p-8"
          >
            <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-primary-active">
              Профиль создан
            </p>
            <h2 id="child-pin-title" className="mt-2 text-h2">
              PIN-код для {createdPin.childName}
            </h2>

            <p className="mt-5 rounded-control bg-primary-soft px-4 py-5 font-heading text-4xl font-extrabold tracking-[0.3em] text-primary-active">
              {createdPin.pin}
            </p>

            <p className="mt-4 text-sm text-ink-muted">
              Запишите его — ребёнок будет входить по этому коду. PIN
              также можно посмотреть в родительском кабинете или
              сбросить.
            </p>

            <GameButton
              type="button"
              size="lg"
              fullWidth
              className="mt-6"
              autoFocus
              onClick={() => setCreatedPin(null)}
            >
              Понятно
            </GameButton>
          </div>
        </div>
      ) : null}
    </Card>
  );
}
