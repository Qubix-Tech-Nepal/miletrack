import type { IDatabaseClient } from '../database/DatabaseClient';
import { getPool } from '../database/PostgresPool';
import { validateTenantId } from '../database/TenantSession';

export abstract class BasePostgresRepository {
  protected client: IDatabaseClient;

  constructor(customClient?: IDatabaseClient) {
    this.client = customClient || getPool();
  }

  /**
   * Sets or switches the client used by this repository instance (e.g. for transactions).
   */
  public withClient(client: IDatabaseClient): this {
    this.client = client;
    return this;
  }

  protected validateTenant(organizationId: string): void {
    validateTenantId(organizationId);
  }

  protected toDate(val: any): Date | null {
    if (!val) return null;
    if (val instanceof Date) return val;
    return new Date(val);
  }

  protected toNonNullDate(val: any, fallback = new Date()): Date {
    if (!val) return fallback;
    if (val instanceof Date) return val;
    return new Date(val);
  }

  protected toNumber(val: any, fallback = 0): number {
    if (val === null || val === undefined || isNaN(Number(val))) return fallback;
    return Number(val);
  }
}
