import { Pool } from "pg";

/**
 * Lazy PostgreSQL pool using the Neon connection string.
 * Created on first use so .env is loaded (important for standalone scripts).
 * Kept server-only — never import this into client components.
 */
const globalForDb = globalThis as unknown as {
  __dbPool?: Pool;
};

let _pool: Pool | null = null;

function normalizeSslMode(connectionString: string | undefined): string | undefined {
  if (!connectionString) return connectionString;

  const url = new URL(connectionString);
  const sslMode = url.searchParams.get("sslmode")?.toLowerCase();
  const usesLibpqCompat = url.searchParams.get("uselibpqcompat") === "true";

  if (
    !usesLibpqCompat &&
    (sslMode === "prefer" || sslMode === "require" || sslMode === "verify-ca")
  ) {
    url.searchParams.set("sslmode", "verify-full");
  }

  return url.toString();
}

export function getPool(): Pool {
  if (_pool) return _pool;
  _pool =
    globalForDb.__dbPool ??
    new Pool({
      connectionString: normalizeSslMode(process.env.DATABASE_URL),
      ssl: { rejectUnauthorized: true },
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });
  if (process.env.NODE_ENV !== "production") {
    globalForDb.__dbPool = _pool;
  }
  return _pool;
}

export const pool = {
  query: (text: string, params?: unknown[]) => getPool().query(text, params),
  end: () => getPool().end(),
  on: (event: string, listener: (...args: unknown[]) => void) =>
    getPool().on(event as never, listener as never),
} as unknown as Pool;

export async function query<T = unknown>(
  text: string,
  params?: unknown[]
): Promise<T[]> {
  const res = await getPool().query(text, params);
  return res.rows as T[];
}

export async function queryOne<T = unknown>(
  text: string,
  params?: unknown[]
): Promise<T | null> {
  const rows = await query<T>(text, params);
  return rows[0] ?? null;
}
