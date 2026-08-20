import { Entity } from '../common/Entity.ts';
import { DistanceUnit } from '../common/Distance.ts';
import { ValidationError } from '../errors/DomainError.ts';

export interface JurisdictionProfileProps {
  id: string;
  jurisdictionCode: string; // e.g. 'US_IRS', 'UK_HMRC', 'CA_CRA'
  countryCode: string; // e.g. 'USA', 'GBR', 'CAN'
  name: string;
  defaultDistanceUnit?: DistanceUnit;
  defaultCurrency?: string;
  taxYearStartMonth?: number;
  description?: string | null;
  rulesMetadata?: Readonly<Record<string, unknown>>;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export class JurisdictionProfile extends Entity<string> {
  private readonly _jurisdictionCode: string;
  private readonly _countryCode: string;
  private _name: string;
  private _defaultDistanceUnit: DistanceUnit;
  private _defaultCurrency: string;
  private _taxYearStartMonth: number;
  private _description: string | null;
  private _rulesMetadata: Record<string, unknown>;
  private _isActive: boolean;

  constructor(props: JurisdictionProfileProps) {
    super(props.id, props.createdAt, props.updatedAt);
    if (!props.jurisdictionCode || props.jurisdictionCode.trim().length === 0) {
      throw new ValidationError('JurisdictionProfile must have a valid jurisdictionCode.');
    }
    if (!props.countryCode || props.countryCode.length < 2) {
      throw new ValidationError('JurisdictionProfile must have a valid countryCode.');
    }
    if (!props.name || props.name.trim().length === 0) {
      throw new ValidationError('JurisdictionProfile must have a valid name.');
    }

    this._jurisdictionCode = props.jurisdictionCode.toUpperCase().trim();
    this._countryCode = props.countryCode.toUpperCase().trim();
    this._name = props.name.trim();
    this._defaultDistanceUnit = props.defaultDistanceUnit ?? 'MILES';
    this._defaultCurrency = (props.defaultCurrency ?? 'USD').toUpperCase().trim();
    this._taxYearStartMonth = props.taxYearStartMonth ?? 1;
    this._description = props.description ?? null;
    this._rulesMetadata = props.rulesMetadata ? { ...props.rulesMetadata } : {};
    this._isActive = props.isActive ?? true;
  }

  public get jurisdictionCode(): string {
    return this._jurisdictionCode;
  }

  public get countryCode(): string {
    return this._countryCode;
  }

  public get name(): string {
    return this._name;
  }

  public get defaultDistanceUnit(): DistanceUnit {
    return this._defaultDistanceUnit;
  }

  public get defaultCurrency(): string {
    return this._defaultCurrency;
  }

  public get taxYearStartMonth(): number {
    return this._taxYearStartMonth;
  }

  public get description(): string | null {
    return this._description;
  }

  public get rulesMetadata(): Readonly<Record<string, unknown>> {
    return Object.freeze({ ...this._rulesMetadata });
  }

  public get isActive(): boolean {
    return this._isActive;
  }
}
