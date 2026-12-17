"use client";

import Link from "next/link";
import { useState } from "react";

import { GameButton } from "@/components/GameButton";
import { Card } from "@/components/ui/Card";
import { MONTHLY_PLAN, YEARLY_PLAN, type PlanDetails } from "@/lib/plans";
import type { SubscriptionPlan } from "@/lib/subscription";
import { cn } from "@/lib/utils";

const PLANS: readonly PlanDetails[] = [MONTHLY_PLAN, YEARLY_PLAN];

interface PlanCardsProps {
  className?: string;
}

/**
 * Две карточки тарифов для лендинга и родительских настроек.
 * Годовой тариф выделен как основной, месячный работает якорем.
 */
export function PlanCards({ className }: PlanCardsProps) {
  const [loadingPlan, setLoadingPlan] = useState<SubscriptionPlan | null>(
    null,
  );
  const [error, setError] = useState("");
  const [loginRequired, setLoginRequired] = useState(false);
  const [notice, setNotice] = useState("");

  async function handlePayment(plan: PlanDetails) {
    setLoadingPlan(plan.id);
    setError("");
    setLoginRequired(false);
    setNotice("");

    try {
      const response = await fetch("/api/create-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: plan.amountKopecks }),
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
        setLoginRequired(response.status === 401);
        throw new Error(
          errorMessage ??
            `Не удалось перейти к оплате (код ${response.status}).`,
        );
      }

      setNotice("Переходим на безопасную страницу оплаты ЮKassa…");
      window.location.assign(confirmationUrl);
    } catch (paymentError) {
      setError(
        paymentError instanceof Error
          ? paymentError.message
          : "Не удалось перейти к оплате. Попробуйте ещё раз.",
      );
      setLoadingPlan(null);
    }
  }

  return (
    <div className={className}>
      <div className="grid gap-5 md:grid-cols-2">
        {PLANS.map((plan) => {
          const highlighted = plan.highlighted === true;

          return (
            <Card
              key={plan.id}
              padding="lg"
              className={cn(
                "relative flex h-full flex-col",
                highlighted
                  ? "border-2 border-primary-active bg-gradient-to-br from-primary-soft/60 via-surface to-secondary-soft/40 shadow-lifted"
                  : "border border-border/70",
              )}
            >
              {plan.badge ? (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-pill bg-secondary px-4 py-1.5 text-sm font-extrabold text-ink shadow-soft">
                  {plan.badge}
                </span>
              ) : null}

              <h3 className="font-heading text-2xl font-extrabold text-ink">
                {plan.title}
              </h3>
              <p className="mt-3">
                <span className="font-heading text-4xl font-extrabold text-ink">
                  {plan.price}
                </span>{" "}
                <span className="text-lg font-semibold text-ink-muted">
                  / {plan.period}
                </span>
              </p>

              <ul className="mt-6 space-y-3 text-sm text-ink">
                {plan.features.map((feature) => (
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

              <p
                className={cn(
                  "mt-5 text-sm font-semibold",
                  highlighted ? "text-success-text" : "text-ink-muted",
                )}
              >
                {plan.note}
              </p>

              <div className="mt-auto pt-6">
                <GameButton
                  variant={highlighted ? "primary" : "secondary"}
                  size={highlighted ? "lg" : "md"}
                  fullWidth
                  loading={loadingPlan === plan.id}
                  disabled={loadingPlan !== null && loadingPlan !== plan.id}
                  onClick={() => handlePayment(plan)}
                >
                  {plan.cta}
                </GameButton>
              </div>
            </Card>
          );
        })}
      </div>

      <div aria-live="polite" className="mt-4 min-h-6 text-sm font-semibold">
        {error ? (
          <p className="rounded-control bg-error-soft p-3 text-error-text">
            {error}{" "}
            {loginRequired ? (
              <Link
                href="/login"
                className="font-extrabold underline underline-offset-2"
              >
                Войти
              </Link>
            ) : null}
          </p>
        ) : notice ? (
          <p className="rounded-control bg-success-soft p-3 text-success-text">
            {notice}
          </p>
        ) : null}
      </div>

      <p className="mt-2 text-xs text-ink-muted">
        Оплата через ЮKassa. Чек придёт на email аккаунта.
      </p>
    </div>
  );
}
