import type { Metadata } from "next";
import Link from "next/link";

import { Brand } from "@/components/Brand";
import { AlyonaCharacter } from "@/components/characters/AlyonaCharacter";
import { Card } from "@/components/ui/Card";
import { buttonVariants } from "@/components/ui/button-styles";
import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title: "Оплата отменена — Умножай-ка",
  description: "Платёж за подписку «Умножай-ка» не был завершён.",
  path: "/payment-cancel",
  noindex: true,
});

export default function PaymentCancelPage() {
  return (
    <main className="page-shell flex min-h-[100dvh] flex-col items-center justify-center py-12 text-center">
      <Brand className="mb-8" />

      <Card
        padding="lg"
        className="w-full max-w-xl border-primary/25 bg-gradient-to-br from-primary-soft/70 via-surface to-secondary-soft/60"
      >
        <AlyonaCharacter emotion="thinking" size="sm" />

        <p className="mt-2 text-sm font-extrabold uppercase tracking-[0.18em] text-primary-active">
          Подписка
        </p>
        <h1 className="mt-2 text-h1">Оплата отменена</h1>
        <p className="mt-3 text-ink-muted">
          Платёж не был завершён. Попробуйте ещё раз или напишите нам — поможем
          разобраться.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            href="/parent/settings#plans"
            className={buttonVariants({ size: "lg" })}
          >
            Вернуться к подписке
          </Link>
          <Link
            href="/"
            className={buttonVariants({ variant: "secondary", size: "lg" })}
          >
            На главную
          </Link>
        </div>

        <p className="mt-5 text-xs text-ink-muted">
          Поддержка:{" "}
          <a
            href="mailto:project1975@list.ru"
            className="font-semibold underline underline-offset-2"
          >
            project1975@list.ru
          </a>
        </p>
      </Card>
    </main>
  );
}
