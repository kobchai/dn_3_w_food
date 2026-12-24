# Food Ordering

Dine-in food ordering for a single restaurant. See [GLOSSARY.md](GLOSSARY.md) for the domain terms.

## Prerequisites

- [Node.js](https://nodejs.org) 24 or later
- [pnpm](https://pnpm.io/installation) 12
- [Docker](https://docs.docker.com/get-started/get-docker/) with Docker Compose

## Getting started

Clone the repo, then from its root:

```bash
cp .env.example .env
pnpm install        # also generates the Prisma client
pnpm db:up          # start PostgreSQL on port 5434
pnpm db:migrate     # apply the migrations
pnpm db:seed        # add sample data
pnpm dev
```

Open <http://localhost:3001>.

## Database

PostgreSQL runs in Docker; Next.js runs on your machine. Data is kept in a named
volume, so it survives `docker compose down`. To erase it, run
`docker compose down --volumes`. All checkouts and git worktrees share the same
container and data.

The seed is safe to rerun: it never creates duplicates.

The generated Prisma client in `src/generated/` is not committed. `pnpm install`
creates it. After changing `prisma/schema.prisma` or pulling a change to it:

```bash
pnpm db:migrate     # apply migrations, and create one if the schema changed
pnpm db:generate    # Prisma 7 no longer does this as part of migrating
```

Then restart `pnpm dev`, which otherwise keeps using the old client.

Application code reads the database through the shared client in
`src/lib/prisma.ts`.

## Testing

With PostgreSQL running:

```bash
pnpm test
```

Tests use the database in `TEST_DATABASE_URL`, which is in the same container.
The test run creates it if needed, applies the committed migrations, and erases
its data. It refuses to start if that database is the development one or its
name does not end in `_test`.

## Commands

| Command            | What it does                                         |
| ------------------ | ---------------------------------------------------- |
| `pnpm dev`         | Start the development server on port 3001            |
| `pnpm lint`        | Run ESLint                                           |
| `pnpm typecheck`   | Generate route types and run the TypeScript check    |
| `pnpm build`       | Create a production build                            |
| `pnpm start`       | Serve the production build on port 3001              |
| `pnpm test`        | Run the tests against the test database              |
| `pnpm db:up`       | Start PostgreSQL and wait until it is healthy        |
| `pnpm db:generate` | Generate the Prisma client                           |
| `pnpm db:migrate`  | Apply migrations, creating one if the schema changed |
| `pnpm db:seed`     | Add sample data                                      |
