import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";

import { Brand } from "@/components/Brand";
import { AlyonaCharacter } from "@/components/characters/AlyonaCharacter";
import { Card } from "@/components/ui/Card";
import { buttonVariants } from "@/components/ui/button-styles";
import { getParentIdFromCookies } from "@/lib/parent-auth";
import { PAYMENT_COOKIE_NAME } from "@/lib/payment";
import { verifyPaymentAndActivate } from "@/lib/payment-server";
import { prisma } from "@/lib/prisma";
import { createPageMetadata } from "@/lib/seo";
import { isUuid } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = createPageMetadata({
  title: "Оплата прошла успешно — Умножай-ка",
  description: "Годовая подписка «Умножай-ка» активирована.",
  path: "/payment-success",
  noindex: true,
});

export default async function PaymentSuccessPage() {
  const cookieStore = await cookies();
  const paymentId = cookieStore.get(PAYMENT_COOKIE_NAME)?.value ?? null;
  const parentId = await getParentIdFromCookies();

  let pending = false;
  let confirmed = false;

  // Страховка на случай задержки вебхука: перепроверяем последний
  // созданный платёж, привязанный к текущему родителю.
  if (paymentId && parentId && isUuid(parentId)) {
    try {
      const parent = await prisma.parent.findUnique({
        where: { id: parentId },
        select: { email: true },
      });

      if (parent) {
        const result = await verifyPaymentAndActivate(paymentId, parent.email);

        if (result.state === "succeeded") {
          confirmed = true;
        } else if (result.state === "pending") {
          pending = true;
        }
      }
    } catch (error) {
      console.error("Error verifying payment on success page:", error);
    }
  }

  return (
    <main className="page-shell flex min-h-[100dvh] flex-col items-center justify-center py-12 text-center">
      <Brand className="mb-8" />

      <Card
        padding="lg"
        className="w-full max-w-xl border-primary/25 bg-gradient-to-br from-primary-soft/70 via-surface to-secondary-soft/60"
      >
        <AlyonaCharacter emotion="celebrating" size="sm" />

        <p className="mt-2 text-sm font-extrabold uppercase tracking-[0.18em] text-primary-active">
          {pending ? "Платёж обрабатывается" : "Подписка оформлена"}
        </p>
        <h1 className="mt-2 text-h1">
          {pending ? "Ещё немного подождите" : "Оплата прошла успешно! 🎉"}
        </h1>
        <p className="mt-3 text-ink-muted">
          {pending
            ? "ЮKassa ещё подтверждает платёж. Обычно это занимает несколько секунд. Обновите страницу — подписка активируется автоматически."
            : "Подписка активирована на 1 год. Все острова ×2–×9 теперь открыты."}
        </p>

        {confirmed ? (
          <p
            role="status"
            className="mt-4 rounded-control bg-success-soft px-4 py-3 text-sm font-semibold text-success-text"
          >
            Платёж подтверждён. Чек придёт на email, указанный в аккаунте.
          </p>
        ) : null}

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/parent" className={buttonVariants({ size: "lg" })}>
            Перейти в родительский кабинет
          </Link>
          <Link
            href="/"
            className={buttonVariants({ variant: "secondary", size: "lg" })}
          >
            На главную
          </Link>
        </div>

        <p className="mt-5 text-xs text-ink-muted">
          Если подписка не появилась в кабинете, напишите на{" "}
          <a
            href="mailto:project1975@list.ru"
            className="font-semibold underline underline-offset-2"
          >
            project1975@list.ru
          </a>
          .
        </p>
      </Card>
    </main>
  );
}
