import { beforeEach, expect, test } from "vitest";
import { prisma } from "@/lib/prisma";
import { cleanDatabase } from "./clean-database";

beforeEach(cleanDatabase);

test("an Order can be read back with its Table, Order Items and Item Notes", async () => {
  const table = await prisma.table.create({ data: { number: 4 } });
  const category = await prisma.category.create({
    data: { name: "อาหารจานหลัก", sortOrder: 1 },
  });
  const padThai = await prisma.menuItem.create({
    data: { name: "ผัดไทยกุ้งสด", price: "120", categoryId: category.id },
  });
  const thaiTea = await prisma.menuItem.create({
    data: { name: "ชาไทยเย็น", price: "45.50", categoryId: category.id },
  });

  const { id } = await prisma.order.create({
    data: {
      tableId: table.id,
      items: {
        create: [
          {
            menuItemId: padThai.id,
            quantity: 2,
            note: "ไม่เผ็ด",
            name: "ผัดไทยกุ้งสด",
            unitPrice: "120",
          },
          {
            menuItemId: thaiTea.id,
            quantity: 1,
            name: "ชาไทยเย็น",
            unitPrice: "45.50",
          },
        ],
      },
    },
  });

  const order = await prisma.order.findUniqueOrThrow({
    where: { id },
    include: { table: true, items: { orderBy: { id: "asc" } } },
  });
  expect(order.table.number).toBe(4);
  expect(
    order.items.map(({ menuItemId, quantity, note, name, unitPrice }) => ({
      menuItemId,
      quantity,
      note,
      name,
      unitPrice: unitPrice.toFixed(2),
    })),
  ).toEqual([
    {
      menuItemId: padThai.id,
      quantity: 2,
      note: "ไม่เผ็ด",
      name: "ผัดไทยกุ้งสด",
      unitPrice: "120.00",
    },
    {
      menuItemId: thaiTea.id,
      quantity: 1,
      note: null,
      name: "ชาไทยเย็น",
      unitPrice: "45.50",
    },
  ]);
});

test("a new Order is pending by default", async () => {
  const { id } = await prisma.order.create({
    data: { table: { create: { number: 1 } } },
  });

  const order = await prisma.order.findUniqueOrThrow({ where: { id } });
  expect(order.status).toBe("PENDING");
});

test("changing an Order updates its update time but not its creation time", async () => {
  const placedAt = new Date("2026-01-15T12:00:00Z");
  const { id } = await prisma.order.create({
    data: {
      table: { create: { number: 1 } },
      createdAt: placedAt,
      updatedAt: placedAt,
    },
  });

  await prisma.order.update({ where: { id }, data: { status: "PREPARING" } });

  const order = await prisma.order.findUniqueOrThrow({ where: { id } });
  expect(order.createdAt).toEqual(placedAt);
  expect(order.updatedAt.getTime()).toBeGreaterThan(placedAt.getTime());
});

test("one Table can have several Orders", async () => {
  const table = await prisma.table.create({ data: { number: 1 } });
  const first = await prisma.order.create({ data: { tableId: table.id } });
  const second = await prisma.order.create({ data: { tableId: table.id } });

  const { orders } = await prisma.table.findUniqueOrThrow({
    where: { id: table.id },
    include: { orders: { orderBy: { id: "asc" } } },
  });
  expect(orders.map((order) => order.id)).toEqual([first.id, second.id]);
});

test("an Order for a Table that doesn't exist is rejected", async () => {
  await expect(
    prisma.order.create({ data: { tableId: 99 } }),
  ).rejects.toMatchObject({ code: "P2003" });
  expect(await prisma.order.count()).toBe(0);
});

test("deleting a Table that has Orders is rejected", async () => {
  const { id, tableId } = await prisma.order.create({
    data: { table: { create: { number: 1 } } },
  });

  await expect(
    prisma.table.delete({ where: { id: tableId } }),
  ).rejects.toMatchObject({ code: "P2003" });
  expect(await prisma.table.count({ where: { id: tableId } })).toBe(1);
  expect(await prisma.order.count({ where: { id } })).toBe(1);
});

/** Orders one crab fried rice at 59.50 baht. */
async function orderFriedRice() {
  const menuItem = await prisma.menuItem.create({
    data: {
      name: "ข้าวผัดปู",
      price: "59.50",
      category: { create: { name: "อาหารจานหลัก", sortOrder: 1 } },
    },
  });
  return prisma.orderItem.create({
    data: {
      order: { create: { table: { create: { number: 1 } } } },
      menuItem: { connect: { id: menuItem.id } },
      quantity: 1,
      name: "ข้าวผัดปู",
      unitPrice: "59.50",
    },
  });
}

test("deleting a Menu Item that has been ordered is rejected", async () => {
  const { id, menuItemId } = await orderFriedRice();

  await expect(
    prisma.menuItem.delete({ where: { id: menuItemId } }),
  ).rejects.toMatchObject({ code: "P2003" });
  expect(await prisma.menuItem.count({ where: { id: menuItemId } })).toBe(1);
  expect(await prisma.orderItem.count({ where: { id } })).toBe(1);
});

test("changing a Menu Item's name or price leaves existing Order Items unchanged", async () => {
  const { id, menuItemId } = await orderFriedRice();

  await prisma.menuItem.update({
    where: { id: menuItemId },
    data: { name: "ข้าวผัดปูก้อน", price: "89" },
  });

  const orderItem = await prisma.orderItem.findUniqueOrThrow({ where: { id } });
  expect(orderItem.name).toBe("ข้าวผัดปู");
  expect(orderItem.unitPrice.toFixed(2)).toBe("59.50");
});
