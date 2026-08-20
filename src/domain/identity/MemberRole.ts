import { TenantScopedEntity } from '../common/TenantScopedEntity.ts';
import { ValidationError } from '../errors/DomainError.ts';

export interface MemberRoleProps {
  organizationId: string;
  orgMemberId: string;
  roleId: string;
  createdAt?: Date;
}

export class MemberRole extends TenantScopedEntity<string> {
  private readonly _orgMemberId: string;
  private readonly _roleId: string;

  constructor(props: MemberRoleProps) {
    // Composite ID representation: `${orgMemberId}:${roleId}`
    super(`${props.orgMemberId}:${props.roleId}`, props.organizationId, props.createdAt);
    if (!props.orgMemberId || !props.roleId) {
      throw new ValidationError('MemberRole must have both orgMemberId and roleId.');
    }
    this._orgMemberId = props.orgMemberId;
    this._roleId = props.roleId;
  }

  public get orgMemberId(): string {
    return this._orgMemberId;
  }

  public get roleId(): string {
    return this._roleId;
  }
}
