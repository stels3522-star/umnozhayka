# Умножай-ка

Игровая таблица умножения для детей 7–10 лет. Ребёнок проходит десять
островов — от ×1 до ×10, — учит примеры вместе с Алёной и сражается с
драконом Нехочухой. Родитель видит звёзды, точность и освоенные острова.

## Стек

- **Next.js 15** (App Router) + **React 19**
- **TypeScript** в strict-режиме
- **TailwindCSS** с дизайн-системой из `styles/design-system.ts`
- **Framer Motion** — мягкие анимации и персонажи
- **Zustand** + `persist` — прогресс и настройки в `localStorage`
- **Supabase** — готовый клиент для аккаунтов и облачной синхронизации

## Быстрый старт

Требуется Node.js 20.9+.

```bash
npm install
cp .env.local.example .env.local   # Windows: copy .env.local.example .env.local
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000).

### Демо-режим

Без переменных Supabase приложение полностью работоспособно:

- вход и регистрация принимают любые корректные данные и ведут в дашборд;
- профили детей (`Мия` и `Тимур`) заданы в `lib/children.ts`;
- прогресс и настройки сохраняются в браузере через Zustand `persist`.

Чтобы включить реальную авторизацию:

1. Создайте проект на [supabase.com](https://supabase.com).
2. Скопируйте значения из **Project Settings → API**.
3. Заполните `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Клиент создаётся лениво в `lib/supabase/client.ts`, поэтому билд не
падает без ключей.

## Скрипты

| Команда             | Что делает                          |
| ------------------- | ----------------------------------- |
| `npm run dev`       | dev-сервер на `localhost:3000`      |
| `npm run build`     | production-сборка                   |
| `npm run start`     | запуск собранного приложения        |
| `npm run typecheck` | проверка типов без генерации файлов |

## Правила игры

- **Урок** — 8 примеров на выбранный множитель. Ошибиться не страшно:
  можно попробовать ещё раз. Звёзды считаются по ответам с первой попытки
  (90%+ — 3, 70%+ — 2, 50%+ — 1).
- **Битва** — 10 вопросов, у дракона 8 HP, у игрока 3 жизни. Каждый
  верный ответ снимает 1 HP. Звёзды зависят от оставшихся жизней.
- Прогресс каждого ребёнка хранится отдельно; освоенным считается остров,
  где собраны три звезды и одержана победа.

## Структура

```text
app/
  layout.tsx                 корневой layout: шрифты, MotionConfig, гидратация
  page.tsx                   лендинг
  not-found.tsx              сказочная 404
  (auth)/
    layout.tsx               общий экран входа и регистрации
    login/page.tsx
    register/page.tsx
  (app)/
    layout.tsx
    dashboard/page.tsx       выбор профиля ребёнка
    child/[id]/page.tsx      карта островов
    child/[id]/learn/[multiplier]/page.tsx
    child/[id]/battle/[multiplier]/page.tsx
  parent/
    layout.tsx
    page.tsx                 прогресс семьи
    settings/page.tsx        цель, звуки, тариф, сброс прогресса
components/
  ui/                        Button, Card, Input
  game/                      карта, урок, битва, карточки, кольцо прогресса
  characters/                Алёна и дракон Нехочуха (SVG + Framer Motion)
  auth/                      формы входа и регистрации
  parent/                    родительский дашборд и настройки
  landing/                   анимированный герой лендинга
lib/
  supabase/                  ленивый браузерный клиент
  utils/                     генерация примеров, проверка, прогресс, cn
  store/                     Zustand-сторы прогресса и настроек
  children.ts                демо-профили
  plans.ts                   тарифы семьи
types/index.ts               общие типы
styles/
  design-system.ts           единый источник токенов
  globals.css                база, focus, reduced-motion, glow-утилиты
```

## Дизайн-система

Все цвета, шрифты, радиусы, тени и тайминги берутся из
`styles/design-system.ts`. `tailwind.config.js` импортирует этот файл, поэтому
JS-токены и Tailwind-классы не расходятся.

Ключевые принципы: тёплая сказочная палитра, скругления 16–24 px,
кликабельные зоны не меньше 48×48 px, плавные анимации 300–500 ms и
поддержка `prefers-reduced-motion`.

## Что можно добавить дальше

- Таблицы `children`, `progress`, `battles` в Supabase и синхронизацию сторов.
- Middleware для защиты `/parent` и `/dashboard`.
- Генерацию примеров с учётом частых ошибок ребёнка.
- Push-напоминания о ежедневной цели.
