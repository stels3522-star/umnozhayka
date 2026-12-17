import { NextResponse } from "next/server";

import { getParentIdFromCookies } from "@/lib/parent-auth";
import {
  getPaymentDescription,
  getPaymentPrice,
  getSiteUrl,
  isValidEmail,
  PAYMENT_COOKIE_MAX_AGE,
  PAYMENT_COOKIE_NAME,
  PAYMENT_CURRENCY,
  resolveRequestedPlan,
} from "@/lib/payment";
import { getYooKassa } from "@/lib/payment-server";
import { prisma } from "@/lib/prisma";
import { isUuid } from "@/lib/utils";

export const runtime = "nodejs";

interface CreatePaymentBody {
  amount?: unknown;
}

/**
 * Создаёт платёж ЮKassa на месячный или годовой тариф.
 *
 * Клиент присылает только amount в копейках: 14900 — месяц,
 * 99000 или пустое тело — год. Email и итоговая сумма берутся
 * на сервере, поэтому подменить цену или оплатить чужой аккаунт
 * нельзя.
 */
export async function POST(request: Request) {
  const parentId = await getParentIdFromCookies();

  if (!parentId || !isUuid(parentId)) {
    return NextResponse.json(
      {
        error:
          "Войдите в родительский кабинет по email, чтобы оформить подписку.",
      },
      { status: 401 },
    );
  }

  let body: CreatePaymentBody = {};

  try {
    const rawBody = await request.text();

    if (rawBody.trim()) {
      const parsed: unknown = JSON.parse(rawBody);

      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return NextResponse.json(
          { error: "Некорректный запрос." },
          { status: 400 },
        );
      }

      body = parsed as CreatePaymentBody;
    }
  } catch {
    return NextResponse.json(
      { error: "Некорректный запрос." },
      { status: 400 },
    );
  }

  const plan = resolveRequestedPlan(body.amount);

  if (!plan) {
    return NextResponse.json(
      { error: "Неизвестный тариф. Выберите месяц или год." },
      { status: 400 },
    );
  }

  let parent;

  try {
    parent = await prisma.parent.findUnique({
      where: { id: parentId },
      select: { id: true, email: true },
    });
  } catch (error) {
    console.error("[yookassa] Не удалось прочитать родителя", parentId, error);
    return NextResponse.json(
      { error: "Не удалось подготовить платёж. Попробуйте ещё раз." },
      { status: 500 },
    );
  }

  if (!parent) {
    return NextResponse.json(
      { error: "Аккаунт не найден. Войдите ещё раз." },
      { status: 401 },
    );
  }

  const email = parent.email.trim().toLowerCase();

  if (!isValidEmail(email)) {
    return NextResponse.json(
      { error: "В аккаунте указан некорректный email. Обратитесь в поддержку." },
      { status: 400 },
    );
  }

  const yooKassa = getYooKassa();

  if (!yooKassa) {
    console.error("[yookassa] Не настроены YOOKASSA_SHOP_ID/SECRET_KEY");
    return NextResponse.json(
      { error: "Платежи временно недоступны. Попробуйте позже." },
      { status: 503 },
    );
  }

  const amountValue = getPaymentPrice(plan).toFixed(2);
  const description = getPaymentDescription(plan);
  const siteUrl = getSiteUrl();

  try {
    const payment = await yooKassa.createPayment({
      amount: { value: amountValue, currency: PAYMENT_CURRENCY },
      capture: true,
      confirmation: {
        type: "redirect",
        return_url: `${siteUrl}/payment-success`,
      },
      description,
      // Чек по 54-ФЗ. Сумма позиции совпадает с суммой платежа.
      receipt: {
        customer: { email },
        items: [
          {
            description,
            quantity: 1,
            amount: { value: amountValue, currency: PAYMENT_CURRENCY },
            vat_code: 1,
            payment_subject: "service",
            payment_mode: "full_payment",
          },
        ],
      },
      metadata: {
        email,
        parent_id: parent.id,
        product: "umnozhayka",
        subscription_type: plan,
      },
    });

    const confirmationUrl = payment.confirmation?.confirmation_url;

    if (typeof confirmationUrl !== "string" || confirmationUrl.length === 0) {
      console.error("[yookassa] В ответе нет confirmation_url", payment.id);
      return NextResponse.json(
        { error: "ЮKassa не вернула ссылку на оплату. Попробуйте ещё раз." },
        { status: 502 },
      );
    }

    const response = NextResponse.json({
      confirmation_url: confirmationUrl,
      payment_id: payment.id,
      subscription_type: plan,
    });

    // Страница успеха сможет перепроверить этот платёж, даже если
    // HTTP-уведомление от ЮKassa задержится.
    response.cookies.set({
      name: PAYMENT_COOKIE_NAME,
      value: payment.id,
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: PAYMENT_COOKIE_MAX_AGE,
    });

    return response;
  } catch (error) {
    console.error("[yookassa] Не удалось создать платёж", error);
    return NextResponse.json(
      { error: "Не удалось создать платёж. Попробуйте ещё раз." },
      { status: 502 },
    );
  }
}
