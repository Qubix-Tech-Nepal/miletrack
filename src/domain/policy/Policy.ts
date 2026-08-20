import { TenantScopedEntity } from '../common/TenantScopedEntity.ts';
import { ValidationError } from '../errors/DomainError.ts';

export type PolicyScope = 'ORGANIZATION_WIDE' | 'DEPARTMENT' | 'TEAM' | 'ROLE';

export interface PolicyProps {
  id: string;
  organizationId: string;
  name: string;
  description?: string | null;
  scope?: PolicyScope;
  version?: number;
  isActive?: boolean;
  priority?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Policy extends TenantScopedEntity<string> {
  private _name: string;
  private _description: string | null;
  private _scope: PolicyScope;
  private _version: number;
  private _isActive: boolean;
  private _priority: number;

  constructor(props: PolicyProps) {
    super(props.id, props.organizationId, props.createdAt, props.updatedAt);
    if (!props.name || props.name.trim().length === 0) {
      throw new ValidationError('Policy name cannot be empty.');
    }

    this._name = props.name.trim();
    this._description = props.description ?? null;
    this._scope = props.scope ?? 'ORGANIZATION_WIDE';
    this._version = props.version ?? 1;
    this._isActive = props.isActive ?? true;
    this._priority = props.priority ?? 100;
  }

  public get name(): string {
    return this._name;
  }

  public get description(): string | null {
    return this._description;
  }

  public get scope(): PolicyScope {
    return this._scope;
  }

  public get version(): number {
    return this._version;
  }

  public get isActive(): boolean {
    return this._isActive;
  }

  public get priority(): number {
    return this._priority;
  }

  public update(props: Partial<Pick<PolicyProps, 'name' | 'description' | 'scope' | 'isActive' | 'priority'>>): void {
    if (props.name !== undefined) {
      if (!props.name.trim()) throw new ValidationError('Policy name cannot be empty.');
      this._name = props.name.trim();
    }
    if (props.description !== undefined) this._description = props.description;
    if (props.scope !== undefined) this._scope = props.scope;
    if (props.isActive !== undefined) this._isActive = props.isActive;
    if (props.priority !== undefined) this._priority = props.priority;
    this._version += 1;
    this._updatedAt = new Date();
  }
}
