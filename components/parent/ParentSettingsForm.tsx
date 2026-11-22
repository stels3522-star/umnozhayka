"use client";

import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { buttonVariants } from "@/components/ui/button-styles";
import { CHILDREN } from "@/lib/children";
import { PLANS } from "@/lib/plans";
import { useProgressStore, useSettingsStore } from "@/lib/store";
import { isSupabaseConfigured } from "@/lib/supabase";
import { cn } from "@/lib/utils";

const GOAL_OPTIONS = [10, 15, 20, 30] as const;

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
          "relative mt-1 h-8 w-14 shrink-0 rounded-pill transition-colors duration-base ease-out-soft",
          "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30",
          checked ? "bg-primary" : "bg-border",
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "absolute left-1 top-1 h-6 w-6 rounded-full bg-white shadow-soft transition-transform duration-base ease-out-soft",
            checked ? "translate-x-6" : "translate-x-0",
          )}
        />
      </button>
    </div>
  );
}

export function ParentSettingsForm() {
  const dailyGoalMinutes = useSettingsStore(
    (state) => state.dailyGoalMinutes,
  );
  const soundEnabled = useSettingsStore(
    (state) => state.soundEnabled,
  );
  const emailReports = useSettingsStore(
    (state) => state.emailReports,
  );
  const plan = useSettingsStore((state) => state.plan);
  const setDailyGoal = useSettingsStore((state) => state.setDailyGoal);
  const setSoundEnabled = useSettingsStore(
    (state) => state.setSoundEnabled,
  );
  const setEmailReports = useSettingsStore(
    (state) => state.setEmailReports,
  );
  const setPlan = useSettingsStore((state) => state.setPlan);
  const resetChildProgress = useProgressStore(
    (state) => state.resetChildProgress,
  );

  const [pendingReset, setPendingReset] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const configured = isSupabaseConfigured();

  function handleReset(childId: string, childName: string) {
    resetChildProgress(childId);
    setPendingReset(null);
    setNotice(`Прогресс ${childName} сброшен. Можно начинать заново.`);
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
            Цель на день, уведомления, тариф и управление прогрессом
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
                  "min-h-touch rounded-pill border-2 px-5 font-extrabold",
                  "transition-colors duration-base ease-out-soft",
                  "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30",
                  selected
                    ? "border-primary bg-primary text-white"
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
            onChange={setSoundEnabled}
          />
          <SettingSwitch
            label="Отчёт на почту"
            description="Короткая сводка успехов ребёнка раз в неделю."
            checked={emailReports}
            onChange={setEmailReports}
          />
        </div>
      </Card>

      <section
        id="plans"
        aria-labelledby="plans-title"
        className="mt-8 scroll-mt-24"
      >
        <h2 id="plans-title" className="text-h2">
          Подписка
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          В демо-версии выбор тарифа сохраняется на этом устройстве
          и ни к чему не обязывает.
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {PLANS.map((planOption) => {
            const selected = plan === planOption.id;

            return (
              <div
                key={planOption.id}
                className={cn(
                  "relative flex flex-col rounded-card border-2 p-5",
                  selected
                    ? "border-primary bg-primary-soft/40"
                    : "border-border bg-surface",
                )}
              >
                {planOption.recommended ? (
                  <span className="absolute -top-3 left-4 rounded-pill bg-secondary px-3 py-1 text-xs font-extrabold text-ink shadow-soft">
                    Выбор семей
                  </span>
                ) : null}

                <p className="font-heading text-lg font-bold text-ink">
                  {planOption.name}
                </p>
                <p className="mt-2">
                  <span className="font-heading text-3xl font-extrabold text-ink">
                    {planOption.price}
                  </span>{" "}
                  <span className="text-sm text-ink-muted">
                    / {planOption.period}
                  </span>
                </p>
                <p className="mt-2 text-sm text-ink-muted">
                  {planOption.description}
                </p>

                <ul className="mt-4 flex-1 space-y-2 text-sm text-ink">
                  {planOption.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2"
                    >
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

                <Button
                  variant={selected ? "success" : "secondary"}
                  fullWidth
                  className="mt-5"
                  aria-pressed={selected}
                  onClick={() => setPlan(planOption.id)}
                >
                  {selected ? "Текущий план" : "Выбрать"}
                </Button>
              </div>
            );
          })}
        </div>
      </section>

      <Card padding="lg" className="mt-8">
        <h2 className="text-h3">Данные и прогресс</h2>
        <p className="mt-1 text-sm text-ink-muted">
          {configured
            ? "Supabase подключён. Аккаунты и профили можно синхронизировать с облаком."
            : "Демо-режим: данные хранятся в localStorage браузера. Подключите Supabase в .env.local, чтобы включить аккаунты."}
        </p>

        <div className="mt-5 space-y-3">
          {CHILDREN.map((child) => (
            <div
              key={child.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-border/70 bg-surface-muted/60 p-4"
            >
              <div>
                <p className="font-extrabold text-ink">{child.name}</p>
                <p className="text-sm text-ink-muted">
                  Сбросить звёзды и историю ответов
                </p>
              </div>

              {pendingReset === child.id ? (
                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    onClick={() => handleReset(child.id, child.name)}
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
                </div>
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
          ))}
        </div>

        <p
          aria-live="polite"
          className="mt-4 min-h-5 text-sm font-semibold text-success-text"
        >
          {notice}
        </p>
      </Card>
    </div>
  );
}
