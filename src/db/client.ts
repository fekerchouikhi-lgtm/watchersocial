import { Pool } from "pg";

export type Row = Record<string, unknown>;

export type QueryFn = <T extends Row = Row>(
  text: string,
  params?: readonly unknown[],
) => Promise<{ rows: T[] }>;

export type SqlClient = {
  query: QueryFn;
  transaction<T>(fn: (tx: QueryFn) => Promise<T>): Promise<T>;
};

declare global {
  // eslint-disable-next-line no-var
  var __watcherForumDb: SqlClient | undefined;
}

declare function require(name: string): any;

type CloudflareEnv = {
  HYPERDRIVE?: {
    connectionString: string;
  };
};

function cloudflareContext(): {
  env: CloudflareEnv;
  ctx: any;
} | null {
  try {
    const mod = require("@opennextjs/" + "cloudflare");
    const context = mod.getCloudflareContext();

    return {
      env: context.env as CloudflareEnv,
      ctx: context.ctx,
    };
  } catch (error) {
    console.error("[DB] Cloudflare context error:", error);
    return null;
  }
}

/**
 * TLS options for the PostgreSQL pool (Node path only).
 */
export function postgresSsl(connectionString: string): {
  rejectUnauthorized: true;
  ca?: string;
} | undefined {
  let ca = process.env.PGSSL_CA?.replace(/\\n/g, "\n").trim();

  if (!ca) {
    const caFile = process.env.PGSSL_CA_FILE?.trim();

    if (caFile) {
      try {
        const fs = require("node:" + "fs");

        ca = String(fs.readFileSync(caFile, "utf8"))
          .replace(/\\n/g, "\n")
          .trim();
      } catch {
        ca = undefined;
      }
    }
  }

  const pgssl = process.env.PGSSL?.trim().toLowerCase();

  let urlMode: string | null = null;

  try {
    urlMode =
      new URL(connectionString)
        .searchParams.get("sslmode")
        ?.toLowerCase() ?? null;
  } catch {
    urlMode = null;
  }

  if (pgssl === "disable" || urlMode === "disable") {
    return undefined;
  }

  const wantsTls =
    pgssl === "require" ||
    pgssl === "verify-ca" ||
    pgssl === "verify-full" ||
    urlMode === "require" ||
    urlMode === "verify-ca" ||
    urlMode === "verify-full" ||
    urlMode === "no-verify" ||
    connectionString.includes("supabase") ||
    Boolean(ca);

  if (!wantsTls) {
    return undefined;
  }

  return ca
    ? { rejectUnauthorized: true, ca }
    : { rejectUnauthorized: true };
}

/**
 * Hyperdrive PostgreSQL client.
 *
 * A fresh PostgreSQL Client is created for each query
 * and transaction. Hyperdrive manages connection pooling.
 */
function createHyperdriveClient(
  connectionString: string,
): SqlClient {
  const { Client } = require("pg");

  const queryFn = async (
    text: string,
    params?: readonly unknown[],
  ) => {
    const client = new Client({
      connectionString,
      ssl: false,
    });

    try {
      await client.connect();

      const result = await client.query(
        text,
        params ? [...params] : undefined,
      );

      return {
        rows: result.rows,
      };
    } finally {
      try {
        await client.end();
      } catch (error) {
        console.error("[DB] Hyperdrive client cleanup error:", error);
      }
    }
  };

  const transaction: SqlClient["transaction"] = async (fn) => {
    const client = new Client({
      connectionString,
      ssl: false,
    });

    try {
      await client.connect();

      await client.query("begin");

      const txQuery = async (
        text: string,
        params?: readonly unknown[],
      ) => {
        const result = await client.query(
          text,
          params ? [...params] : undefined,
        );

        return {
          rows: result.rows,
        };
      };

      const value = await fn(txQuery);

      await client.query("commit");

      return value;
    } catch (error) {
      try {
        await client.query("rollback");
      } catch {
        // Ignore rollback errors.
      }

      throw error;
    } finally {
      try {
        await client.end();
      } catch (error) {
        console.error("[DB] Hyperdrive transaction cleanup error:", error);
      }
    }
  };

  return {
    query: queryFn as SqlClient["query"],
    transaction,
  };
}

