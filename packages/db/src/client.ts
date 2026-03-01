import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema.js";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL is not set");
}

// For serverless/edge use postgres.js; for migrations drizzle-kit uses node postgres
const client = postgres(connectionString, { max: 10 });
export const db = drizzle(client, { schema });
