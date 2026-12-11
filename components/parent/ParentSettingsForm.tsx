"use client";

import Link from "next/link";
import { useState } from "react";

import { GameButton } from "@/components/GameButton";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { buttonVariants } from "@/components/ui/button-styles";
import type { ChildSummary } from "@/lib/children";
import { YEARLY_PLAN } from "@/lib/plans";
import { setSoundEnabled as setAudioEnabled } from "@/lib/sounds";
import { useProgressStore, useSettingsStore } from "@/lib/store";
import {
  hasFullAccess,
  isSubscriptionActive,
  type SubscriptionInfo,
} from "@/lib/subscription";
import { cn } from "@/lib/utils";

const GOAL_OPTIONS = [10, 15, 20, 30] as const;

const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat("ru-RU", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});

interface SettingSwitchProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}

function SettingSwitch({
  label,
  description,
  checked,
  onChange,
}: SettingSwitchProps) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-control border border-border/70 bg-surface-muted/60 p-4">
      <div>
        <p className="font-extrabold text-ink">{label}</p>
        <p className="mt-1 text-sm text-ink-muted">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative mt-0.5 h-11 w-14 shrink-0 rounded-pill",
          "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute inset-x-0 top-1/2 h-8 -translate-y-1/2 rounded-pill transition-colors duration-base ease-out-soft",
            checked ? "bg-primary" : "bg-border",
          )}
        />
        <span
          aria-hidden="true"
          className={cn(
            "absolute left-1 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-white shadow-soft transition-transform duration-base ease-out-soft",
            checked ? "translate-x-6" : "translate-x-0",
          )}
        />
      </button>
    </div>
  );
}

interface ParentSettingsFormProps {
  subscription: SubscriptionInfo | null;
  initialChildren: ChildSummary[];
}

