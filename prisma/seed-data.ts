import { prisma } from "@/lib/prisma";

const TABLE_NUMBERS = [1, 2, 3, 4, 5];

/** Adds the sample data. Safe to rerun: existing rows are left alone. */
export async function seed() {
  for (const number of TABLE_NUMBERS) {
    await prisma.table.upsert({
      where: { number },
      update: {},
      create: { number },
    });
  }
}
