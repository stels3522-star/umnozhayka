import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

import {
  ADMIN_PROMO_CODE,
  OWNER_EMAIL,
  hasAdminAccess,
} from "../lib/admin-access.ts";
import {
  isFreeIsland,
  isIslandUnlocked,
  type SubscriptionInfo,
} from "../lib/subscription.ts";

/**
 * Интеграционный тест подписки.
 *
 * Меняет статус родителя из TEST_PARENT_EMAIL (или первого родителя
 * с детьми) и проверяет реальный доступ к страницам островов ×2–×9
 * на запущенном сервере.
 *
 * Запуск:
 *   node --env-file=.env.local scripts/test-subscription.ts
 */

const ISLANDS = [2, 3, 4, 5, 6, 7, 8, 9] as const;
const PARENT_EMAIL = process.env.TEST_PARENT_EMAIL;
const BASE_URL = process.env.TEST_BASE_URL ?? "http://127.0.0.1:3000";
const DAY_MS = 24 * 60 * 60 * 1000;

interface Scenario {
  key: "A" | "B" | "C";
  status: string;
  expiresAt: Date | null;
  expected: readonly number[];
}

interface IslandCheck {
  multiplier: number;
  open: boolean;
  status: number;
  location: string | null;
}

const now = Date.now();

const SCENARIOS: readonly Scenario[] = [
  {
    key: "A",
    status: "free",
    expiresAt: null,
    expected: [2, 3],
  },
  {
    key: "B",
    status: "active",
    expiresAt: new Date("2026-01-01T00:00:00.000Z"),
    expected: [2, 3],
  },
  {
    key: "C",
    status: "active",
    expiresAt: new Date(now + 365 * DAY_MS),
    expected: [...ISLANDS],
  },
];

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

function sameIslands(
  left: readonly number[],
  right: readonly number[],
): boolean {
  return (
    left.length === right.length &&
    [...left].sort((a, b) => a - b).every((value, index) => {
      return value === [...right].sort((a, b) => a - b)[index];
    })
  );
}

function formatIslands(islands: readonly number[]): string {
  if (islands.length === 0) return "нет";
  if (sameIslands(islands, ISLANDS)) return "×2–×9";
  if (sameIslands(islands, [2, 3])) return "только ×2–×3";

  return islands.map((multiplier) => `×${multiplier}`).join(", ");
}

function formatDate(value: Date | null): string {
  if (!value) return "—";

  return value.toISOString().slice(0, 10);
}

/**
 * Проверяет чистое правило доступа без обращения к БД и серверу.
 * `null` и legacy-статус trial не открывают платные острова,
 * а владелец и промокод открывают все.
 */
function checkAccessRule(): void {
  const free = ISLANDS.filter((multiplier) => isFreeIsland(multiplier));

  if (!sameIslands(free, [2, 3])) {
    throw new Error(
      `isFreeIsland: ожидалось только ×2–×3, ` +
        `получено ${formatIslands(free)}.`,
    );
  }

  const noSubscription = ISLANDS.filter((multiplier) =>
    isIslandUnlocked(multiplier, null),
  );

  if (!sameIslands(noSubscription, [2, 3])) {
    throw new Error(
      `isIslandUnlocked(..., null): ожидалось только ×2–×3, ` +
        `получено ${formatIslands(noSubscription)}.`,
    );
  }

  const legacyTrial = ISLANDS.filter((multiplier) =>
    isIslandUnlocked(multiplier, {
      parentId: "test",
      status: "trial",
      expiresAt: new Date(Date.now() + DAY_MS).toISOString(),
    }),
  );

  if (!sameIslands(legacyTrial, [2, 3])) {
    throw new Error(
      `isIslandUnlocked(..., trial): ожидалось только ×2–×3, ` +
        `получено ${formatIslands(legacyTrial)}.`,
    );
  }

  const adminAccessOk =
    hasAdminAccess({ email: OWNER_EMAIL }) &&
    hasAdminAccess({ promoCodeUsed: ADMIN_PROMO_CODE }) &&
    !hasAdminAccess({ email: "parent@example.com" });

  if (!adminAccessOk) {
    throw new Error(
      "hasAdminAccess: владелец и промокод должны открывать доступ, " +
        "обычный email — нет.",
    );
  }

  const ownerIslands = ISLANDS.filter((multiplier) =>
    isIslandUnlocked(multiplier, {
      parentId: "test",
      status: "free",
      expiresAt: null,
      fullAccess: hasAdminAccess({ email: OWNER_EMAIL }),
    }),
  );

  const promoIslands = ISLANDS.filter((multiplier) =>
    isIslandUnlocked(multiplier, {
      parentId: "test",
      status: "free",
      expiresAt: null,
      fullAccess: hasAdminAccess({
        email: "parent@example.com",
        promoCodeUsed: ADMIN_PROMO_CODE,
      }),
    }),
  );

  if (!sameIslands(ownerIslands, [...ISLANDS])) {
    throw new Error(
      `isIslandUnlocked(..., owner): ожидались все острова, ` +
        `получено ${formatIslands(ownerIslands)}.`,
    );
  }

  if (!sameIslands(promoIslands, [...ISLANDS])) {
    throw new Error(
      `isIslandUnlocked(..., promo): ожидались все острова, ` +
        `получено ${formatIslands(promoIslands)}.`,
    );
  }

  console.log(`Бесплатные острова: ${formatIslands(free)} ✅`);
  console.log(
    `Правило без подписки (null): ${formatIslands(noSubscription)} ✅`,
  );
  console.log(
    `Legacy-триал не открывает платные острова: ` +
      `${formatIslands(legacyTrial)} ✅`,
  );
  console.log(
    `Владелец ${OWNER_EMAIL}: ${formatIslands(ownerIslands)} ✅`,
  );
  console.log(
    `Промокод ${ADMIN_PROMO_CODE}: ${formatIslands(promoIslands)} ✅`,
  );
  console.log("");
}

