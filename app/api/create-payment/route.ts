import { NextResponse } from "next/server";

import { getParentIdFromCookies } from "@/lib/parent-auth";
import {
  getSiteUrl,
  isValidEmail,
  PAYMENT_COOKIE_MAX_AGE,
  PAYMENT_COOKIE_NAME,
  PAYMENT_CURRENCY,
  PLAN_PRICE,
} from "@/lib/payment";
import { getYooKassa } from "@/lib/payment-server";
import { prisma } from "@/lib/prisma";
import { isUuid } from "@/lib/utils";

export const runtime = "nodejs";

/**
 * Создаёт платёж ЮKassa на годовую подписку.
 *
 * Email и сумма берутся только на сервере: из cookie входа и
 * серверной константы PLAN_PRICE. Клиент не может подменить цену
 * или оплатить чужой аккаунт.
 */
export async function POST() {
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

  const amountValue = PLAN_PRICE.toFixed(2);
  const siteUrl = getSiteUrl();

  try {
    const payment = await yooKassa.createPayment({
      amount: { value: amountValue, currency: PAYMENT_CURRENCY },
      capture: true,
      confirmation: {
        type: "redirect",
        return_url: `${siteUrl}/payment-success`,
      },
      description: "Годовая подписка «Умножай-ка» на всю семью",
      // Чек по 54-ФЗ. Сумма позиции совпадает с суммой платежа.
      receipt: {
        customer: { email },
        items: [
          {
            description: "Подписка «Умножай-ка» на 1 год",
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
