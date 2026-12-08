import Link from "next/link";
import type { ReactNode } from "react";

import { Brand } from "@/components/Brand";
import { AlyonaCharacter } from "@/components/characters/AlyonaCharacter";

const BENEFITS = [
  "10 островов и понятная карта прогресса",
  "Уроки с Алёной и битвы с драконом",
  "Звёзды, которые хочется собирать",
] as const;

export default function AuthLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <main className="page-shell grid min-h-[100dvh] grid-cols-1 items-center gap-10 py-10 lg:grid-cols-2 lg:gap-16">
      <section className="hidden lg:block">
        <Brand />
        <h1 className="mt-10 max-w-xl text-h1">
          Приключение, в котором таблица умножения запоминается
          сама
        </h1>
        <p className="mt-4 max-w-lg text-lg text-ink-muted">
          Алёна ведёт ребёнка от острова к острову: короткие
          уроки, дружелюбный дракон и звёзды за старание.
        </p>

        <div className="mt-6 max-w-xs">
          <AlyonaCharacter emotion="happy" size="sm" />
        </div>

        <ul className="mt-6 space-y-3">
          {BENEFITS.map((benefit) => (
            <li
              key={benefit}
              className="flex items-center gap-3 text-small font-semibold text-ink"
            >
              <span
                aria-hidden="true"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-success-soft text-success-text"
              >
                ✓
              </span>
              {benefit}
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center justify-between lg:hidden">
          <Brand />
          <Link
            href="/"
            className="inline-flex min-h-touch items-center text-sm font-extrabold text-white drop-shadow-md underline-offset-4 hover:underline"
          >
            На главную
          </Link>
        </div>

        {children}

        <p className="mt-6 text-center text-caption text-white/90 drop-shadow-md">
          <Link
            href="/"
            className="inline-flex min-h-touch items-center font-semibold underline-offset-4 hover:underline"
          >
            ← Вернуться на главную
          </Link>
        </p>
      </section>
    </main>
  );
}
