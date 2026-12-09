import type { Accent, ChildProfile } from "@/types";

import { accentOrder } from "./utils/accent";

/** Ребёнок из БД в виде, удобном для серверных страниц и клиента. */
export interface ChildSummary {
  id: string;
  name: string;
  age: number | null;
  grade: number | null;
  avatarKey: string | null;
  totalStars: number | null;
  currentMultiplier: number | null;
  createdAt: string | null;
  pin?: string | null;
}

interface ChildRecord {
  id: string;
  name: string;
  age: number | null;
  grade: number | null;
  avatarKey: string | null;
  totalStars: number | null;
  currentMultiplier: number | null;
  createdAt: Date | string | null;
  pin?: string | null;
}

const AVATAR_ACCENTS: Record<string, Accent> = {
  wizard: "primary",
  knight: "success",
  princess: "secondary",
  robot: "error",
};

const AVATAR_TAGLINES: Record<string, string> = {
  wizard: "Любит звёзды и загадки",
  knight: "Собирает рекорды и наклейки",
  princess: "Обожает красивые истории",
  robot: "Разбирает всё по деталям",
};

/** Приводит дату из Prisma к строке, чтобы передать её в клиентский компонент. */
export function serializeChild(child: ChildRecord): ChildSummary {
  return {
    id: child.id,
    name: child.name,
    age: child.age,
    grade: child.grade,
    avatarKey: child.avatarKey,
    totalStars: child.totalStars,
    currentMultiplier: child.currentMultiplier,
    createdAt:
      child.createdAt instanceof Date
        ? child.createdAt.toISOString()
        : child.createdAt,
    pin: child.pin ?? null,
  };
}

export function childAccent(
  avatarKey: string | null,
  index: number,
): Accent {
  return (
    (avatarKey ? AVATAR_ACCENTS[avatarKey] : undefined) ??
    accentOrder[index % accentOrder.length]
  );
}

export function childTagline(avatarKey: string | null): string {
  return (
    (avatarKey ? AVATAR_TAGLINES[avatarKey] : undefined) ??
    "Новый исследователь островов"
  );
}

export function formatChildAge(age: number | null): string {
  if (age == null) return "Возраст не указан";

  const mod10 = age % 10;
  const mod100 = age % 100;

  if (mod10 === 1 && mod100 !== 11) return `${age} год`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${age} года`;
  }

  return `${age} лет`;
}

export function formatChildGrade(grade: number | null): string {
  return grade == null ? "Класс не указан" : `${grade} класс`;
}

/** Преобразует запись из БД в профиль для родительского кабинета. */
export function toChildProfile(
  child: ChildSummary,
  index: number,
): ChildProfile {
  return {
    id: child.id,
    name: child.name,
    age: child.age ?? 0,
    grade: formatChildGrade(child.grade),
    accent: childAccent(child.avatarKey, index),
    tagline: childTagline(child.avatarKey),
  };
}
