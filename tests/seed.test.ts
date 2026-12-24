import { beforeEach, expect, test } from "vitest";
import { prisma } from "@/lib/prisma";
import { seed } from "../prisma/seed-data";

beforeEach(async () => {
  await prisma.menuItem.deleteMany();
  await prisma.category.deleteMany();
  await prisma.table.deleteMany();
});

function readTables() {
  return prisma.table.findMany({ orderBy: { number: "asc" } });
}

function readMenu() {
  return prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: { menuItems: { orderBy: { id: "asc" } } },
  });
}

test("the seed creates 5 Tables", async () => {
  await seed();

  const tables = await readTables();
  expect(tables.map((table) => table.number)).toEqual([1, 2, 3, 4, 5]);
});

test("the seed creates a Thai menu of 3 Categories and 9 Menu Items", async () => {
  await seed();

  const menu = await readMenu();
  expect(
    menu.map((category) => [category.name, category.menuItems.length]),
  ).toEqual([
    ["อาหารจานหลัก", 4],
    ["ของหวาน", 2],
    ["เครื่องดื่ม", 3],
  ]);
});

test("seeding again adds nothing", async () => {
  await seed();
  const before = { tables: await readTables(), menu: await readMenu() };

  await seed();

  expect({ tables: await readTables(), menu: await readMenu() }).toEqual(
    before,
  );
  expect(await prisma.table.count()).toBe(5);
  expect(await prisma.category.count()).toBe(3);
  expect(await prisma.menuItem.count()).toBe(9);
});
