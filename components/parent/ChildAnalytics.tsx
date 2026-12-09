"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card } from "@/components/ui/Card";
import { buttonVariants } from "@/components/ui/button-styles";
import { cn } from "@/lib/utils";

interface IslandAnalytics {
  multiplier: number;
  stars: number;
  accuracy: number;
  attempts: number;
}

interface MistakeAnalytics {
  example: string;
  wrongAnswer: number | null;
  count: number;
  correctAnswer: number;
}

interface DailyActivity {
  date: string;
  minutes: number;
  correct: number;
  wrong: number;
}

interface AnalyticsData {
  childName: string;
  totalSessions: number;
  totalMinutes: number;
  last7DaysMinutes: number;
  last30DaysMinutes: number;
  islands: IslandAnalytics[];
  topMistakes: MistakeAnalytics[];
  dailyActivity: DailyActivity[];
}

interface ChildAnalyticsProps {
  childId: string;
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} мин`;

  return `${Math.floor(minutes / 60)} ч ${minutes % 60} мин`;
}

function formatChartDate(value: string): string {
  // YYYY-MM-DD → DD.MM
  return `${value.slice(8, 10)}.${value.slice(5, 7)}`;
}

function mistakesWord(count: number): string {
  if (count === 1) return "ошибка";
  if (count < 5) return "ошибки";
  return "ошибок";
}

const STAT_CARDS = [
  {
    label: "Всего в приложении",
    tone: "from-purple-500 to-purple-700",
  },
  {
    label: "За последние 7 дней",
    tone: "from-pink-500 to-pink-700",
  },
  {
    label: "Всего сессий",
    tone: "from-yellow-500 to-orange-500",
  },
] as const;

export function ChildAnalytics({ childId }: ChildAnalyticsProps) {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadAnalytics() {
      setLoading(true);
      setError(false);

      try {
        const response = await fetch(`/api/analytics/${childId}`, {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(
            `Analytics request failed with status ${response.status}`,
          );
        }

        const payload: unknown = await response.json();

        if (!payload || typeof payload !== "object") {
          throw new Error("Unexpected analytics response");
        }

        setData(payload as AnalyticsData);
      } catch (err) {
        if (controller.signal.aborted) return;

        console.error("Error loading analytics:", err);
        setData(null);
        setError(true);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadAnalytics();

    return () => controller.abort();
  }, [childId]);

  if (loading) {
    return (
      <Card padding="lg" className="text-center">
        <p aria-busy="true" className="text-lg font-bold text-ink-muted">
          Загрузка аналитики…
        </p>
        <div className="mx-auto mt-4 h-3 w-40 animate-pulse rounded-pill bg-primary-soft" />
      </Card>
    );
  }

  if (error || !data) {
    return (
      <Card padding="lg" className="text-center">
        <p className="font-heading text-xl font-bold text-ink">
          Не удалось загрузить аналитику
        </p>
        <p className="mt-2 text-sm text-ink-muted">
          Попробуйте обновить страницу или вернуться в кабинет.
        </p>
        <Link
          href="/parent"
          className={buttonVariants({
            variant: "secondary",
            size: "sm",
            className: "mt-5",
          })}
        >
          ← В родительский кабинет
        </Link>
      </Card>
    );
  }

  const hasActivity = data.dailyActivity.some(
    (day) => day.minutes > 0,
  );

  const statValues = [
    formatDuration(data.totalMinutes),
    `${data.last7DaysMinutes} мин`,
    data.totalSessions,
  ] as const;

  const statHints = [
    `${data.last30DaysMinutes} мин за 30 дней`,
    "Активное время",
    "Заходов на карту",
  ] as const;

  return (
    <div>
      <Link
        href="/parent"
        className="inline-flex items-center gap-2 font-extrabold text-primary-active transition-colors duration-base hover:text-primary"
      >
        <span aria-hidden="true">←</span>
        Назад в кабинет
      </Link>

      <div className="mt-5 max-w-2xl">
        <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-primary-active">
          Родительская аналитика
        </p>
        <h1 className="mt-2 text-h1">
          Аналитика: {data.childName}
        </h1>
        <p className="mt-3 text-lg text-ink-muted">
          Подробная статистика обучения: время, точность и ошибки.
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {STAT_CARDS.map((card, index) => (
          <div
            key={card.label}
            className={cn(
              "rounded-card bg-gradient-to-br p-6 text-white shadow-card",
              card.tone,
            )}
          >
            <p className="text-sm font-semibold text-white/80">
              {card.label}
            </p>
            <p className="mt-2 font-heading text-3xl font-extrabold">
              {statValues[index]}
            </p>
            <p className="mt-1 text-sm text-white/70">
              {statHints[index]}
            </p>
          </div>
        ))}
      </div>

      <Card
        padding="lg"
        className="mt-8 border-purple-200 bg-gradient-to-br from-white to-purple-50"
      >
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 className="text-h2">Активность за последние 30 дней</h2>
          <p className="text-sm font-semibold text-ink-muted">
            Всего: {data.last30DaysMinutes} мин
          </p>
        </div>

        {hasActivity ? (
          <div className="mt-5 h-[260px] w-full">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={data.dailyActivity}
                  margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#E5E7EB"
                  />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 12 }}
                    tickFormatter={formatChartDate}
                    minTickGap={24}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 12 }}
                    width={40}
                  />
                  <Tooltip
                    formatter={(value) => [
                      `${String(value)} мин`,
                      "Время",
                    ]}
                    labelFormatter={(label) =>
                      formatChartDate(String(label))
                    }
                  />
                  <Line
                    type="monotone"
                    dataKey="minutes"
                    name="Минуты"
                    stroke="#6C5CE7"
                    strokeWidth={3}
                    dot={{ r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : null}
          </div>
        ) : (
          <p className="py-12 text-center text-ink-muted">
            Пока нет данных об активности. Зайдите на карту ребёнка
            и позанимайтесь несколько минут.
          </p>
        )}
      </Card>

      <Card
        padding="lg"
        className="mt-8 border-purple-200 bg-gradient-to-br from-white to-purple-50"
      >
        <h2 className="text-h2">Прогресс по островам</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Точность считается по освоенным примерам и ошибкам.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
          {data.islands.map((island) => (
            <div
              key={island.multiplier}
              className="rounded-2xl border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50 p-4"
            >
              <div className="font-heading text-2xl font-extrabold text-purple-700">
                ×{island.multiplier}
              </div>
              <p className="mt-1 text-sm text-ink-muted">
                Точность:{" "}
                <span className="font-bold text-ink">
                  {island.accuracy}%
                </span>
              </p>
              <p className="text-sm text-ink-muted">
                Попыток:{" "}
                <span className="font-bold text-ink">
                  {island.attempts}
                </span>
              </p>
              <p
                className="mt-2 text-xl"
                aria-label={`${island.stars} из 3 звёзд`}
              >
                {"⭐".repeat(island.stars)}
                {"☆".repeat(3 - island.stars)}
              </p>
            </div>
          ))}
        </div>
      </Card>

      <Card
        padding="lg"
        className="mt-8 border-red-200 bg-gradient-to-br from-white to-red-50"
      >
        <h2 className="text-h2 text-red-700">
          🔴 Топ ошибок — над чем поработать
        </h2>

        {data.topMistakes.length > 0 ? (
          <div className="mt-4 space-y-3">
            {data.topMistakes.map((mistake) => (
              <div
                key={`${mistake.example}-${mistake.correctAnswer}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-red-200 bg-red-50 p-4"
              >
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="font-heading text-xl font-extrabold text-ink">
                    {mistake.example}
                  </span>
                  <span className="text-ink-muted">=</span>
                  <span className="font-bold text-red-600 line-through">
                    {mistake.wrongAnswer ?? "—"}
                  </span>
                  <span className="text-ink-muted">→</span>
                  <span className="font-bold text-success-text">
                    {mistake.correctAnswer}
                  </span>
                </div>
                <span className="rounded-pill bg-red-200 px-3 py-1 text-sm font-bold text-red-800">
                  {mistake.count} {mistakesWord(mistake.count)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-8 text-center text-ink-muted">
            Отлично! Ошибок пока нет 🎉
          </p>
        )}
      </Card>
    </div>
  );
}
