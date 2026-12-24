import { beforeEach, expect, test } from "vitest";
import { prisma } from "@/lib/prisma";
import { cleanDatabase } from "./clean-database";

beforeEach(cleanDatabase);

test("two Tables cannot share a number", async () => {
  await prisma.table.create({ data: { number: 7 } });

  await expect(
    prisma.table.create({ data: { number: 7 } }),
  ).rejects.toMatchObject({ code: "P2002" });
  expect(await prisma.table.count()).toBe(1);
});
