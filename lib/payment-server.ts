import YooKassa from "yookassa";

import {
  isValidEmail,
  PAYMENT_CURRENCY,
  resolvePaidPlan,
} from "@/lib/payment";
import { prisma } from "@/lib/prisma";
import {
  DEFAULT_SUBSCRIPTION_PLAN,
  getSubscriptionDays,
  type SubscriptionPlan,
} from "@/lib/subscription";

const DAY_MS = 24 * 60 * 60 * 1000;

export interface ActivateSubscriptionResult {
  parentId: string | null;
  activated: boolean;
  duplicate: boolean;
}

export type PaymentVerification =
  | {
      state: "succeeded";
      activated: boolean;
      duplicate: boolean;
    }
  | { state: "pending"; status: string }
  | {
      state: "ignored";
      reason:
        | "not_ours"
        | "invalid_email"
        | "invalid_amount"
        | "email_mismatch"
        | "parent_not_found";
    }
  | { state: "error" };

/**
 * Клиент ЮKassa с общими ключами магазина. Секреты не логируем.
 * Возвращает null, если переменные окружения ещё не настроены.
 */
export function getYooKassa() {
  const shopId = process.env.YOOKASSA_SHOP_ID?.trim();
  const secretKey = process.env.YOOKASSA_SECRET_KEY?.trim();

  if (!shopId || !secretKey) {
    return null;
  }

  return new YooKassa({ shopId, secretKey });
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2002"
  );
}

/**
 * Активирует подписку родителя по подтверждённому платежу.
 *
 * Идемпотентность: id платежа сохраняется в parents.subscription_payment_id.
 * Повторный вебхук с тем же id не продлевает подписку ещё раз.
 */
export async function activatePaidSubscription({
  email,
  paymentId,
  plan = DEFAULT_SUBSCRIPTION_PLAN,
}: {
  email: string;
  paymentId: string;
  plan?: SubscriptionPlan;
}): Promise<ActivateSubscriptionResult> {
  const parent = await prisma.parent.findUnique({
    where: { email },
    select: { id: true, subscriptionPaymentId: true },
  });

  if (!parent) {
    return { parentId: null, activated: false, duplicate: false };
  }

  if (parent.subscriptionPaymentId === paymentId) {
    return { parentId: parent.id, activated: false, duplicate: true };
  }

  const subscriptionExpiresAt = new Date(
    Date.now() + getSubscriptionDays(plan) * DAY_MS,
  );

  try {
    await prisma.parent.update({
      where: { id: parent.id },
      data: {
        subscriptionStatus: "active",
        subscriptionExpiresAt,
        subscriptionPlan: plan,
        subscriptionPaymentId: paymentId,
      },
    });
  } catch (error) {
    // Параллельный вебхук уже записал этот платёж.
    if (isUniqueConstraintError(error)) {
      return { parentId: parent.id, activated: false, duplicate: true };
    }

    throw error;
  }

  return { parentId: parent.id, activated: true, duplicate: false };
}

/**
 * Перепроверяет платёж через API ЮKassa и активирует подписку.
 * Используется страницей успеха как страховка, если вебхук задержался.
 */
export async function verifyPaymentAndActivate(
  paymentId: string,
  expectedEmail?: string,
): Promise<PaymentVerification> {
  const yooKassa = getYooKassa();

  if (!yooKassa) {
    return { state: "error" };
  }

  let verified;

  try {
    verified = await yooKassa.getPayment(paymentId);
  } catch (error) {
    console.error("[yookassa] Не удалось перепроверить платёж", paymentId, error);
    return { state: "error" };
  }

  if (verified.status !== "succeeded" || verified.paid === false) {
    return {
      state: "pending",
      status:
        typeof verified.status === "string" ? verified.status : "unknown",
    };
  }

  const metadata: Record<string, string> = verified.metadata ?? {};

  if (metadata.product?.trim() !== "umnozhayka") {
    return { state: "ignored", reason: "not_ours" };
  }

  const email = metadata.email?.trim().toLowerCase() ?? "";

  if (!isValidEmail(email)) {
    return { state: "ignored", reason: "invalid_email" };
  }

  if (expectedEmail && email !== expectedEmail.trim().toLowerCase()) {
    return { state: "ignored", reason: "email_mismatch" };
  }

  const amountValue = Number(verified.amount?.value);

  if (verified.amount?.currency !== PAYMENT_CURRENCY) {
    console.error(
      "[yookassa] Неожиданная валюта платежа",
      paymentId,
      verified.amount,
    );
    return { state: "ignored", reason: "invalid_amount" };
  }

  const plan = resolvePaidPlan({
    metadataPlan: metadata.subscription_type,
    amountValue,
  });

  if (!plan) {
    console.error(
      "[yookassa] Неожиданная сумма или тариф платежа",
      paymentId,
      verified.amount,
      metadata.subscription_type,
    );
    return { state: "ignored", reason: "invalid_amount" };
  }

  const result = await activatePaidSubscription({
    email,
    paymentId,
    plan,
  });

  if (!result.parentId) {
    return { state: "ignored", reason: "parent_not_found" };
  }

  return {
    state: "succeeded",
    activated: result.activated,
    duplicate: result.duplicate,
  };
}
