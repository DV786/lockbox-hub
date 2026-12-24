// Server only: importing this file from a client component fails the build,
// so the database URL can never reach the browser.
import "server-only";

import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import * as schema from "./schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set. Copy .env.example to .env.local.");
}

// WebSocket pool (not neon-http) so that transactions work, which the
// password reset flow needs (docs/V1/DESIGN.md).
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Without a listener, an error on an idle connection is thrown and can crash the server.
// The message is fixed on purpose, so no connection details reach the logs.
pool.on("error", () => console.error("Database pool: idle connection error"));

export const db = drizzle(pool, { schema });
