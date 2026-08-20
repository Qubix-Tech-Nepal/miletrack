import type { IDatabaseClient, ITransactionalDatabaseClient } from './DatabaseClient';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class TenantSessionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'TenantSessionError';
  }
}

export function validateTenantId(organizationId: string): void {
  if (!organizationId || typeof organizationId !== 'string') {
    throw new TenantSessionError('Tenant organization ID is required and must be a string');
  }
  if (!UUID_REGEX.test(organizationId)) {
    throw new TenantSessionError(`Invalid tenant organization UUID format: "${organizationId}"`);
  }
}

/**
 * Sets the transaction-local tenant session variable `app.current_organization_id`.
 * The 3rd parameter `true` ensures it is local to the current transaction block.
 */
export async function setTenantSession(
  client: IDatabaseClient,
  organizationId: string
): Promise<void> {
  validateTenantId(organizationId);
  await client.query("SELECT set_config('app.current_organization_id', $1, true)", [organizationId]);
}

/**
 * Retrieves the active tenant organization ID configured in the current transaction.
 */
export async function getCurrentTenantSession(
  client: IDatabaseClient
): Promise<string | null> {
  const result = await client.query<{ current_tenant: string | null }>(
    "SELECT current_setting('app.current_organization_id', true) as current_tenant"
  );
  return result.rows[0]?.current_tenant || null;
}
