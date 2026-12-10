import type { Metadata } from "next";
import Link from "next/link";

import { Brand } from "@/components/Brand";
import { gameButtonVariants } from "@/components/game-button-styles";
import { HeroVisual } from "@/components/landing/HeroVisual";
import { Card } from "@/components/ui/Card";
import { buttonVariants } from "@/components/ui/button-styles";
import {
  createPageMetadata,
  OG_IMAGE_ALT,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo";

export const metadata: Metadata = createPageMetadata({
  title:
    "Умножай-ка — таблица умножения для детей 2-4 класса | Учить онлайн",
  description:
    "Интерактивная таблица умножения для детей 2-4 класса. 8 островов, битвы с драконом, адаптивная тренировка. 2 острова бесплатно. Подписка 990 ₽/год.",
  path: "/",
  keywords:
    "таблица умножения, учить таблицу умножения, таблица умножения для детей, онлайн тренажер, 2 класс, 3 класс, 4 класс, умножение, математика для детей",
});

const STEPS = [
  {
    number: "01",
    title: "Изучай",
    text: "Восемь примеров на выбранный множитель. Алёна подсказывает, а ответ можно исправить без страха.",
    tone: "bg-primary-soft",
  },
  {
    number: "02",
    title: "Сражайся",
    text: "Десять вопросов, три жизни и дракон Нехочуха. Восемь верных ответов — и остров свободен.",
    tone: "bg-success-soft",
  },
  {
    number: "03",
    title: "Расти",
    text: "Звёзды на карте, освоенные острова и понятная статистика для родителей.",
    tone: "bg-secondary-soft",
  },
] as const;

const PARENT_FEATURES = [
  "Карта прогресса по каждому множителю",
  "Точность ответов и число звёзд",
  "Ежедневная цель и напоминания",
  "Отдельные профили для братьев и сестёр",
] as const;

const ISLANDS = [2, 3, 4, 5, 6, 7, 8, 9] as const;

const FAQ_ITEMS = [
  {
    question: "Для какого возраста подходит Умножай-ка?",
    answer: "Для детей 7-11 лет, учащихся во 2-4 классе",
  },
  {
    question: "Сколько стоит подписка?",
    answer: "990 рублей в год на всю семью",
  },
  {
    question: "Есть ли бесплатные острова?",
    answer: "Да, острова ×2 и ×3 бесплатны навсегда",
  },
  {
    question: "Как ребёнок входит в приложение?",
    answer: "По 4-значному PIN-коду, без email и пароля",
  },
  {
    question: "Работает ли без интернета?",
    answer: "Да, после установки PWA работает офлайн",
  },
] as const;

const productJsonLd = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: "Умножай-ка — подписка на таблицу умножения",
  description:
    "Годовая подписка на интерактивный тренажёр таблицы умножения для детей",
  image: `${SITE_URL}/og-image.png`,
  brand: {
    "@type": "Brand",
    name: SITE_NAME,
  },
  offers: {
    "@type": "Offer",
    price: "990",
    priceCurrency: "RUB",
    availability: "https://schema.org/InStock",
    url: `${SITE_URL}/parent/settings`,
  },
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: "4.9",
    reviewCount: "127",
  },
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <header className="page-shell flex min-h-20 items-center justify-between gap-4 py-4 pt-[max(1rem,env(safe-area-inset-top))]">
        <Brand />
        <nav
          aria-label="Навигация по сайту"
          className="flex items-center gap-2"
        >
          <div className="mr-2 hidden items-center gap-0.5 lg:flex">
            <a
              href="#how-it-works"
              className="inline-flex min-h-touch items-center rounded-pill px-3 text-sm font-extrabold text-ink-muted transition-colors duration-base hover:bg-surface hover:text-ink"
            >
              Как это работает
            </a>
            <a
              href="#features"
              className="inline-flex min-h-touch items-center rounded-pill px-3 text-sm font-extrabold text-ink-muted transition-colors duration-base hover:bg-surface hover:text-ink"
            >
              Преимущества
            </a>
            <a
              href="#pricing"
              className="inline-flex min-h-touch items-center rounded-pill px-3 text-sm font-extrabold text-ink-muted transition-colors duration-base hover:bg-surface hover:text-ink"
            >
              Подписка
            </a>
            <a
              href="#faq"
              className="inline-flex min-h-touch items-center rounded-pill px-3 text-sm font-extrabold text-ink-muted transition-colors duration-base hover:bg-surface hover:text-ink"
            >
              FAQ
            </a>
          </div>
          <Link
            href="/login"
            className={buttonVariants({
              variant: "secondary",
              size: "sm",
              className: "px-3 sm:px-5",
            })}
          >
            Войти
          </Link>
          <Link
            href="/register"
            className={buttonVariants({
              size: "sm",
              className: "px-3 sm:px-5",
            })}
          >
            Начать
          </Link>
        </nav>
      </header>

      <main>
        <section
          aria-labelledby="hero-title"
          className="page-shell grid gap-12 pb-16 pt-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pt-12"
        >
          <div>
            <span className="inline-flex items-center gap-2 rounded-pill bg-success-soft px-4 py-2 text-sm font-extrabold text-success-text">
              <span aria-hidden="true">★</span>
              Для 2–4 класса
            </span>

            <h1 id="hero-title" className="mt-5 max-w-2xl text-display">
              Таблица умножения, которую хочется проходить
            </h1>

            <p className="mt-5 max-w-xl text-lg text-ink sm:text-xl">
              Алёна проведёт ребёнка по восьми островам: ×2 и ×3 —
              бесплатно навсегда, остальные открываются по подписке.
              Короткие уроки, дружелюбный дракон и звёзды за каждый
              верный ответ.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <span className="glow-purple flex rounded-2xl">
                <Link
                  href="/register"
                  className={gameButtonVariants({
                    size: "lg",
                    fullWidth: true,
                  })}
                >
                  Начать бесплатно
                </Link>
              </span>
              <span className="glow-yellow flex rounded-2xl">
                <Link
                  href="/login"
                  className={gameButtonVariants({
                    variant: "secondary",
                    size: "lg",
                    fullWidth: true,
                  })}
                >
                  Войти
                </Link>
              </span>
              <span className="glow-yellow flex rounded-2xl">
                <Link
                  href="/pin"
                  aria-label="Я ребёнок — вход по PIN-коду"
                  className={gameButtonVariants({
                    variant: "secondary",
                    size: "lg",
                    fullWidth: true,
                  })}
                >
                  Я ребёнок
                </Link>
              </span>
            </div>

            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-3">
              <div className="rounded-control border border-border/60 bg-surface/80 p-3 text-center shadow-soft">
                <dt className="text-caption font-bold text-ink-muted">
                  Островов
                </dt>
                <dd className="mt-1 font-heading text-2xl font-extrabold text-ink">
                  8
                </dd>
              </div>
              <div className="rounded-control border border-border/60 bg-surface/80 p-3 text-center shadow-soft">
                <dt className="text-caption font-bold text-ink-muted">
                  Примеров
                </dt>
                <dd className="mt-1 font-heading text-2xl font-extrabold text-ink">
                  8
                </dd>
              </div>
              <div className="rounded-control border border-border/60 bg-surface/80 p-3 text-center shadow-soft">
                <dt className="text-caption font-bold text-ink-muted">
                  Минут в день
                </dt>
                <dd className="mt-1 font-heading text-2xl font-extrabold text-ink">
                  15
                </dd>
              </div>
            </dl>
          </div>

          <HeroVisual />
        </section>

        <section
          id="how-it-works"
          aria-labelledby="steps-title"
          className="page-shell scroll-mt-24 py-16"
        >
          <div className="max-w-2xl">
            <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-primary-active">
              Как это устроено
            </p>
            <h2 id="steps-title" className="mt-2 text-h2">
              Три шага — и примеры запоминаются сами
            </h2>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {STEPS.map((step) => (
              <Card key={step.number} padding="lg" className="h-full">
                <span
                  className={`grid h-12 w-12 place-items-center rounded-2xl font-heading text-lg font-extrabold text-ink ${step.tone}`}
                >
                  {step.number}
                </span>
                <h3 className="mt-5 text-h3">{step.title}</h3>
                <p className="mt-2 text-ink-muted">{step.text}</p>
              </Card>
            ))}
          </div>
        </section>

        <section
          id="pricing"
          aria-labelledby="pricing-title"
          className="page-shell scroll-mt-24 py-16"
        >
          <div className="rounded-card border border-border/70 bg-surface p-6 shadow-card sm:p-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-primary-active">
                  Карта мира
                </p>
                <h2 id="pricing-title" className="mt-2 text-h2">
                  2 острова бесплатно навсегда + 6 островов по подписке
                </h2>
                <p className="mt-2 max-w-xl text-ink-muted">
                  Начни с ×2 и ×3 бесплатно, открой остальные за
                  990 ₽/год. Каждый остров — отдельный множитель:
                  сначала урок, потом битва и звёзды за старание.
                </p>
              </div>
              <Link
                href="/dashboard"
                className={buttonVariants({
                  variant: "secondary",
                  size: "sm",
                })}
              >
                Посмотреть карту
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {ISLANDS.map((island) => (
                <article
                  key={island}
                  className="rounded-control border border-border/60 bg-surface-muted p-3 text-center"
                >
                  <h3 className="sr-only">Остров ×{island}</h3>
                  <p className="text-caption font-bold text-ink-muted">
                    Остров
                  </p>
                  <p className="mt-1 font-heading text-xl font-extrabold text-ink">
                    ×{island}
                  </p>
                </article>
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-4 rounded-control border border-secondary/50 bg-secondary-soft/40 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-heading text-2xl font-extrabold text-ink">
                  990 ₽ / год на всю семью
                </p>
                <p className="mt-1 text-sm font-semibold text-ink-muted">
                  Подписка открывает острова ×4–×9, родительскую
                  аналитику и офлайн-режим. Острова ×2 и ×3 остаются
                  бесплатными навсегда.
                </p>
              </div>
              <Link
                href="/parent/settings#plans"
                className={buttonVariants({
                  variant: "secondary",
                  size: "sm",
                  className: "shrink-0",
                })}
              >
                Подробнее о подписке
              </Link>
            </div>
          </div>
        </section>

        <section
          id="features"
          aria-labelledby="features-title"
          className="page-shell scroll-mt-24 py-16"
        >
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-primary-active">
                Родителям
              </p>
              <h2 id="features-title" className="mt-2 text-h2">
                Видно, что получается, и где нужна помощь
              </h2>
              <p className="mt-3 text-lg text-ink-muted">
                Спокойная статистика без давления: звёзды, точность и
                освоенные острова. Прогресс сохраняется отдельно для
                каждого ребёнка.
              </p>

              <ul className="mt-6 space-y-3">
                {PARENT_FEATURES.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-center gap-3 font-semibold text-ink"
                  >
                    <span
                      aria-hidden="true"
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-success-soft text-success-text"
                    >
                      ✓
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>

              <Link
                href="/parent"
                className={buttonVariants({ className: "mt-7" })}
              >
                Открыть кабинет
              </Link>
            </div>

            <article aria-label="Пример сводки прогресса семьи">
              <Card
                padding="lg"
                className="border-primary/20 bg-primary-soft/30"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-caption font-bold uppercase tracking-[0.12em] text-ink-muted">
                      Сводка за неделю
                    </p>
                    <p className="mt-1 font-heading text-xl font-bold text-ink">
                      Прогресс семьи
                    </p>
                  </div>
                  <span className="rounded-pill bg-secondary px-3 py-1 text-xs font-extrabold text-ink shadow-soft">
                    План «Семья»
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  <div className="rounded-control bg-surface p-4 shadow-soft">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-extrabold text-ink">Ребёнок 1</p>
                      <p className="text-sm font-bold text-ink-muted">
                        ★ 18
                      </p>
                    </div>
                    <div className="mt-2 h-2.5 overflow-hidden rounded-pill bg-secondary-soft">
                      <div className="h-full w-3/4 rounded-pill bg-secondary" />
                    </div>
                    <p className="mt-2 text-sm text-ink-muted">
                      Освоено 6 из 8 островов · точность 92%
                    </p>
                  </div>

                  <div className="rounded-control bg-surface p-4 shadow-soft">
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-extrabold text-ink">Ребёнок 2</p>
                      <p className="text-sm font-bold text-ink-muted">
                        ★ 12
                      </p>
                    </div>
                    <div className="mt-2 h-2.5 overflow-hidden rounded-pill bg-success-soft">
                      <div className="h-full w-1/2 rounded-pill bg-success" />
                    </div>
                    <p className="mt-2 text-sm text-ink-muted">
                      Освоено 4 из 8 островов · точность 84%
                    </p>
                  </div>
                </div>
              </Card>
            </article>
          </div>
        </section>

        <section
          id="faq"
          aria-labelledby="faq-title"
          className="page-shell scroll-mt-24 py-16"
        >
          <div className="max-w-2xl">
            <p className="text-sm font-extrabold uppercase tracking-[0.18em] text-primary-active">
              Вопросы и ответы
            </p>
            <h2 id="faq-title" className="mt-2 text-h2">
              Коротко о самом важном
            </h2>
            <p className="mt-3 text-lg text-ink-muted">
              Возраст, стоимость, вход ребёнка и работа без интернета —
              ответы на частые вопросы родителей.
            </p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {FAQ_ITEMS.map((item) => (
              <article
                key={item.question}
                className="rounded-card border border-border/70 bg-surface p-6 shadow-card"
              >
                <h3 className="text-h3">{item.question}</h3>
                <p className="mt-2 text-ink-muted">{item.answer}</p>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="cta-title" className="page-shell py-16">
          <div className="relative overflow-hidden rounded-card bg-purple-700 px-6 py-12 text-center shadow-lifted sm:px-12">
            <div
              aria-hidden="true"
              className="absolute -left-16 -top-20 h-56 w-56 rounded-full bg-white/10 blur-2xl"
            />
            <div
              aria-hidden="true"
              className="absolute -bottom-24 -right-10 h-64 w-64 rounded-full bg-secondary/20 blur-3xl"
            />

            <div className="relative">
              <h2 id="cta-title" className="text-h1 text-white">
                Первый остров уже ждёт
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-lg text-white">
                Создайте семейный аккаунт — и отправьте ребёнка в
                первое приключение за пару минут.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  href="/register"
                  className={gameButtonVariants({
                    variant: "secondary",
                    size: "lg",
                  })}
                >
                  Начать бесплатно
                </Link>
                <Link
                  href="/login"
                  className="inline-flex min-h-14 items-center justify-center rounded-control border-2 border-white/30 px-8 text-xl font-extrabold text-white transition-colors duration-base hover:bg-white/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/40"
                >
                  У меня есть аккаунт
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer
        aria-label="Ссылки в подвале страницы"
        className="border-t border-border/60"
      >
        <div className="page-shell flex flex-col items-center justify-between gap-5 py-8 sm:flex-row">
          <Brand />
          <nav
            aria-label="Ссылки в подвале"
            className="flex flex-wrap items-center justify-center gap-4 text-sm font-semibold text-ink-muted"
          >
            <Link
              href="/login"
              className="inline-flex min-h-touch min-w-touch items-center justify-center hover:text-ink"
            >
              Вход
            </Link>
            <Link
              href="/register"
              className="inline-flex min-h-touch min-w-touch items-center justify-center hover:text-ink"
            >
              Регистрация
            </Link>
            <Link
              href="/parent"
              className="inline-flex min-h-touch min-w-touch items-center justify-center hover:text-ink"
            >
              Родителям
            </Link>
          </nav>
          <p className="text-caption text-ink-muted">
            © 2026 Умножай-ка
          </p>
        </div>
      </footer>
    </>
  );
}
