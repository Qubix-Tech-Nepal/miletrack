import { Entity } from '../common/Entity.ts';
import { ValidationError } from '../errors/DomainError.ts';

export interface RoleProps {
  id: string;
  organizationId?: string | null; // NULL for system platform role, set for tenant custom role
  key: string;
  name: string;
  description?: string | null;
  isSystemRole?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Role extends Entity<string> {
  private readonly _organizationId: string | null;
  private readonly _key: string;
  private _name: string;
  private _description: string | null;
  private readonly _isSystemRole: boolean;

  constructor(props: RoleProps) {
    super(props.id, props.createdAt, props.updatedAt);
    if (!props.key || props.key.trim().length === 0) {
      throw new ValidationError('Role key cannot be empty.');
    }
    if (!props.name || props.name.trim().length === 0) {
      throw new ValidationError('Role name cannot be empty.');
    }
    this._organizationId = props.organizationId ?? null;
    this._key = props.key.toUpperCase().trim();
    this._name = props.name.trim();
    this._description = props.description ?? null;
    this._isSystemRole = props.isSystemRole ?? (this._organizationId === null);
  }

  public get organizationId(): string | null {
    return this._organizationId;
  }

  public get key(): string {
    return this._key;
  }

  public get name(): string {
    return this._name;
  }

  public get description(): string | null {
    return this._description;
  }

  public get isSystemRole(): boolean {
    return this._isSystemRole;
  }

  public get isTenantCustomRole(): boolean {
    return this._organizationId !== null;
  }

  public updateDetails(name: string, description?: string | null): void {
    if (this._isSystemRole) {
      throw new ValidationError('System roles cannot be modified by tenant.');
    }
    if (!name || name.trim().length === 0) {
      throw new ValidationError('Role name cannot be empty.');
    }
    this._name = name.trim();
    this._description = description ?? null;
    this._updatedAt = new Date();
  }
}
