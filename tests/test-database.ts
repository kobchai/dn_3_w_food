function databaseName(name: string, url: string | undefined) {
  if (!url) {
    throw new Error(`${name} is not set. Copy .env.example to .env.`);
  }
  return decodeURIComponent(new URL(url).pathname.slice(1));
}

/**
 * Returns the test database URL, or throws if it could be the development
 * database. Only database names are compared, because one server can be reached
 * through several hosts (localhost, 127.0.0.1).
 */
export function requireTestDatabaseUrl(env: NodeJS.ProcessEnv): string {
  const development = databaseName("DATABASE_URL", env.DATABASE_URL);
  const test = databaseName("TEST_DATABASE_URL", env.TEST_DATABASE_URL);

  if (test === development || !test.endsWith("_test")) {
    throw new Error(
      `Refusing to run tests against database "${test}": tests erase data. ` +
        `TEST_DATABASE_URL must name a database that ends in "_test" and is ` +
        `not the development database ("${development}").`,
    );
  }
  return env.TEST_DATABASE_URL!;
}
