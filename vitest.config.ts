import "dotenv/config";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { requireTestDatabaseUrl } from "./tests/test-database.ts";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    include: ["tests/**/*.test.ts"],
    // Checked while the config loads, before anything can reach a database.
    env: { DATABASE_URL: requireTestDatabaseUrl(process.env) },
    globalSetup: "./tests/global-setup.ts",
    // Test files share one database.
    fileParallelism: false,
  },
});
