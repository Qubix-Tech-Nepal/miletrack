import type pg from 'pg';
import type { IUnitOfWork } from '../../application/ports/UnitOfWork';
import type { IDatabaseClient } from './DatabaseClient';
import { getPool } from './PostgresPool';
import { setTenantSession, validateTenantId } from './TenantSession';

export interface ITransactionContext {
  client: IDatabaseClient;
  organizationId?: string;
}

export class TransactionManager implements IUnitOfWork {
  private client: pg.PoolClient | null = null;
  private pool: pg.Pool;
  private inTransaction = false;
  private currentOrgId?: string;

  constructor(customPool?: pg.Pool) {
    this.pool = customPool || getPool();
  }

  public async start(organizationId?: string): Promise<void> {
    if (this.inTransaction) {
      throw new Error('Transaction is already active on this UnitOfWork instance');
    }
    this.client = await this.pool.connect();
    await this.client.query('BEGIN');
    this.inTransaction = true;

    if (organizationId) {
      validateTenantId(organizationId);
      this.currentOrgId = organizationId;
      await setTenantSession(this.client, organizationId);
    }
  }

  public async commit(): Promise<void> {
    if (!this.inTransaction || !this.client) {
      throw new Error('Cannot commit: no active transaction');
    }
    try {
      await this.client.query('COMMIT');
    } finally {
      this.client.release();
      this.client = null;
      this.inTransaction = false;
      this.currentOrgId = undefined;
    }
  }

  public async rollback(): Promise<void> {
    if (!this.inTransaction || !this.client) {
      return; // Safe idempotent rollback
    }
    try {
      await this.client.query('ROLLBACK');
    } finally {
      this.client.release();
      this.client = null;
      this.inTransaction = false;
      this.currentOrgId = undefined;
    }
  }

  /**
   * Executes work inside an atomic database transaction with optional tenant isolation.
   */
  public async runInTransaction<T>(
    work: (transactionContext: ITransactionContext) => Promise<T>,
    organizationId?: string
  ): Promise<T> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      if (organizationId) {
        validateTenantId(organizationId);
        await setTenantSession(client, organizationId);
      }

      const result = await work({
        client,
        organizationId,
      });

      await client.query('COMMIT');
      return result;
    } catch (error) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackErr) {
        console.error('Error during transaction rollback:', rollbackErr);
      }
      throw error;
    } finally {
      client.release();
    }
  }

  public getActiveClient(): IDatabaseClient {
    if (!this.inTransaction || !this.client) {
      return this.pool;
    }
    return this.client;
  }

  public getActiveOrganizationId(): string | undefined {
    return this.currentOrgId;
  }
}
