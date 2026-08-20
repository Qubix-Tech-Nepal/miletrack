import { TenantScopedEntity } from '../common/TenantScopedEntity.ts';
import { ValidationError } from '../errors/DomainError.ts';

export interface TeamProps {
  id: string;
  organizationId: string;
  departmentId: string;
  name: string;
  leadMemberId?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Team extends TenantScopedEntity<string> {
  private readonly _departmentId: string;
  private _name: string;
  private _leadMemberId: string | null;

  constructor(props: TeamProps) {
    super(props.id, props.organizationId, props.createdAt, props.updatedAt);
    if (!props.departmentId) {
      throw new ValidationError('Team must be assigned to a departmentId.');
    }
    if (!props.name || props.name.trim().length === 0) {
      throw new ValidationError('Team name cannot be empty.');
    }
    this._departmentId = props.departmentId;
    this._name = props.name.trim();
    this._leadMemberId = props.leadMemberId ?? null;
  }

  public get departmentId(): string {
    return this._departmentId;
  }

  public get name(): string {
    return this._name;
  }

  public get leadMemberId(): string | null {
    return this._leadMemberId;
  }

  public update(name: string, leadMemberId?: string | null): void {
    if (!name || name.trim().length === 0) {
      throw new ValidationError('Team name cannot be empty.');
    }
    this._name = name.trim();
    this._leadMemberId = leadMemberId ?? null;
    this._updatedAt = new Date();
  }

  public setLead(leadMemberId: string | null): void {
    this._leadMemberId = leadMemberId;
    this._updatedAt = new Date();
  }
}
