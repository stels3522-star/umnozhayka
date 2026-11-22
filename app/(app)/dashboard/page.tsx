import type { Metadata } from "next";
import Link from "next/link";

import { AppHeader } from "@/components/AppHeader";
import { DashboardProfiles } from "@/components/DashboardProfiles";
import { buttonVariants } from "@/components/ui/button-styles";

export const metadata: Metadata = {
  title: "Профили детей",
  description:
    "Выберите профиль ребёнка и продолжите путешествие по островам умножения.",
};

export default function DashboardPage() {
  return (
    <>
      <AppHeader active="dashboard" />

      <main className="page-shell py-10 sm:py-14">
        <div className="max-w-2xl">
          <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-primary-active">
            С возвращением!
          </p>
          <h1 className="mt-2 text-h1">Кто сегодня учится?</h1>
          <p className="mt-3 text-lg text-ink-muted">
            Выберите профиль — звёзды, освоенные острова и
            точность сохранятся.
          </p>
        </div>

        <DashboardProfiles />

        <div className="mt-10 rounded-card border border-dashed border-primary/30 bg-primary-soft/40 p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
          <div>
            <h2 className="text-h3">Нужен новый профиль?</h2>
            <p className="mt-1 text-sm text-ink-muted">
              Профили детей и подписку настраивает родитель в
              своём кабинете.
            </p>
          </div>
          <Link
            href="/parent/settings"
            className={buttonVariants({
              variant: "secondary",
              className: "mt-4 sm:mt-0",
            })}
          >
            В родительский кабинет
          </Link>
        </div>
      </main>
    </>
  );
}
