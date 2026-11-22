import type { SubscriptionPlanInfo } from "@/types";

/** Тарифы семьи. В демо-версии выбор сохраняется локально. */
export const PLANS: readonly SubscriptionPlanInfo[] = [
  {
    id: "free",
    name: "Старт",
    price: "0 ₽",
    period: "навсегда",
    description: "Попробовать острова и познакомиться с Алёной.",
    features: [
      "Один профиль ребёнка",
      "Все 10 островов умножения",
      "Уроки и битвы с боссом",
      "Звёзды и карта прогресса",
    ],
  },
  {
    id: "family",
    name: "Семья",
    price: "299 ₽",
    period: "в месяц",
    description: "Для братьев и сестёр — у каждого свой прогресс.",
    features: [
      "До 4 профилей детей",
      "Все острова и битвы",
      "Еженедельный отчёт родителю",
      "Гибкая ежедневная цель",
      "Без рекламы",
    ],
    recommended: true,
  },
  {
    id: "premium",
    name: "Премиум",
    price: "499 ₽",
    period: "в месяц",
    description: "Максимум практики и подробная аналитика.",
    features: [
      "Всё из плана «Семья»",
      "Расширенная статистика ошибок",
      "Индивидуальные тренировки",
      "Экспорт прогресса",
      "Приоритетная поддержка",
    ],
  },
] as const;

export function getPlanInfo(planId: string): SubscriptionPlanInfo {
  return PLANS.find((plan) => plan.id === planId) ?? PLANS[0];
}
