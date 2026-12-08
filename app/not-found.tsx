import Link from "next/link";

import { Brand } from "@/components/Brand";
import { AlyonaCharacter } from "@/components/characters/AlyonaCharacter";
import { Card } from "@/components/ui/Card";
import { buttonVariants } from "@/components/ui/button-styles";

export default function NotFound() {
  return (
    <main className="page-shell flex min-h-[100dvh] flex-col items-center justify-center py-12 text-center">
      <Brand className="mb-8" />

      <Card padding="lg" className="w-full max-w-xl">
        <AlyonaCharacter emotion="thinking" size="sm" />

        <p className="mt-2 text-sm font-extrabold uppercase tracking-[0.18em] text-primary-active">
          Остров не найден
        </p>
        <h1 className="mt-2 text-h1">
          Кажется, мы сбились с карты
        </h1>
        <p className="mt-3 text-ink-muted">
          Такого острова нет. Вернитесь на карту и выберите
          множитель от ×2 до ×9.
        </p>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/dashboard" className={buttonVariants()}>
            К профилям
          </Link>
          <Link
            href="/"
            className={buttonVariants({ variant: "secondary" })}
          >
            На главную
          </Link>
        </div>
      </Card>
    </main>
  );
}
