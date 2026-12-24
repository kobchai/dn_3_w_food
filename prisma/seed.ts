import { prisma } from "@/lib/prisma";
import { seed } from "./seed-data";

try {
  await seed();
  console.log("Seeded the database.");
} finally {
  await prisma.$disconnect();
}
