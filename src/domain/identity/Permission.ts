import { Entity } from '../common/Entity.ts';
import { ValidationError } from '../errors/DomainError.ts';

export interface PermissionProps {
  id: string;
  key: string;
  name: string;
  description?: string | null;
  category: string;
  createdAt?: Date;
}

export class Permission extends Entity<string> {
  private readonly _key: string;
  private readonly _name: string;
  private readonly _description: string | null;
  private readonly _category: string;

  constructor(props: PermissionProps) {
    super(props.id, props.createdAt);
    if (!props.key || props.key.trim().length === 0) {
      throw new ValidationError('Permission key cannot be empty.');
    }
    if (!props.name || props.name.trim().length === 0) {
      throw new ValidationError('Permission name cannot be empty.');
    }
    this._key = props.key.trim();
    this._name = props.name.trim();
    this._description = props.description ?? null;
    this._category = props.category.trim();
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

  public get category(): string {
    return this._category;
  }
}
