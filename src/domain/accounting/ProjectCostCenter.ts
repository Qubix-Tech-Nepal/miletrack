import { TenantScopedEntity } from '../common/TenantScopedEntity.ts';
import { ValidationError } from '../errors/DomainError.ts';

export interface ProjectCostCenterProps {
  id: string;
  organizationId: string;
  code: string;
  name: string;
  clientName?: string | null;
  billable?: boolean;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export class ProjectCostCenter extends TenantScopedEntity<string> {
  private readonly _code: string;
  private _name: string;
  private _clientName: string | null;
  private _billable: boolean;
  private _isActive: boolean;

  constructor(props: ProjectCostCenterProps) {
    super(props.id, props.organizationId, props.createdAt, props.updatedAt);
    if (!props.code || props.code.trim().length === 0) {
      throw new ValidationError('Project cost center code cannot be empty.');
    }
    if (!props.name || props.name.trim().length === 0) {
      throw new ValidationError('Project cost center name cannot be empty.');
    }

    this._code = props.code.trim().toUpperCase();
    this._name = props.name.trim();
    this._clientName = props.clientName ?? null;
    this._billable = props.billable ?? true;
    this._isActive = props.isActive ?? true;
  }

  public get code(): string {
    return this._code;
  }

  public get name(): string {
    return this._name;
  }

  public get clientName(): string | null {
    return this._clientName;
  }

  public get billable(): boolean {
    return this._billable;
  }

  public get isActive(): boolean {
    return this._isActive;
  }

  public update(name: string, clientName?: string | null, billable?: boolean, isActive?: boolean): void {
    if (!name || name.trim().length === 0) {
      throw new ValidationError('Project cost center name cannot be empty.');
    }
    this._name = name.trim();
    this._clientName = clientName ?? null;
    if (billable !== undefined) this._billable = billable;
    if (isActive !== undefined) this._isActive = isActive;
    this._updatedAt = new Date();
  }
}
