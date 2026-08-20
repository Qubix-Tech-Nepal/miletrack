import { TenantScopedEntity } from '../common/TenantScopedEntity.ts';
import { ValidationError } from '../errors/DomainError.ts';

export interface TeamMemberProps {
  organizationId: string;
  teamId: string;
  orgMemberId: string;
  isPrimaryTeam?: boolean;
  createdAt?: Date;
}

export class TeamMember extends TenantScopedEntity<string> {
  private readonly _teamId: string;
  private readonly _orgMemberId: string;
  private _isPrimaryTeam: boolean;

  constructor(props: TeamMemberProps) {
    // Composite ID: `${teamId}:${orgMemberId}`
    super(`${props.teamId}:${props.orgMemberId}`, props.organizationId, props.createdAt);
    if (!props.teamId || !props.orgMemberId) {
      throw new ValidationError('TeamMember must have both teamId and orgMemberId.');
    }
    this._teamId = props.teamId;
    this._orgMemberId = props.orgMemberId;
    this._isPrimaryTeam = props.isPrimaryTeam ?? true;
  }

  public get teamId(): string {
    return this._teamId;
  }

  public get orgMemberId(): string {
    return this._orgMemberId;
  }

  public get isPrimaryTeam(): boolean {
    return this._isPrimaryTeam;
  }

  public setPrimary(isPrimary: boolean): void {
    this._isPrimaryTeam = isPrimary;
    this._updatedAt = new Date();
  }
}