async function setScenario(
  parentId: string,
  scenario: Scenario,
): Promise<SubscriptionInfo> {
  await prisma.parent.update({
    where: { id: parentId },
    data: {
      subscriptionStatus: scenario.status,
      subscriptionExpiresAt: scenario.expiresAt,
    },
  });

  const parent = await prisma.parent.findUniqueOrThrow({
    where: { id: parentId },
    select: {
      email: true,
      subscriptionStatus: true,
      subscriptionExpiresAt: true,
      promoCodeUsed: true,
    },
  });

  return {
    parentId,
    status: parent.subscriptionStatus,
    expiresAt: parent.subscriptionExpiresAt?.toISOString() ?? null,
    fullAccess: hasAdminAccess(parent),
  };
}

async function checkIsland(
  childId: string,
  multiplier: number,
): Promise<IslandCheck> {
  let response: Response;

  try {
    response = await fetch(
      `${BASE_URL}/child/${childId}/island/${multiplier}`,
      { redirect: "manual", cache: "no-store" },
    );
  } catch (error) {
    throw new Error(
      `Не удалось обратиться к ${BASE_URL}. Запущен ли сервер? ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
  }

  return {
    multiplier,
    open: response.status === 200,
    status: response.status,
    location: response.headers.get("location"),
  };
}

function isRedirectToPaywall(check: IslandCheck): boolean {
  if (check.status !== 303 && check.status !== 307 && check.status !== 308) {
    return false;
  }

  return (check.location ?? "").includes("/parent/settings");
}

async function main(): Promise<void> {
  checkAccessRule();

  const parent = PARENT_EMAIL
    ? await prisma.parent.findUnique({
        where: { email: PARENT_EMAIL },
        select: {
          id: true,
          email: true,
          children: {
            select: { id: true, name: true },
            orderBy: { createdAt: "asc" },
          },
        },
      })
    : await prisma.parent.findFirst({
        where: { children: { some: {} } },
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          email: true,
          children: {
            select: { id: true, name: true },
            orderBy: { createdAt: "asc" },
          },
        },
      });

  if (!parent) {
    throw new Error(
      PARENT_EMAIL
        ? `Родитель ${PARENT_EMAIL} не найден в БД.`
        : "В БД нет родителей с детьми.",
    );
  }

  const child = parent.children[0];

  if (!child) {
    throw new Error(`У родителя ${parent.email} нет детей.`);
  }

  console.log(`Родитель: ${parent.email} (${parent.id})`);
  console.log(`Ребёнок:  ${child.name} (${child.id})`);
  console.log(`Сервер:   ${BASE_URL}`);
  console.log("");

  const results: Array<{
    scenario: Scenario;
    actual: readonly number[];
    passed: boolean;
    details: readonly IslandCheck[];
  }> = [];

  try {
    for (const scenario of SCENARIOS) {
      const subscription = await setScenario(parent.id, scenario);
      const ruleOpen = ISLANDS.filter((multiplier) =>
        isIslandUnlocked(multiplier, subscription),
      );

      const details: IslandCheck[] = [];

      for (const multiplier of ISLANDS) {
        details.push(await checkIsland(child.id, multiplier));
      }

      const actual = details
        .filter((check) => check.open)
        .map((check) => check.multiplier);

      const lockedRedirectsOk = details
        .filter((check) => !check.open)
        .every(isRedirectToPaywall);

      const passed =
        sameIslands(ruleOpen, scenario.expected) &&
        sameIslands(actual, scenario.expected) &&
        lockedRedirectsOk;

      results.push({ scenario, actual, passed, details });

      const row = [
        `СЦЕНАРИЙ ${scenario.key} (${scenario.status})`,
        scenario.status,
        formatDate(subscription.expiresAt ? new Date(subscription.expiresAt) : null),
        formatIslands(scenario.expected),
        formatIslands(actual),
        passed ? "✅" : "❌",
      ];

      console.log(row.join(" | "));

      if (!passed) {
        for (const check of details) {
          console.log(
            `    ×${check.multiplier}: HTTP ${check.status}` +
              (check.location ? ` → ${check.location}` : ""),
          );
        }
      }
    }
  } finally {
    const scenarioA = SCENARIOS[0];
    await setScenario(parent.id, scenarioA);
    console.log("");
    console.log(
      `Родитель возвращён в сценарий A (${scenarioA.status}, ` +
        `${formatDate(scenarioA.expiresAt)}).`,
    );
  }

  const failed = results.filter((result) => !result.passed);

  console.log("");
  for (const result of results) {
    console.log(
      `СЦЕНАРИЙ ${result.scenario.key} (${result.scenario.status}): ` +
        `ДОЛЖНО=${formatIslands(result.scenario.expected)} | ` +
        `ФАКТ=${formatIslands(result.actual)} → ` +
        (result.passed ? "✅" : "❌"),
    );
  }

  if (failed.length > 0) {
    process.exitCode = 1;
  }
}

main()
  .catch((error: unknown) => {
    console.error(
      "ОШИБКА:",
      error instanceof Error ? error.message : error,
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
