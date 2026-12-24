import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Not env(): that throws when unset, and `prisma generate` runs on install,
    // before a fresh clone has a .env file.
    url: process.env.DATABASE_URL!,
  },
});
