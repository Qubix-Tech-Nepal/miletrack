import crypto from 'crypto';
import type { IDatabaseClient } from '../database/DatabaseClient';
import { getPool } from '../database/PostgresPool';
import { validateTenantId } from '../database/TenantSession';

export type IdempotencyStatus = 'PROCESSING' | 'COMPLETED' | 'FAILED';

export interface IdempotencyRecord {
  id: string;
  organizationId: string;
  idempotencyKey: string;
  requestHash: string;
  status: IdempotencyStatus;
  responseStatus?: number;
  responsePayload?: any;
  createdAt: Date;
  expiresAt: Date;
}

export class IdempotencyConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'IdempotencyConflictError';
  }
}

export class IdempotencyHashMismatchError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'IdempotencyHashMismatchError';
  }
}

export class IdempotencyManager {
  private client: IDatabaseClient;

  constructor(customClient?: IDatabaseClient) {
    this.client = customClient || getPool();
  }

  /**
   * Generates a deterministic SHA-256 hash of the request payload or params.
   */
  public static hashPayload(payload: any): string {
    const serialized = typeof payload === 'string' ? payload : JSON.stringify(payload || {});
    return crypto.createHash('sha256').update(serialized).digest('hex');
  }

  /**
   * Executes an operation with idempotency enforcement.
   *
   * @param organizationId Tenant organization ID
   * @param idempotencyKey Client-supplied unique key
   * @param payload Request payload for hash verification
   * @param operation Async function to execute
   * @param ttlSeconds Expiration window in seconds (default 86400 = 24h)
   */
  public async execute<T>(
    organizationId: string,
    idempotencyKey: string,
    payload: any,
    operation: () => Promise<{ status: number; data: T }>,
    ttlSeconds = 86400
  ): Promise<{ status: number; data: T; cached: boolean }> {
    validateTenantId(organizationId);

    if (!idempotencyKey || typeof idempotencyKey !== 'string' || idempotencyKey.trim().length === 0) {
      throw new Error('Idempotency key must be a non-empty string');
    }

    const requestHash = IdempotencyManager.hashPayload(payload);

    // 1. Check existing record
    const existing = await this.client.query<{
      id: string;
      organization_id: string;
      idempotency_key: string;
      request_hash: string;
      status: IdempotencyStatus;
      response_status: number | null;
      response_payload: any;
      expires_at: Date;
    }>(
      `SELECT id, organization_id, idempotency_key, request_hash, status, response_status, response_payload, expires_at
       FROM idempotency_keys
       WHERE organization_id = $1 AND idempotency_key = $2`,
      [organizationId, idempotencyKey]
    );

    if (existing.rows.length > 0) {
      const record = existing.rows[0];

      // Check expiry
      if (new Date(record.expires_at) > new Date()) {
        // Check hash mismatch
        if (record.request_hash !== requestHash) {
          throw new IdempotencyHashMismatchError(
            `Idempotency key '${idempotencyKey}' was previously used with a different request payload.`
          );
        }

        if (record.status === 'COMPLETED') {
          return {
            status: record.response_status || 200,
            data: record.response_payload as T,
            cached: true,
          };
        }

        if (record.status === 'PROCESSING') {
          throw new IdempotencyConflictError(
            `A request with idempotency key '${idempotencyKey}' is currently being processed.`
          );
        }
      }
    }

    // 2. Insert or replace processing record
    const expiresAt = new Date(Date.now() + ttlSeconds * 1000);
    await this.client.query(
      `INSERT INTO idempotency_keys (organization_id, idempotency_key, request_hash, status, expires_at)
       VALUES ($1, $2, $3, 'PROCESSING', $4)
       ON CONFLICT (organization_id, idempotency_key)
       DO UPDATE SET request_hash = $3, status = 'PROCESSING', response_status = NULL, response_payload = NULL, expires_at = $4`,
      [organizationId, idempotencyKey, requestHash, expiresAt]
    );

    // 3. Execute business logic
    try {
      const result = await operation();

      // 4. Mark as completed
      await this.client.query(
        `UPDATE idempotency_keys
         SET status = 'COMPLETED', response_status = $1, response_payload = $2
         WHERE organization_id = $3 AND idempotency_key = $4`,
        [result.status, JSON.stringify(result.data), organizationId, idempotencyKey]
      );

      return {
        status: result.status,
        data: result.data,
        cached: false,
      };
    } catch (err) {
      // 5. Mark as failed on error
      await this.client.query(
        `UPDATE idempotency_keys
         SET status = 'FAILED'
         WHERE organization_id = $1 AND idempotency_key = $2`,
        [organizationId, idempotencyKey]
      );
      throw err;
    }
  }
}
