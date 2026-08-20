import { TenantScopedEntity } from '../common/TenantScopedEntity.ts';
import { ValidationError, StateTransitionError } from '../errors/DomainError.ts';

export type MemberStatus = 'INVITED' | 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED';

export interface OrganizationMemberProps {
  id: string;
  organizationId: string;
  userId: string;
  employeeNumber?: string | null;
  status?: MemberStatus;
  invitationToken?: string | null;
  invitationExpiresAt?: Date | null;
  joinedAt?: Date | null;
  deactivatedAt?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

/**
 * OrganizationMember Entity represents the tenant membership anchor.
 * Connects a global User to a specific Organization tenant with employee details and status.
 */
export class OrganizationMember extends TenantScopedEntity<string> {
  private readonly _userId: string;
  private _employeeNumber: string | null;
  private _status: MemberStatus;
  private _invitationToken: string | null;
  private _invitationExpiresAt: Date | null;
  private _joinedAt: Date | null;
  private _deactivatedAt: Date | null;

  constructor(props: OrganizationMemberProps) {
    super(props.id, props.organizationId, props.createdAt, props.updatedAt);
    if (!props.userId) {
      throw new ValidationError('OrganizationMember must be associated with a valid userId.');
    }
    this._userId = props.userId;
    this._employeeNumber = props.employeeNumber ?? null;
    this._status = props.status ?? 'INVITED';
    this._invitationToken = props.invitationToken ?? null;
    this._invitationExpiresAt = props.invitationExpiresAt ? new Date(props.invitationExpiresAt.getTime()) : null;
    this._joinedAt = props.joinedAt ? new Date(props.joinedAt.getTime()) : null;
    this._deactivatedAt = props.deactivatedAt ? new Date(props.deactivatedAt.getTime()) : null;
  }

  public get userId(): string {
    return this._userId;
  }

  public get employeeNumber(): string | null {
    return this._employeeNumber;
  }

  public get status(): MemberStatus {
    return this._status;
  }

  public get invitationToken(): string | null {
    return this._invitationToken;
  }

  public get invitationExpiresAt(): Date | null {
    return this._invitationExpiresAt ? new Date(this._invitationExpiresAt.getTime()) : null;
  }

  public get joinedAt(): Date | null {
    return this._joinedAt ? new Date(this._joinedAt.getTime()) : null;
  }

  public get deactivatedAt(): Date | null {
    return this._deactivatedAt ? new Date(this._deactivatedAt.getTime()) : null;
  }

  public get isActive(): boolean {
    return this._status === 'ACTIVE';
  }

  public activate(): void {
    if (this._status === 'DEACTIVATED') {
      throw new StateTransitionError('OrganizationMember', this._status, 'ACTIVE', 'Deactivated member cannot be directly reactivated.');
    }
    this._status = 'ACTIVE';
    this._joinedAt = this._joinedAt ?? new Date();
    this._invitationToken = null;
    this._updatedAt = new Date();
  }

  public suspend(): void {
    if (this._status !== 'ACTIVE') {
      throw new StateTransitionError('OrganizationMember', this._status, 'SUSPENDED', 'Only active members can be suspended.');
    }
    this._status = 'SUSPENDED';
    this._updatedAt = new Date();
  }

  public deactivate(): void {
    this._status = 'DEACTIVATED';
    this._deactivatedAt = new Date();
    this._updatedAt = new Date();
  }

  public updateEmployeeNumber(employeeNumber?: string | null): void {
    this._employeeNumber = employeeNumber ?? null;
    this._updatedAt = new Date();
  }
}
