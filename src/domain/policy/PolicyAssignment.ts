import { TenantScopedEntity } from '../common/TenantScopedEntity.ts';
import { ValidationError } from '../errors/DomainError.ts';

export interface PolicyAssignmentProps {
  id: string;
  organizationId: string;
  policyId: string;
  departmentId?: string | null;
  teamId?: string | null;
  roleId?: string | null;
  createdAt?: Date;
}

export class PolicyAssignment extends TenantScopedEntity<string> {
  private readonly _policyId: string;
  private readonly _departmentId: string | null;
  private readonly _teamId: string | null;
  private readonly _roleId: string | null;

  constructor(props: PolicyAssignmentProps) {
    super(props.id, props.organizationId, props.createdAt);
    if (!props.policyId) throw new ValidationError('PolicyAssignment must have a policyId.');
    this._policyId = props.policyId;
    this._departmentId = props.departmentId ?? null;
    this._teamId = props.teamId ?? null;
    this._roleId = props.roleId ?? null;
  }

  public get policyId(): string {
    return this._policyId;
  }

  public get departmentId(): string | null {
    return this._departmentId;
  }

  public get teamId(): string | null {
    return this._teamId;
  }

  public get roleId(): string | null {
    return this._roleId;
  }
}
