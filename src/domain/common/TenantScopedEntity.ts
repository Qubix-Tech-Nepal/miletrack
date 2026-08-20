import { Entity } from './Entity.ts';
import { ValidationError } from '../errors/DomainError.ts';

/**
 * Base class for all domain entities belonging to a specific tenant (Organization).
 * A TenantScopedEntity CANNOT be constructed without a valid, non-empty organizationId.
 */
export abstract class TenantScopedEntity<TId = string> extends Entity<TId> {
  protected readonly _organizationId: string;

  constructor(id: TId, organizationId: string, createdAt?: Date, updatedAt?: Date) {
    super(id, createdAt, updatedAt);
    if (!organizationId || organizationId.trim().length === 0) {
      throw new ValidationError('TenantScopedEntity cannot be constructed without an organizationId.');
    }
    this._organizationId = organizationId;
  }

  public get organizationId(): string {
    return this._organizationId;
  }

  /**
   * Asserts that an operation or entity matches the same organization context.
   */
  public assertSameTenant(targetOrgId: string): void {
    if (this._organizationId !== targetOrgId) {
      throw new ValidationError(
        `Cross-tenant violation: Entity belongs to org '${this._organizationId}', but received '${targetOrgId}'.`
      );
    }
  }
}
