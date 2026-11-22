import type { ChildProfile } from "@/types";

/**
 * Демо-профили. В полноценной версии этот список приходит из Supabase
 * (таблица children, привязанная к аккаунту родителя).
 */
export const CHILDREN: readonly ChildProfile[] = [
  {
    id: "mia",
    name: "Мия",
    age: 8,
    grade: "2 класс",
    accent: "primary",
    tagline: "Любит звёзды и загадки",
  },
  {
    id: "timur",
    name: "Тимур",
    age: 9,
    grade: "3 класс",
    accent: "success",
    tagline: "Собирает рекорды и наклейки",
  },
] as const;

/**
 * Возвращает профиль по id. Неизвестный id превращается в гостевой профиль,
 * чтобы демо-ссылки не ломались.
 */
export function getChildById(id: string): ChildProfile {
  return (
    CHILDREN.find((child) => child.id === id) ?? {
      ...CHILDREN[0],
      id,
      name: "Юный математик",
      tagline: "Новый исследователь островов",
    }
  );
}
