import { prisma } from "@/lib/prisma";

/** Deletes all data, children before the parents they protect from deletion. */
export async function cleanDatabase() {
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.category.deleteMany();
  await prisma.table.deleteMany();
}
