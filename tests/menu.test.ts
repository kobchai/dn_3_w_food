import { beforeEach, expect, test } from "vitest";
import { prisma } from "@/lib/prisma";

beforeEach(async () => {
  await prisma.menuItem.deleteMany();
  await prisma.category.deleteMany();
});

function createMenuItem({ price }: { price: string }) {
  return prisma.menuItem.create({
    data: {
      name: "ข้าวผัดปู",
      price,
      category: { create: { name: "อาหารจานหลัก", sortOrder: 1 } },
    },
  });
}

test("Categories can be read in sort order with their Menu Items", async () => {
  await prisma.category.create({
    data: {
      name: "เครื่องดื่ม",
      sortOrder: 2,
      menuItems: { create: { name: "ชาไทยเย็น", price: "45" } },
    },
  });
  await prisma.category.create({
    data: {
      name: "อาหารจานหลัก",
      sortOrder: 1,
      menuItems: { create: { name: "ผัดไทยกุ้งสด", price: "120" } },
    },
  });

  const categories = await prisma.category.findMany({
    orderBy: { sortOrder: "asc" },
    include: { menuItems: true },
  });

  expect(
    categories.map(({ name, menuItems }) => [
      name,
      menuItems.map((item) => item.name),
    ]),
  ).toEqual([
    ["อาหารจานหลัก", ["ผัดไทยกุ้งสด"]],
    ["เครื่องดื่ม", ["ชาไทยเย็น"]],
  ]);
});

test("two Categories cannot share a name", async () => {
  await prisma.category.create({ data: { name: "ของหวาน", sortOrder: 1 } });

  await expect(
    prisma.category.create({ data: { name: "ของหวาน", sortOrder: 2 } }),
  ).rejects.toMatchObject({ code: "P2002" });
  expect(await prisma.category.count()).toBe(1);
});

test("a new Menu Item is available by default", async () => {
  const { id } = await createMenuItem({ price: "60" });

  const item = await prisma.menuItem.findUniqueOrThrow({ where: { id } });
  expect(item.available).toBe(true);
});

test("a price of 59.50 is stored and read back exactly", async () => {
  const { id } = await createMenuItem({ price: "59.50" });

  const item = await prisma.menuItem.findUniqueOrThrow({ where: { id } });
  expect(item.price.toFixed(2)).toBe("59.50");
  expect(item.price.equals("59.5")).toBe(true);
});

test("deleting a Category that has Menu Items is rejected", async () => {
  const { id, categoryId } = await createMenuItem({ price: "60" });

  await expect(
    prisma.category.delete({ where: { id: categoryId } }),
  ).rejects.toMatchObject({ code: "P2003" });
  expect(await prisma.category.count({ where: { id: categoryId } })).toBe(1);
  expect(await prisma.menuItem.count({ where: { id } })).toBe(1);
});
