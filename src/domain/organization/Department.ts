import { TenantScopedEntity } from '../common/TenantScopedEntity.ts';
import { ValidationError } from '../errors/DomainError.ts';

export interface DepartmentProps {
  id: string;
  organizationId: string;
  name: string;
  code?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Department extends TenantScopedEntity<string> {
  private _name: string;
  private _code: string | null;

  constructor(props: DepartmentProps) {
    super(props.id, props.organizationId, props.createdAt, props.updatedAt);
    if (!props.name || props.name.trim().length === 0) {
      throw new ValidationError('Department name cannot be empty.');
    }
    this._name = props.name.trim();
    this._code = props.code ? props.code.trim().toUpperCase() : null;
  }

  public get name(): string {
    return this._name;
  }

  public get code(): string | null {
    return this._code;
  }

  public update(name: string, code?: string | null): void {
    if (!name || name.trim().length === 0) {
      throw new ValidationError('Department name cannot be empty.');
    }
    this._name = name.trim();
    this._code = code ? code.trim().toUpperCase() : null;
    this._updatedAt = new Date();
  }
}
