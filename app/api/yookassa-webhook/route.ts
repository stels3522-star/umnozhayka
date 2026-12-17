import { NextResponse } from "next/server";

import {
  isValidEmail,
  PAYMENT_CURRENCY,
  resolvePaidPlan,
} from "@/lib/payment";
import {
  activatePaidSubscription,
  getYooKassa,
} from "@/lib/payment-server";

export const runtime = "nodejs";

interface YooKassaNotification {
  type?: string;
  event?: string;
  object?: {
    id?: string;
    status?: string;
    paid?: boolean;
    amount?: { value?: string; currency?: string };
    metadata?: Record<string, string>;
  };
}

const COZY_WEBHOOK_URL =
  process.env.COZY_WEBHOOK_URL?.trim() ||
  "https://darkzone35.ru/api/yookassa-webhook";

/**
 * Общий магазин ЮKassa с cozy-recipes, а в личном кабинете можно
 * указать только один URL уведомлений. Поэтому неподписанные на
 * «Умножай-ку» платежи пересылаем в cozy-recipes без изменений:
 * он сам перепроверит платёж и начислит свою подписку.
 */
async function forwardToCozy(rawBody: string) {
  try {
    const response = await fetch(COZY_WEBHOOK_URL, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-forwarded-by": "umnozhayka",
      },
      body: rawBody,
      cache: "no-store",
    });

    if (!response.ok) {
      console.error(
        "[yookassa] cozy-recipes отклонил пересланное уведомление",
        response.status,
      );
      return NextResponse.json(
        { error: "Не удалось передать уведомление в cozy-recipes" },
        { status: 500 },
      );
    }

    return NextResponse.json({ ok: true, forwarded: true });
  } catch (error) {
    console.error(
      "[yookassa] Не удалось переслать уведомление в cozy-recipes",
      error,
    );
    return NextResponse.json(
      { error: "Не удалось передать уведомление в cozy-recipes" },
      { status: 500 },
    );
  }
}

/**
 * HTTP-уведомление ЮKassa.
 *
 * Телу запроса не доверяем: платёж обязательно перепроверяется через
 * API магазина, затем проверяются сумма, валюта и email из metadata.
 * Подписка активируется только для платежа «Умножай-ки».
 */
export async function POST(request: Request) {
  const rawBody = await request.text();

  let body: YooKassaNotification | null = null;

  try {
    const parsed: unknown = JSON.parse(rawBody);

    if (parsed && typeof parsed === "object") {
      body = parsed as YooKassaNotification;
    }
  } catch {
    return NextResponse.json(
      { error: "Некорректное уведомление" },
      { status: 400 },
    );
  }

  if (!body || body.type !== "notification") {
    return NextResponse.json(
      { error: "Некорректное уведомление" },
      { status: 400 },
    );
  }

  const notificationPayment = body.object;
  const paymentId = notificationPayment?.id;

  if (!paymentId) {
    return NextResponse.json(
      { error: "В уведомлении нет id платежа" },
      { status: 400 },
    );
  }

  // Остальные события подтверждаем, но ничего не начисляем.
  if (
    body.event !== "payment.succeeded" ||
    notificationPayment.status !== "succeeded"
  ) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const yooKassa = getYooKassa();

  if (!yooKassa) {
    console.error("[yookassa] Вебхук: не настроены ключи магазина");
    return NextResponse.json(
      { error: "Платежи не настроены" },
      { status: 503 },
    );
  }

  let verified;

  try {
    verified = await yooKassa.getPayment(paymentId);
  } catch (error) {
    console.error(
      "[yookassa] Вебхук: не удалось перепроверить платёж",
      paymentId,
      error,
    );
    // 500 — ЮKassa повторит уведомление позже.
    return NextResponse.json(
      { error: "Не удалось перепроверить платёж" },
      { status: 500 },
    );
  }

  if (verified.status !== "succeeded" || verified.paid === false) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const metadata: Record<string, string> = verified.metadata ?? {};

  if (metadata.product?.trim() !== "umnozhayka") {
    return forwardToCozy(rawBody);
  }

  const email = metadata.email?.trim().toLowerCase() ?? "";

  if (!isValidEmail(email)) {
    console.error("[yookassa] Вебхук: в платеже нет корректного email", paymentId);
    return NextResponse.json(
      { error: "В платеже нет корректного email" },
      { status: 400 },
    );
  }

  const amountValue = Number(verified.amount?.value);

  if (verified.amount?.currency !== PAYMENT_CURRENCY) {
    console.error(
      "[yookassa] Вебхук: неожиданная валюта платежа",
      paymentId,
      verified.amount,
    );
    return NextResponse.json({ ok: true, ignored: true });
  }

  const plan = resolvePaidPlan({
    metadataPlan: metadata.subscription_type,
    amountValue,
  });

  if (!plan) {
    console.error(
      "[yookassa] Вебхук: неожиданная сумма или тариф платежа",
      paymentId,
      verified.amount,
      metadata.subscription_type,
    );
    return NextResponse.json({ ok: true, ignored: true });
  }

  try {
    const result = await activatePaidSubscription({
      email,
      paymentId,
      plan,
    });

    if (!result.parentId) {
      console.error(
        "[yookassa] Вебхук: родитель с email из платежа не найден",
        email,
        paymentId,
      );
      // 500 — оставляем попытки, чтобы не потерять оплату.
      return NextResponse.json(
        { error: "Родитель с таким email не найден" },
        { status: 500 },
      );
    }

    return NextResponse.json({
      ok: true,
      activated: result.activated,
      duplicate: result.duplicate,
    });
  } catch (error) {
    console.error(
      "[yookassa] Вебхук: не удалось активировать подписку",
      email,
      error,
    );
    return NextResponse.json(
      { error: "Не удалось сохранить подписку" },
      { status: 500 },
    );
  }
}
