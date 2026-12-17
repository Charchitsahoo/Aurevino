import { defineConfig } from "drizzle-kit";

const url = process.env.DATABASE_URL ?? "file:./data/aurevino.db";
const remote = url.startsWith("libsql:") || url.startsWith("https:");

// Local dev: SQLite file. Deployed: hosted libSQL (Turso) with an auth token.
export default defineConfig(
  remote
    ? {
        dialect: "turso",
        schema: "./src/db/schema.ts",
        out: "./drizzle",
        dbCredentials: { url, authToken: process.env.DATABASE_AUTH_TOKEN },
      }
    : {
        dialect: "sqlite",
        schema: "./src/db/schema.ts",
        out: "./drizzle",
        dbCredentials: { url },
      },
);
