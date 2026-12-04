import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

/**
 * Удаляет демонстрационных родителей и их детей.
 *
 * Запуск:
 *   node --env-file=.env.local scripts/cleanup-demo.ts
 */

const DEMO_PARENT_EMAILS = [
  "test@demo.ru",
  "demo@demo.ru",
  "test@example.com",
  "demo@example.com",
] as const;

const DEMO_CHILD_NAMES = ["Мия", "Тимур"] as const;

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main(): Promise<void> {
  const demoParents = await prisma.parent.findMany({
    where: {
      OR: [
        { email: { in: [...DEMO_PARENT_EMAILS] } },
        { email: { endsWith: "@demo.ru" } },
      ],
    },
    select: { id: true, email: true },
  });

  const demoParentIds = demoParents.map((parent) => parent.id);

  const demoChildren = await prisma.child.findMany({
    where: {
      OR: [
        ...(demoParentIds.length > 0
          ? [{ parentId: { in: demoParentIds } }]
          : []),
        { name: { in: [...DEMO_CHILD_NAMES] } },
      ],
    },
    select: {
      id: true,
      name: true,
      parent: { select: { email: true } },
    },
  });

  const deletedChildren = await prisma.child.deleteMany({
    where: {
      OR: [
        ...(demoParentIds.length > 0
          ? [{ parentId: { in: demoParentIds } }]
          : []),
        { name: { in: [...DEMO_CHILD_NAMES] } },
      ],
    },
  });

  const deletedParents = await prisma.parent.deleteMany({
    where: {
      id: { in: demoParentIds },
    },
  });

  const remainingDemoChildren = await prisma.child.findMany({
    where: { name: { in: [...DEMO_CHILD_NAMES] } },
    select: {
      id: true,
      name: true,
      parent: { select: { email: true } },
    },
  });

  const remainingParents = await prisma.parent.count();
  const remainingChildren = await prisma.child.count();

  console.log("Очистка демо-профилей");
  console.log(
    `Найдено демо-родителей: ${demoParents.length}` +
      (demoParents.length > 0
        ? ` (${demoParents.map((parent) => parent.email).join(", ")})`
        : ""),
  );
  console.log(
    `Найдено детей для удаления: ${demoChildren.length}` +
      (demoChildren.length > 0
        ? ` (${demoChildren
            .map(
              (child) =>
                `${child.name} <${child.parent.email}>`,
            )
            .join(", ")})`
        : ""),
  );
  console.log(`Удалено детей: ${deletedChildren.count}`);
  console.log(`Удалено родителей: ${deletedParents.count}`);
  console.log(
    `Осталось в БД: родителей — ${remainingParents}, детей — ${remainingChildren}`,
  );

  if (remainingDemoChildren.length > 0) {
    console.log("Остались дети с демо-именами:");
    for (const child of remainingDemoChildren) {
      console.log(
        `  - ${child.name} (${child.id}) у ${child.parent.email}`,
      );
    }
    process.exitCode = 1;
    return;
  }

  console.log("Мия и Тимур в БД не найдены.");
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