/**
 * Standard Node.js PostgreSQL client.
 */
function createNodeClient(): SqlClient {
  const connectionString = process.env.DATABASE_URL?.trim();

  if (!connectionString) {
    throw new Error("DATABASE_URL is not set");
  }

  const pool = new Pool({
    connectionString,
    max: 10,
    ssl: postgresSsl(connectionString),
  });

  return {
    query: ((
      text: string,
      params?: readonly unknown[],
    ) =>
      pool.query(
        text,
        params ? [...params] : undefined,
      )) as SqlClient["query"],

    transaction: async (fn) => {
      const client = await pool.connect();

      try {
        await client.query("begin");

        const result = await fn(
          ((
            text: string,
            params?: readonly unknown[],
          ) =>
            client.query(
              text,
              params ? [...params] : undefined,
            )) as QueryFn,
        );

        await client.query("commit");

        return result;
      } catch (error) {
        try {
          await client.query("rollback");
        } catch {
          // Ignore rollback errors.
        }

        throw error;
      } finally {
        client.release();
      }
    },
  };
}

/**
 * Local development database using PGlite.
 * Never use this database inside Cloudflare Workers.
 */
function createPgliteClient(): SqlClient {
  const dataDir =
    process.env.PGLITE_DIR ||
    `${process.cwd()}/.data/pglite`;

  const fs = require("node:" + "fs");

  fs.mkdirSync(dataDir, {
    recursive: true,
  });

  const pgliteModule = require(
    "@electric-sql/" + "pglite",
  );

  const PGlite =
    pgliteModule.PGlite ??
    pgliteModule.default?.PGlite;

  const pglite = new PGlite(dataDir);

  return {
    query: ((
      text: string,
      params?: readonly unknown[],
    ) =>
      pglite.query(
        text,
        params ? [...params] : undefined,
      )) as unknown as SqlClient["query"],

    transaction: async (fn) =>
      pglite.transaction(async (tx: any) =>
        fn(
          ((
            text: string,
            params?: readonly unknown[],
          ) =>
            tx.query(
              text,
              params ? [...params] : undefined,
            )) as unknown as QueryFn,
        ),
      ),
  };
}

/**
 * Main database selector.
 *
 * Production:
 *   Cloudflare Workers -> Hyperdrive only.
 *
 * Development:
 *   Node.js -> DATABASE_URL or local PGlite.
 */
export function db(): SqlClient {
  const cf = cloudflareContext();

  const hyperdriveUrl =
    cf?.env?.HYPERDRIVE?.connectionString?.trim();

  // Detect Cloudflare Workers runtime.
  const isCloudflareWorker =
    typeof navigator !== "undefined" &&
    /Cloudflare-Workers/i.test(navigator.userAgent);

  // Cloudflare Workers: Hyperdrive is mandatory.
  if (isCloudflareWorker) {
    if (!hyperdriveUrl) {
      throw new Error(
        "[DB] HYPERDRIVE binding is missing or unavailable. " +
        "PGlite fallback is disabled in Cloudflare Workers.",
      );
    }

    if (cf?.ctx) {
      const cached = cf.ctx.__watcherForumDb;

      if (cached) {
        return cached as SqlClient;
      }

      const client = createHyperdriveClient(hyperdriveUrl);

      cf.ctx.__watcherForumDb = client;

      return client;
    }

    return createHyperdriveClient(hyperdriveUrl);
  }

  // Local Node.js development.
  if (globalThis.__watcherForumDb) {
    return globalThis.__watcherForumDb;
  }

  const connectionString =
    process.env.DATABASE_URL?.trim();

  const client = connectionString
    ? createNodeClient()
    : createPgliteClient();

  globalThis.__watcherForumDb = client;

  return client;
}