import { MAX_CHILDREN } from "@/lib/family";
import type { SubscriptionPlan } from "@/lib/subscription";

export interface PlanDetails {
  id: SubscriptionPlan;
  /** Короткое название для карточки тарифа. */
  title: string;
  name: string;
  price: string;
  period: string;
  monthlyPrice: string;
  description: string;
  features: readonly string[];
  /** Пояснение под списком возможностей. */
  note: string;
  /** Сумма для POST /api/create-payment в копейках. */
  amountKopecks: number;
  cta: string;
  badge?: string;
  highlighted?: boolean;
}

const FAMILY_FEATURE = `Семья до ${MAX_CHILDREN} детей`;

/**
 * Месячный тариф — входной вариант. Годовой остаётся основным:
 * он выделен на странице и выгоднее в пересчёте на месяц.
 */
export const MONTHLY_PLAN = {
  id: "monthly",
  title: "Месяц",
  name: "Месячная подписка",
  price: "149 ₽",
  period: "в месяц",
  monthlyPrice: "= 1788 ₽/год",
  description:
    "Все острова, отчёты родителю и семейный доступ на 30 дней.",
  features: [
    "30 дней доступа",
    "Все острова",
    "Отчёты родителю",
    FAMILY_FEATURE,
  ],
  note: "= 1788 ₽/год",
  amountKopecks: 14900,
  cta: "Выбрать месяц",
} as const satisfies PlanDetails;

export const YEARLY_PLAN = {
  id: "yearly",
  title: "Год",
  name: "Годовая подписка",
  price: "990 ₽",
  period: "в год",
  monthlyPrice: "≈ 82 ₽ в месяц",
  description:
    "Острова ×4–×9, занятия с Алёной и родительская аналитика на целый год.",
  features: [
    "365 дней доступа",
    "Все острова",
    "Отчёты родителю",
    FAMILY_FEATURE,
  ],
  note: "= 82 ₽/мес • Экономия 45%",
  amountKopecks: 99000,
  cta: "Выбрать год",
  badge: "⭐ ВЫГОДНО",
  highlighted: true,
} as const satisfies PlanDetails;
