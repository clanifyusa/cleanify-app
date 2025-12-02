import { Pool } from "pg";
import dotenv from "dotenv";
import path from "path";

// Load environment variables from the backend .env file
dotenv.config({ path: path.resolve(__dirname, "..", ".env") });

const connectionString = process.env.DATABASE_URL;

let pool: Pool | null = null;

if (!connectionString) {
  // eslint-disable-next-line no-console
  console.warn(
    "[db] DATABASE_URL is not set. PostgreSQL will be disabled and query() will return empty results."
  );
} else {
  // eslint-disable-next-line no-console
  console.log("[db] Creating PostgreSQL pool with DATABASE_URL.");
  pool = new Pool({
    connectionString,
  });
}

/**
 * Helper to run queries against PostgreSQL.
 * - If the pool is not configured (no DATABASE_URL), it returns an empty array.
 * - If the query fails, the error is propagated to the caller.
 */
export async function query<T = any>(
  text: string,
  params?: any[]
): Promise<T[]> {
  if (!pool) {
    return [] as T[];
  }

  const result = await pool.query(text, params);
  return result.rows as T[];
}
