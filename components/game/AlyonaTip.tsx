"use client";

import type { ReactNode } from "react";

import { AlyonaCharacter } from "@/components/characters/AlyonaCharacter";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";
import type { Emotion } from "@/types";

interface AlyonaTipProps {
  title: string;
  children: ReactNode;
  emotion?: Emotion;
  className?: string;
  /** Объявлять подсказку скринридеру при появлении. */
  live?: boolean;
}

/** Карточка наставницы: портрет Алёны, заголовок и текст подсказки. */
export function AlyonaTip({
  title,
  children,
  emotion = "thinking",
  className,
  live = false,
}: AlyonaTipProps) {
  return (
    <Card
      padding="md"
      className={cn(
        "rounded-3xl border-4 border-purple-300 bg-gradient-to-r from-purple-100 to-pink-100 shadow-lg",
        className,
      )}
    >
      <div className="flex items-start gap-4">
        <AlyonaCharacter
          emotion={emotion}
          size="sm"
          imageClassName="w-20 h-20"
          className="shrink-0"
        />
        <div
          className="min-w-0 flex-1"
          aria-live={live ? "polite" : undefined}
        >
          <p className="text-caption font-bold uppercase tracking-[0.14em] text-primary-active">
            Алёна
          </p>
          <h2 className="mt-1 font-display text-lg font-bold text-ink">
            {title}
          </h2>
          <div className="mt-2 text-sm text-ink-muted">{children}</div>
        </div>
      </div>
    </Card>
  );
}
