import type { Metadata } from "next";
import Link from "next/link";

import { createPageMetadata } from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title:
    "Таблица умножения для детей — учим в игровой форме | Умножай-ка",
  description:
    "Таблица умножения для детей 7-10 лет в игровой форме. Интерактивные примеры, тренажёры, игры. Подписка на год — 990 ₽.",
  path: "/tablica-umnozheniya-dlya-detey",
  keywords: [
    "таблица умножения для детей",
    "учить таблицу умножения",
    "таблица умножения онлайн",
    "математика для детей",
  ],
});

export default function TablicaDlyaDetey() {
  return (
    <main style={{ maxWidth: "800px", margin: "0 auto", padding: "20px" }}>
      <h1 style={{ fontSize: "32px", marginBottom: "20px" }}>
        Таблица умножения для детей
      </h1>

      <p style={{ fontSize: "18px", lineHeight: "1.6", marginBottom: "20px" }}>
        Таблица умножения — основа математики. Но как сделать так, чтобы ребёнок
        не просто заучил её, а понял и полюбил? Ответ прост: через игру.
      </p>

      <p style={{ fontSize: "18px", lineHeight: "1.6", marginBottom: "20px" }}>
        <strong>Умножай-ка</strong> — это интерактивный сервис для детей 7-10
        лет. Здесь нет скучных зубрёжек. Только игры, примеры и мгновенная
        обратная связь. Ребёнок учится играть — и не замечает, как запоминает
        таблицу.
      </p>

      <div
        style={{
          backgroundColor: "#f3e8ff",
          padding: "20px",
          borderRadius: "12px",
          marginBottom: "30px",
          textAlign: "center",
        }}
      >
        <h2 style={{ fontSize: "24px", marginBottom: "15px" }}>
          Попробовать бесплатно
        </h2>
        <p style={{ marginBottom: "15px" }}>Первые примеры — без регистрации</p>
        <Link
          href="/"
          style={{
            display: "inline-block",
            backgroundColor: "#7c3aed",
            color: "white",
            padding: "12px 30px",
            borderRadius: "8px",
            textDecoration: "none",
            fontSize: "16px",
            fontWeight: "bold",
          }}
        >
          Начать играть →
        </Link>
      </div>

      <h2 style={{ fontSize: "24px", marginBottom: "15px" }}>
        Как работает Умножай-ка
      </h2>
      <ul style={{ fontSize: "16px", lineHeight: "1.8", paddingLeft: "20px" }}>
        <li>Интерактивные примеры на умножение от 2×2 до 9×9</li>
        <li>Игровая форма — ребёнок не скучает</li>
        <li>Мгновенная проверка ответов</li>
        <li>Прогресс-бар — видно, сколько уже выучено</li>
        <li>Адаптивная сложность — подстраивается под уровень ребёнка</li>
      </ul>

      <h2 style={{ fontSize: "24px", marginBottom: "15px", marginTop: "30px" }}>
        Для какого возраста
      </h2>
      <p style={{ fontSize: "16px", lineHeight: "1.6" }}>
        Умножай-ка подходит для детей <strong>7-10 лет</strong> — это возраст,
        когда в школе начинают изучать таблицу умножения (обычно 2-3 класс). Но
        даже дошкольники могут попробовать — если ребёнок уже знает счёт до 100.
      </p>

      <div
        style={{
          marginTop: "40px",
          padding: "20px",
          backgroundColor: "#f8f9fa",
          borderRadius: "8px",
        }}
      >
        <h3 style={{ fontSize: "20px", marginBottom: "10px" }}>
          Другие страницы
        </h3>
        <ul style={{ listStyle: "none", padding: 0 }}>
          <li>
            <Link
              href="/kak-vyuchit-tablicu-umnozheniya"
              style={{ color: "#0066cc" }}
            >
              Как выучить таблицу умножения
            </Link>
          </li>
          <li>
            <Link href="/primery-na-umnozhenie" style={{ color: "#0066cc" }}>
              Примеры на умножение
            </Link>
          </li>
          <li>
            <Link href="/igry-na-umnozhenie" style={{ color: "#0066cc" }}>
              Игры на умножение
            </Link>
          </li>
        </ul>
      </div>
    </main>
  );
}
