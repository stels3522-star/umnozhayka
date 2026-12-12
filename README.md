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
- **Prisma + PostgreSQL** — родители и профили детей

## Быстрый старт

Требуется Node.js 20.9+.

```bash
npm install
cp .env.local.example .env.local   # Windows: copy .env.local.example .env.local
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000).

### Аккаунты и данные

- Родитель регистрируется по имени и email — без пароля.
- Вход выполняется по email; после входа в httpOnly-cookie `parentId`
  сохраняется id родителя на 30 дней.
- Профили детей хранятся в PostgreSQL через Prisma. У одного родителя
  может быть до пяти профилей.
- Новый родитель получает статус `free`: бесплатно доступны только
  острова ×2 и ×3, остальные открываются после оформления подписки.
- Прогресс и настройки сохраняются в браузере через Zustand `persist`.

Для работы базы заполните в `.env.local`:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/umnozhayka
```

Схема применяется командой `npx prisma db push`.

## Production

Приложение развёрнуто на сервере `152.228.118.129`:

- **Домен:** https://umnozhayka.ru
- **Старый адрес:** https://umnozhayka.darkzone35.ru (301 на новый домен)
- **Каталог:** `/var/www/umnozhayka`
- **PM2-процесс:** `umnozhayka` на порту `3001`
- **Nginx:** `/etc/nginx/sites-available/umnozhayka`
- **SSL:** Let's Encrypt, сертификат `umnozhayka.ru`

Обновление после `git push`:

```bash
cd /var/www/umnozhayka
git pull
npm ci
npx prisma generate
npm run build
pm2 restart umnozhayka
```

Секреты (`DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`) хранятся в
`/var/www/umnozhayka/.env.production` и не коммитятся. Клиент Prisma нужно
генерировать перед сборкой — иначе TypeScript не видит типы моделей.

## Скрипты

| Команда             | Что делает                          |
| ------------------- | ----------------------------------- |
| `npm run dev`       | dev-сервер на `localhost:3000`      |
| `npm run build`     | production-сборка                   |
| `npm run start`     | запуск собранного приложения        |
| `npm run typecheck` | проверка типов без генерации файлов |
| `node --env-file=.env.local scripts/cleanup-demo.ts` | удаление демо-родителей и профилей `Мия`/`Тимур` |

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
  onboarding/page.tsx        создание первых профилей детей
  parent/
    layout.tsx
    page.tsx                 прогресс семьи
    settings/page.tsx        цель, звуки, тариф, сброс прогресса
  api/
    auth/register/route.ts   регистрация родителя по email
    auth/login/route.ts      вход родителя по email
    children/create/route.ts создание ребёнка (до пяти)
components/
  ui/                        Button, Card, Input
  game/                      карта, урок, битва, карточки, кольцо прогресса
  characters/                Алёна и дракон Нехочуха (SVG + Framer Motion)
  auth/                      формы входа и регистрации
  parent/                    родительский дашборд и настройки
  landing/                   анимированный герой лендинга
lib/
  utils/                     генерация примеров, проверка, прогресс, cn
  store/                     Zustand-сторы прогресса и настроек
  parent-auth.ts             чтение и установка cookie родителя
  children.ts                типы и преобразование профилей детей
  children-server.ts         загрузка имени ребёнка для игровых страниц
  plans.ts                   тарифы семьи
scripts/
  cleanup-demo.ts            удаление демо-родителей и профилей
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

- Синхронизацию локального прогресса с таблицами `progress` и `sessions`.
- Middleware для защиты `/parent` и `/dashboard`.
- Генерацию примеров с учётом частых ошибок ребёнка.
- Push-напоминания о ежедневной цели.
