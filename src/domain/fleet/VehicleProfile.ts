import { TenantScopedEntity } from '../common/TenantScopedEntity.ts';
import { ValidationError } from '../errors/DomainError.ts';

export type VehicleFuelType = 'GASOLINE' | 'DIESEL' | 'ELECTRIC' | 'HYBRID' | 'PLUGIN_HYBRID' | 'OTHER';

export interface VehicleProfileProps {
  id: string;
  organizationId: string;
  orgMemberId: string;
  make: string;
  model: string;
  year?: number | null;
  licensePlate?: string | null;
  fuelType?: VehicleFuelType;
  engineDisplacementCc?: number | null;
  isPrimary?: boolean;
  initialOdometerReading?: number | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export class VehicleProfile extends TenantScopedEntity<string> {
  private readonly _orgMemberId: string;
  private _make: string;
  private _model: string;
  private _year: number | null;
  private _licensePlate: string | null;
  private _fuelType: VehicleFuelType;
  private _engineDisplacementCc: number | null;
  private _isPrimary: boolean;
  private _initialOdometerReading: number | null;

  constructor(props: VehicleProfileProps) {
    super(props.id, props.organizationId, props.createdAt, props.updatedAt);
    if (!props.orgMemberId) {
      throw new ValidationError('VehicleProfile must belong to an orgMemberId.');
    }
    if (!props.make || props.make.trim().length === 0) {
      throw new ValidationError('Vehicle make cannot be empty.');
    }
    if (!props.model || props.model.trim().length === 0) {
      throw new ValidationError('Vehicle model cannot be empty.');
    }
    if (props.year !== undefined && props.year !== null) {
      const currentYear = new Date().getFullYear();
      if (props.year < 1900 || props.year > currentYear + 2) {
        throw new ValidationError(`Invalid vehicle year: ${props.year}`);
      }
    }
    if (props.initialOdometerReading !== undefined && props.initialOdometerReading !== null && props.initialOdometerReading < 0) {
      throw new ValidationError('Odometer reading cannot be negative.');
    }

    this._orgMemberId = props.orgMemberId;
    this._make = props.make.trim();
    this._model = props.model.trim();
    this._year = props.year ?? null;
    this._licensePlate = props.licensePlate ? props.licensePlate.trim().toUpperCase() : null;
    this._fuelType = props.fuelType ?? 'GASOLINE';
    this._engineDisplacementCc = props.engineDisplacementCc ?? null;
    this._isPrimary = props.isPrimary ?? true;
    this._initialOdometerReading = props.initialOdometerReading ?? null;
  }

  public get orgMemberId(): string {
    return this._orgMemberId;
  }

  public get make(): string {
    return this._make;
  }

  public get model(): string {
    return this._model;
  }

  public get year(): number | null {
    return this._year;
  }

  public get licensePlate(): string | null {
    return this._licensePlate;
  }

  public get fuelType(): VehicleFuelType {
    return this._fuelType;
  }

  public get engineDisplacementCc(): number | null {
    return this._engineDisplacementCc;
  }

  public get isPrimary(): boolean {
    return this._isPrimary;
  }

  public get initialOdometerReading(): number | null {
    return this._initialOdometerReading;
  }

  public get displayName(): string {
    const yearStr = this._year ? `${this._year} ` : '';
    return `${yearStr}${this._make} ${this._model}${this._licensePlate ? ` (${this._licensePlate})` : ''}`;
  }

  public update(props: Partial<Omit<VehicleProfileProps, 'id' | 'organizationId' | 'orgMemberId'>>): void {
    if (props.make !== undefined) {
      if (!props.make.trim()) throw new ValidationError('Make cannot be empty.');
      this._make = props.make.trim();
    }
    if (props.model !== undefined) {
      if (!props.model.trim()) throw new ValidationError('Model cannot be empty.');
      this._model = props.model.trim();
    }
    if (props.year !== undefined) {
      this._year = props.year;
    }
    if (props.licensePlate !== undefined) {
      this._licensePlate = props.licensePlate ? props.licensePlate.trim().toUpperCase() : null;
    }
    if (props.fuelType !== undefined) {
      this._fuelType = props.fuelType;
    }
    if (props.engineDisplacementCc !== undefined) {
      this._engineDisplacementCc = props.engineDisplacementCc;
    }
    if (props.isPrimary !== undefined) {
      this._isPrimary = props.isPrimary;
    }
    if (props.initialOdometerReading !== undefined) {
      this._initialOdometerReading = props.initialOdometerReading;
    }
    this._updatedAt = new Date();
  }

  public setPrimary(isPrimary: boolean): void {
    this._isPrimary = isPrimary;
    this._updatedAt = new Date();
  }
}
