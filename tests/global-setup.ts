import { execSync } from "node:child_process";
import type { TestProject } from "vitest/node";

/** Creates the test database if needed and applies the committed migrations. */
export default function setup(project: TestProject) {
  // Set in vitest.config.ts, which has already refused unsafe databases.
  const { DATABASE_URL } = project.config.env;
  if (!DATABASE_URL) {
    throw new Error("vitest.config.ts did not set the test DATABASE_URL.");
  }

  execSync("pnpm prisma migrate deploy", {
    env: { ...process.env, DATABASE_URL },
    stdio: "inherit",
  });
}
