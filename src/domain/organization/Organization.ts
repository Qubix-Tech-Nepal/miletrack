import { Entity } from '../common/Entity.ts';
import { DistanceUnit } from '../common/Distance.ts';
import { ValidationError } from '../errors/DomainError.ts';

export type OrgStatus = 'TRIAL' | 'ACTIVE' | 'SUSPENDED' | 'ARCHIVED';

export interface OrganizationProps {
  id: string;
  name: string;
  slug: string;
  jurisdictionProfileId?: string | null;
  status?: OrgStatus;
  defaultCurrency?: string;
  distanceUnit?: DistanceUnit;
  retentionPolicyMonths?: number;
  settings?: Readonly<Record<string, unknown>>;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Organization extends Entity<string> {
  private _name: string;
  private _slug: string;
  private _jurisdictionProfileId: string | null;
  private _status: OrgStatus;
  private _defaultCurrency: string;
  private _distanceUnit: DistanceUnit;
  private _retentionPolicyMonths: number;
  private _settings: Record<string, unknown>;

  constructor(props: OrganizationProps) {
    super(props.id, props.createdAt, props.updatedAt);
    if (!props.name || props.name.trim().length === 0) {
      throw new ValidationError('Organization name cannot be empty.');
    }
    if (!props.slug || !/^[a-z0-9-]+$/.test(props.slug)) {
      throw new ValidationError(`Invalid organization slug: '${props.slug}'. Must be alphanumeric with dashes.`);
    }
    this._name = props.name.trim();
    this._slug = props.slug.toLowerCase().trim();
    this._jurisdictionProfileId = props.jurisdictionProfileId ?? null;
    this._status = props.status ?? 'TRIAL';
    this._defaultCurrency = (props.defaultCurrency ?? 'USD').toUpperCase();
    this._distanceUnit = props.distanceUnit ?? 'MILES';
    this._retentionPolicyMonths = props.retentionPolicyMonths ?? 84;
    this._settings = props.settings ? { ...props.settings } : {};
  }

  public get name(): string {
    return this._name;
  }

  public get slug(): string {
    return this._slug;
  }

  public get jurisdictionProfileId(): string | null {
    return this._jurisdictionProfileId;
  }

  public get status(): OrgStatus {
    return this._status;
  }

  public get defaultCurrency(): string {
    return this._defaultCurrency;
  }

  public get distanceUnit(): DistanceUnit {
    return this._distanceUnit;
  }

  public get retentionPolicyMonths(): number {
    return this._retentionPolicyMonths;
  }

  public get settings(): Readonly<Record<string, unknown>> {
    return Object.freeze({ ...this._settings });
  }

  public updateConfig(
    name: string,
    defaultCurrency: string,
    distanceUnit: DistanceUnit,
    retentionPolicyMonths?: number,
    settings?: Record<string, unknown>
  ): void {
    if (!name || name.trim().length === 0) {
      throw new ValidationError('Organization name cannot be empty.');
    }
    this._name = name.trim();
    this._defaultCurrency = defaultCurrency.toUpperCase();
    this._distanceUnit = distanceUnit;
    if (retentionPolicyMonths !== undefined) {
      if (retentionPolicyMonths <= 0) {
        throw new ValidationError('Retention policy months must be greater than zero.');
      }
      this._retentionPolicyMonths = retentionPolicyMonths;
    }
    if (settings) {
      this._settings = { ...this._settings, ...settings };
    }
    this._updatedAt = new Date();
  }

  public setStatus(status: OrgStatus): void {
    this._status = status;
    this._updatedAt = new Date();
  }
}
