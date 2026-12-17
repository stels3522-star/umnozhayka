"use client";

import Link from "next/link";

import { StarRating } from "@/components/game/StarRating";
import { Card } from "@/components/ui/Card";
import { buttonVariants } from "@/components/ui/button-styles";
import {
  toChildProfile,
  type ChildSummary,
} from "@/lib/children";
import { MONTHLY_PLAN, YEARLY_PLAN } from "@/lib/plans";
import { useProgressStore } from "@/lib/store";
import {
  getSubscriptionPlanLabel,
  getSubscriptionPlanName,
  isSubscriptionActive,
  type SubscriptionInfo,
} from "@/lib/subscription";
import {
  MULTIPLIERS,
  cn,
  createEmptyChildProgress,
  createEmptyMultiplierProgress,
  formatLastActive,
  getChildStats,
  getOverallStats,
} from "@/lib/utils";
import { accentStyles } from "@/lib/utils/accent";
import type { ChildProfile } from "@/types";

const TONE_STYLES = {
  primary: "bg-primary-soft",
  secondary: "bg-secondary-soft",
  success: "bg-success-soft",
  surface: "bg-surface-muted",
} as const;

interface StatTileProps {
  label: string;
  value: string | number;
  hint: string;
  tone: keyof typeof TONE_STYLES;
}

function StatTile({ label, value, hint, tone }: StatTileProps) {
  return (
    <div className={cn("rounded-card border border-border/60 p-5", TONE_STYLES[tone])}>
      <p className="text-caption font-bold uppercase tracking-[0.12em] text-ink-muted">
        {label}
      </p>
      <p className="mt-2 font-heading text-3xl font-extrabold leading-none text-ink">
        {value}
      </p>
      <p className="mt-2 text-sm text-ink-muted">{hint}</p>
    </div>
  );
}

