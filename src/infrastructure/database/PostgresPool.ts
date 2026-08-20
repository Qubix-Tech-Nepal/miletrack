import pg from 'pg';
import { getEnv } from '../config/env';
import type { IDatabaseClient } from './DatabaseClient';

const { Pool } = pg;

let globalPool: pg.Pool | null = null;

export interface PoolConfigOptions {
  connectionString?: string;
  min?: number;
  max?: number;
  idleTimeoutMillis?: number;
  connectionTimeoutMillis?: number;
  ssl?: boolean | pg.ConnectionConfig['ssl'];
}

export function createPostgresPool(customOptions?: PoolConfigOptions): pg.Pool {
  const env = getEnv();
  const connectionString = customOptions?.connectionString || env.DATABASE_URL;

  const poolConfig: pg.PoolConfig = {
    connectionString,
    min: customOptions?.min ?? env.DB_POOL_MIN,
    max: customOptions?.max ?? env.DB_POOL_MAX,
    idleTimeoutMillis: customOptions?.idleTimeoutMillis ?? env.DB_IDLE_TIMEOUT_MS,
    connectionTimeoutMillis: customOptions?.connectionTimeoutMillis ?? env.DB_CONNECTION_TIMEOUT_MS,
  };

  if (process.env.NODE_ENV === 'production' && !connectionString?.includes('localhost')) {
    poolConfig.ssl = customOptions?.ssl ?? { rejectUnauthorized: false };
  }

  const pool = new Pool(poolConfig);

  pool.on('error', (err) => {
    console.error('Unexpected idle client error on PostgreSQL pool:', err);
  });

  return pool;
}

export function getPool(): pg.Pool {
  if (!globalPool) {
    globalPool = createPostgresPool();
  }
  return globalPool;
}

export function setCustomPool(pool: pg.Pool | null): void {
  globalPool = pool;
}

export async function closePool(): Promise<void> {
  if (globalPool) {
    await globalPool.end();
    globalPool = null;
  }
}

export async function checkDatabaseHealth(clientOrPool?: IDatabaseClient): Promise<{
  healthy: boolean;
  latencyMs: number;
  error?: string;
  timestamp: string;
}> {
  const start = Date.now();
  try {
    const target = clientOrPool || getPool();
    const res = await target.query('SELECT 1 as health_check, NOW() as current_time');
    const latencyMs = Date.now() - start;
    return {
      healthy: res.rows.length > 0,
      latencyMs,
      timestamp: new Date().toISOString(),
    };
  } catch (err: any) {
    const latencyMs = Date.now() - start;
    return {
      healthy: false,
      latencyMs,
      error: err?.message || 'Database health check failed',
      timestamp: new Date().toISOString(),
    };
  }
}
