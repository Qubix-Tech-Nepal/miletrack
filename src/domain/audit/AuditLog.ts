import { TenantScopedEntity } from '../common/TenantScopedEntity.ts';
import { ValidationError } from '../errors/DomainError.ts';

export type AuditCategory = 'AUTH' | 'MEMBERSHIP' | 'TRIP' | 'SUBMISSION' | 'APPROVAL' | 'FINANCE' | 'POLICY' | 'SECURITY';

export interface AuditLogProps {
  id: string;
  organizationId: string;
  actorUserId?: string | null;
  actorMemberId?: string | null;
  eventCategory: AuditCategory;
  actionName: string;
  targetEntityType: string;
  targetEntityId: string;
  correlationId?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  payloadBefore?: Readonly<Record<string, unknown>> | null;
  payloadAfter?: Readonly<Record<string, unknown>> | null;
  createdAt?: Date;
}

/**
 * Immutable AuditLog Entity.
 * Once created, audit logs can never be updated or deleted.
 */
export class AuditLog extends TenantScopedEntity<string> {
  private readonly _actorUserId: string | null;
  private readonly _actorMemberId: string | null;
  private readonly _eventCategory: AuditCategory;
  private readonly _actionName: string;
  private readonly _targetEntityType: string;
  private readonly _targetEntityId: string;
  private readonly _correlationId: string | null;
  private readonly _ipAddress: string | null;
  private readonly _userAgent: string | null;
  private readonly _payloadBefore: Record<string, unknown> | null;
  private readonly _payloadAfter: Record<string, unknown> | null;

  constructor(props: AuditLogProps) {
    super(props.id, props.organizationId, props.createdAt);
    if (!props.actionName || props.actionName.trim().length === 0) {
      throw new ValidationError('AuditLog must have an actionName.');
    }
    if (!props.targetEntityType || !props.targetEntityId) {
      throw new ValidationError('AuditLog must reference a target entity type and id.');
    }

    this._actorUserId = props.actorUserId ?? null;
    this._actorMemberId = props.actorMemberId ?? null;
    this._eventCategory = props.eventCategory;
    this._actionName = props.actionName.trim();
    this._targetEntityType = props.targetEntityType.trim();
    this._targetEntityId = props.targetEntityId;
    this._correlationId = props.correlationId ?? null;
    this._ipAddress = props.ipAddress ?? null;
    this._userAgent = props.userAgent ?? null;
    this._payloadBefore = props.payloadBefore ? { ...props.payloadBefore } : null;
    this._payloadAfter = props.payloadAfter ? { ...props.payloadAfter } : null;
    Object.freeze(this);
  }

  public get actorUserId(): string | null {
    return this._actorUserId;
  }

  public get actorMemberId(): string | null {
    return this._actorMemberId;
  }

  public get eventCategory(): AuditCategory {
    return this._eventCategory;
  }

  public get actionName(): string {
    return this._actionName;
  }

  public get targetEntityType(): string {
    return this._targetEntityType;
  }

  public get targetEntityId(): string {
    return this._targetEntityId;
  }

  public get correlationId(): string | null {
    return this._correlationId;
  }

  public get ipAddress(): string | null {
    return this._ipAddress;
  }

  public get userAgent(): string | null {
    return this._userAgent;
  }

  public get payloadBefore(): Readonly<Record<string, unknown>> | null {
    return this._payloadBefore ? Object.freeze({ ...this._payloadBefore }) : null;
  }

  public get payloadAfter(): Readonly<Record<string, unknown>> | null {
    return this._payloadAfter ? Object.freeze({ ...this._payloadAfter }) : null;
  }
}