export function ParentSettingsForm({
  subscription,
  initialChildren,
}: ParentSettingsFormProps) {
  const dailyGoalMinutes = useSettingsStore(
    (state) => state.dailyGoalMinutes,
  );
  const soundEnabled = useSettingsStore(
    (state) => state.soundEnabled,
  );
  const setDailyGoal = useSettingsStore((state) => state.setDailyGoal);
  const setSoundPreference = useSettingsStore(
    (state) => state.setSoundEnabled,
  );
  const resetChildProgress = useProgressStore(
    (state) => state.resetChildProgress,
  );

  const [pendingReset, setPendingReset] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [pinResetting, setPinResetting] = useState<string | null>(
    null,
  );
  const [pinValues, setPinValues] = useState<Record<string, string>>(
    {},
  );
  const [pinMessage, setPinMessage] = useState("");
  const [pinError, setPinError] = useState("");
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentNotice, setPaymentNotice] = useState("");
  const [paymentError, setPaymentError] = useState("");

  function handleReset(childId: string, childName: string) {
    resetChildProgress(childId);
    setPendingReset(null);
    setNotice(`Прогресс ${childName} сброшен. Можно начинать заново.`);
  }

  async function handlePinReset(childId: string, childName: string) {
    setPinResetting(childId);
    setPinError("");
    setPinMessage("");

    try {
      const response = await fetch(
        `/api/children/${childId}/reset-pin`,
        { method: "POST" },
      );

      const data: unknown = await response.json().catch(() => null);

      if (!response.ok) {
        const message =
          data &&
          typeof data === "object" &&
          "error" in data &&
          typeof data.error === "string"
            ? data.error
            : "Не удалось сбросить PIN. Попробуйте ещё раз.";

        throw new Error(message);
      }

      const pin =
        data &&
        typeof data === "object" &&
        "pin" in data &&
        typeof data.pin === "string"
          ? data.pin
          : null;

      if (!pin) {
        throw new Error("Сервер не вернул новый PIN.");
      }

      setPinValues((current) => ({ ...current, [childId]: pin }));
      setPinMessage(`Новый PIN для ${childName}: ${pin}`);
    } catch (error) {
      setPinError(
        error instanceof Error
          ? error.message
          : "Не удалось сбросить PIN. Попробуйте ещё раз.",
      );
    } finally {
      setPinResetting(null);
    }
  }

  function handleSoundChange(enabled: boolean) {
    setSoundPreference(enabled);
    setAudioEnabled(enabled);
  }

  async function handlePayment() {
    setPaymentLoading(true);
    setPaymentError("");
    setPaymentNotice("");

    try {
      const response = await fetch("/api/create-payment", {
        method: "POST",
      });

      const data: unknown = await response.json().catch(() => null);

      const errorMessage =
        data &&
        typeof data === "object" &&
        "error" in data &&
        typeof data.error === "string"
          ? data.error
          : null;

      const confirmationUrl =
        data &&
        typeof data === "object" &&
        "confirmation_url" in data &&
        typeof data.confirmation_url === "string"
          ? data.confirmation_url
          : null;

      if (!response.ok || !confirmationUrl) {
        throw new Error(
          errorMessage ??
            `Не удалось перейти к оплате (код ${response.status}).`,
        );
      }

      setPaymentNotice("Переходим на безопасную страницу оплаты ЮKassa…");
      window.location.assign(confirmationUrl);
    } catch (error) {
      setPaymentError(
        error instanceof Error
          ? error.message
          : "Не удалось перейти к оплате. Попробуйте ещё раз.",
      );
      setPaymentLoading(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-primary-active">
            Настройки семьи
          </p>
          <h1 className="mt-2 text-h1">Родительский кабинет</h1>
          <p className="mt-3 text-lg text-ink-muted">
            Цель на день, уведомления, подписка и управление прогрессом
            детей.
          </p>
        </div>
        <Link
          href="/parent"
          className={buttonVariants({ variant: "secondary" })}
        >
          ← К прогрессу
        </Link>
      </div>

      <Card padding="lg" className="mt-8">
        <h2 className="text-h3">Ежедневная цель</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Сколько минут в день достаточно для спокойной практики?
          Цель можно менять в любой момент.
        </p>

        <div
          role="group"
          aria-label="Ежедневная цель в минутах"
          className="mt-4 flex flex-wrap gap-2"
        >
          {GOAL_OPTIONS.map((minutes) => {
            const selected = dailyGoalMinutes === minutes;

            return (
              <button
                key={minutes}
                type="button"
                aria-pressed={selected}
                onClick={() => setDailyGoal(minutes)}
                className={cn(
                  "min-h-touch rounded-pill border-2 px-5 font-black",
                  "transition-colors duration-base ease-out-soft",
                  "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30",
                  selected
                    ? "border-purple-700 bg-purple-700 text-white"
                    : "border-border bg-surface text-ink hover:border-primary/40",
                )}
              >
                {minutes} мин
              </button>
            );
          })}
        </div>

        <div className="mt-6 space-y-3">
          <SettingSwitch
            label="Звуки в игре"
            description="Мягкие звуки правильных ответов и побед."
            checked={soundEnabled}
            onChange={handleSoundChange}
          />
        </div>
      </Card>

      <section
        id="plans"
        aria-labelledby="plans-title"
        className="mt-8 scroll-mt-24"
      >
        <div>
          <h2 id="plans-title" className="text-h2">
            Подписка
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            Одна годовая подписка на всю семью. Острова ×2 и ×3 —
            бесплатно навсегда.
          </p>
        </div>

        {isSubscriptionActive(subscription) && subscription?.expiresAt ? (
          <div
            role="status"
            className="mt-5 rounded-card border border-success/30 bg-success-soft p-4 sm:p-5"
          >
            <p className="font-heading text-xl font-extrabold text-success-text sm:text-2xl">
              <span aria-hidden="true">✅</span> Подписка активна до{" "}
              <span className="whitespace-nowrap">
                {SHORT_DATE_FORMATTER.format(
                  new Date(subscription.expiresAt),
                )}
              </span>
            </p>
            <p className="mt-1 text-sm font-semibold text-success-text">
              Годовая подписка на всю семью
            </p>
          </div>
        ) : (
          <div
            role="status"
            className="mt-5 rounded-card border border-border bg-surface-muted p-4 sm:p-5"
          >
            <p className="font-heading text-xl font-extrabold text-ink sm:text-2xl">
              <span aria-hidden="true">⚠️</span> Подписка не активна
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              Оформите годовую подписку, чтобы открыть острова ×4–×9.
            </p>
          </div>
        )}

        <Card
          padding="lg"
          className="mt-5 overflow-hidden border-primary/25 bg-gradient-to-br from-primary-soft/70 via-surface to-secondary-soft/60"
        >
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-primary-active">
                {YEARLY_PLAN.name}
              </p>
              <p className="mt-2">
                <span className="font-heading text-4xl font-extrabold text-ink">
                  {YEARLY_PLAN.price}
                </span>{" "}
                <span className="text-lg font-semibold text-ink-muted">
                  / {YEARLY_PLAN.period}
                </span>
              </p>
              <p className="mt-1 text-sm font-semibold text-ink-muted">
                {YEARLY_PLAN.monthlyPrice}
              </p>
            </div>

            <span className="rounded-pill bg-secondary px-4 py-2 text-sm font-extrabold text-ink shadow-soft">
              Выгодно на год
            </span>
          </div>

          <p className="mt-4 max-w-2xl text-sm text-ink-muted">
            {YEARLY_PLAN.description}
          </p>

          <ul className="mt-6 grid gap-3 text-sm text-ink sm:grid-cols-2">
            {YEARLY_PLAN.features.map((feature) => (
              <li key={feature} className="flex items-start gap-2">
                <span
                  aria-hidden="true"
                  className="mt-0.5 font-extrabold text-success-text"
                >
                  ✓
                </span>
                {feature}
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <GameButton
              size="lg"
              loading={paymentLoading}
              onClick={handlePayment}
            >
              {hasFullAccess(subscription)
                ? "Продлить за 990 ₽"
                : "Оформить за 990 ₽"}
            </GameButton>
            <p className="text-sm font-semibold text-ink-muted">
              Оплата через ЮKassa. Чек придёт на email аккаунта.
            </p>
          </div>

          <p
            aria-live="polite"
            className={cn(
              "mt-3 min-h-5 text-sm font-semibold",
              paymentError ? "text-error-text" : "text-success-text",
            )}
          >
            {paymentError || paymentNotice}
          </p>

          <p className="mt-3 text-xs text-ink-muted">
            Нажимая кнопку, вы принимаете условия{" "}
            <Link
              href="/offer"
              className="font-semibold underline underline-offset-2"
            >
              оферты
            </Link>{" "}
            и{" "}
            <Link
              href="/privacy"
              className="font-semibold underline underline-offset-2"
            >
              политики конфиденциальности
            </Link>
            .
          </p>
        </Card>
      </section>

      <Card padding="lg" className="mt-8">
        <h2 className="text-h3">Данные и прогресс</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Прогресс и настройки хранятся в этом браузере, профили
          детей — в базе приложения.
        </p>

        <div className="mt-5 space-y-3">
          {initialChildren.map((child) => {
            const pin = pinValues[child.id] ?? child.pin ?? null;

            return (
              <div
                key={child.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-border/70 bg-surface-muted/60 p-4"
              >
                <div>
                  <p className="font-extrabold text-ink">{child.name}</p>
                  <p className="mt-1 text-sm text-ink-muted">
                    PIN для входа:{" "}
                    <span className="font-heading text-base font-extrabold tracking-[0.18em] text-ink">
                      {pin ?? "не задан"}
                    </span>
                  </p>
                  <p className="mt-1 text-sm text-ink-muted">
                    Сбросить звёзды и историю ответов
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    loading={pinResetting === child.id}
                    onClick={() =>
                      handlePinReset(child.id, child.name)
                    }
                  >
                    Сбросить PIN
                  </Button>

                  {pendingReset === child.id ? (
                    <>
                      <Button
                        size="sm"
                        onClick={() =>
                          handleReset(child.id, child.name)
                        }
                      >
                        Точно сбросить
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setPendingReset(null)}
                      >
                        Отмена
                      </Button>
                    </>
                  ) : (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setPendingReset(child.id)}
                    >
                      Сбросить
                    </Button>
                  )}
                </div>
              </div>
            );
          })}

          {initialChildren.length === 0 ? (
            <p className="rounded-control border border-dashed border-border bg-surface-muted/40 p-4 text-sm text-ink-muted">
              Профилей детей пока нет. Добавьте их на странице
              онбординга.
            </p>
          ) : null}
        </div>

        <p
          aria-live="polite"
          className={cn(
            "mt-4 min-h-5 text-sm font-semibold",
            pinError ? "text-error-text" : "text-success-text",
          )}
        >
          {pinError || pinMessage || notice}
        </p>
      </Card>
    </div>
  );
}
