import { beforeEach, expect, test } from "vitest";
import { prisma } from "@/lib/prisma";
import { seed } from "../prisma/seed-data";

beforeEach(async () => {
  await prisma.table.deleteMany();
});

async function tableNumbers() {
  const tables = await prisma.table.findMany({ orderBy: { number: "asc" } });
  return tables.map((table) => table.number);
}

test("the seed creates 5 Tables", async () => {
  await seed();

  expect(await tableNumbers()).toEqual([1, 2, 3, 4, 5]);
});

test("seeding again adds nothing", async () => {
  await seed();
  const before = await prisma.table.findMany({ orderBy: { id: "asc" } });

  await seed();

  const after = await prisma.table.findMany({ orderBy: { id: "asc" } });
  expect(after).toHaveLength(5);
  expect(after).toEqual(before);
});