function ChildProgressCard({ child }: { child: ChildProfile }) {
  const progress =
    useProgressStore((state) => state.children[child.id]) ??
    createEmptyChildProgress(child.id);
  const stats = getChildStats(progress);
  const palette = accentStyles[child.accent];

  return (
    <Card padding="md" className="border-border/70">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className={cn(
              "grid h-12 w-12 place-items-center rounded-2xl font-heading text-xl font-extrabold",
              palette.soft,
              palette.text,
            )}
          >
            {child.name.slice(0, 1)}
          </span>
          <div>
            <h3 className="font-heading text-xl font-bold text-ink">
              {child.name}
            </h3>
            <p className="text-sm text-ink-muted">
              {child.grade} · последнее занятие:{" "}
              {formatLastActive(progress.lastActiveAt)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="text-right">
            <p className="text-caption font-bold text-ink-muted">
              Звёзды
            </p>
            <p className="font-heading text-xl font-extrabold text-ink">
              {stats.totalStars}
            </p>
          </div>
          <Link
            href={`/parent/analytics/${child.id}`}
            className={buttonVariants({
              size: "sm",
              className:
                "bg-primary-soft text-primary-active shadow-none hover:bg-primary/15 active:bg-primary/20",
            })}
          >
            📊 Аналитика
          </Link>
          <Link
            href={`/child/${child.id}`}
            className={buttonVariants({ size: "sm" })}
          >
            Открыть карту
          </Link>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-ink-muted">
        <p>
          Точность{" "}
          <span className="font-extrabold text-ink">
            {stats.answered > 0 ? `${stats.accuracy}%` : "—"}
          </span>{" "}
          · освоено{" "}
          <span className="font-extrabold text-ink">
            {stats.mastered} из 10
          </span>{" "}
          островов
        </p>
        <StarRating
          value={Math.min(3, Math.ceil(stats.totalStars / 10))}
          size="sm"
        />
      </div>

      <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-10">
        {MULTIPLIERS.map((multiplier) => {
          const island =
            progress.multipliers[multiplier] ??
            createEmptyMultiplierProgress(multiplier);

          return (
            <div
              key={multiplier}
              className={cn(
                "rounded-control border p-2 text-center",
                island.mastered
                  ? "border-success/40 bg-success-soft"
                  : island.stars > 0
                    ? "border-secondary/50 bg-secondary-soft"
                    : "border-border bg-surface-muted",
              )}
            >
              <p className="text-xs font-extrabold text-ink-muted">
                ×{multiplier}
              </p>
              <p className="mt-0.5 font-heading text-base font-extrabold text-ink">
                {island.stars > 0 ? `${island.stars}★` : "—"}
              </p>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

interface ParentDashboardProps {
  initialChildren: ChildSummary[];
  subscription: SubscriptionInfo | null;
}

export function ParentDashboard({
  initialChildren,
  subscription,
}: ParentDashboardProps) {
  const progressByChild = useProgressStore((state) => state.children);
  const childrenProgress = Object.fromEntries(
    initialChildren.map((child) => [
      child.id,
      progressByChild[child.id] ?? createEmptyChildProgress(child.id),
    ]),
  );
  const overall = getOverallStats(childrenProgress);
  const subscriptionActive = isSubscriptionActive(subscription);
  const currentPlan = subscription?.plan ?? "yearly";
  const currentPlanDetails =
    currentPlan === "monthly" ? MONTHLY_PLAN : YEARLY_PLAN;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-primary-active">
            Родительский кабинет
          </p>
          <h1 className="mt-2 text-h1">Прогресс семьи</h1>
          <p className="mt-3 text-lg text-ink-muted">
            Короткая сводка по детям: звёзды, освоенные острова и
            точность ответов.
          </p>
        </div>
        <Link
          href="/parent/settings"
          className={buttonVariants({ variant: "secondary" })}
        >
          Настройки
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile
          label="Звёзды"
          value={overall.totalStars}
          hint="Собраны всеми детьми"
          tone="secondary"
        />
        <StatTile
          label="Освоено"
          value={`${overall.mastered}/${initialChildren.length * 10}`}
          hint="Островов с тремя звёздами"
          tone="success"
        />
        <StatTile
          label="Точность"
          value={overall.answered > 0 ? `${overall.accuracy}%` : "—"}
          hint={`${overall.answered} ответов всего`}
          tone="primary"
        />
        <StatTile
          label="Тариф"
          value={
            subscriptionActive
              ? getSubscriptionPlanLabel(currentPlan)
              : "Бесплатный"
          }
          hint={
            subscriptionActive
              ? getSubscriptionPlanName(currentPlan)
              : "×2–×3 бесплатно"
          }
          tone="surface"
        />
      </div>

      <Card
        padding="md"
        className="mt-6 border-primary/20 bg-primary-soft/40"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-caption font-bold uppercase tracking-[0.12em] text-ink-muted">
              Подписка
            </p>
            <p className="mt-1 font-heading text-xl font-bold text-ink">
              {subscriptionActive
                ? `${getSubscriptionPlanName(currentPlan)} · ${currentPlanDetails.price}`
                : "Выберите удобный тариф"}
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              {subscriptionActive
                ? "Продлить или сменить тариф можно в настройках."
                : `${MONTHLY_PLAN.price} в месяц или ${YEARLY_PLAN.price} в год на всю семью.`}
            </p>
          </div>
          <Link
            href="/parent/settings#plans"
            className={buttonVariants({ size: "sm" })}
          >
            {subscriptionActive ? "Продлить" : "Выбрать тариф"}
          </Link>
        </div>
      </Card>

      <section aria-labelledby="children-title" className="mt-10">
        <h2 id="children-title" className="text-h2">
          Дети
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Нажмите «Открыть карту», чтобы посмотреть острова глазами
          ребёнка.
        </p>

        <div className="mt-5 space-y-5">
          {initialChildren.map((child, index) => (
            <article key={child.id}>
              <ChildProgressCard child={toChildProfile(child, index)} />
            </article>
          ))}

          {initialChildren.length === 0 ? (
            <Card className="border-dashed border-primary/30 bg-primary-soft/40 text-center">
              <p className="font-heading text-xl font-bold text-ink">
                Пока нет профилей детей
              </p>
              <p className="mt-2 text-sm text-ink-muted">
                Добавьте первый профиль, чтобы видеть прогресс ребёнка.
              </p>
              <Link
                href="/onboarding"
                className={buttonVariants({
                  variant: "secondary",
                  className: "mt-5",
                })}
              >
                Добавить ребёнка
              </Link>
            </Card>
          ) : null}
        </div>
      </section>

      <p className="mt-8 rounded-control border border-border/70 bg-surface-muted/60 p-4 text-sm text-ink-muted">
        Прогресс и настройки хранятся в этом браузере, профили
        детей — в базе приложения.
      </p>
    </div>
  );
}
