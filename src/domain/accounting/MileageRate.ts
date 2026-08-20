import { TenantScopedEntity } from '../common/TenantScopedEntity.ts';
import { DistanceUnit } from '../common/Distance.ts';
import { VehicleFuelType } from '../fleet/VehicleProfile.ts';
import { ValidationError } from '../errors/DomainError.ts';

export type RateType = 'STANDARD_JURISDICTION' | 'CUSTOM_ORGANIZATION' | 'TIERED_ANNUAL' | 'VEHICLE_SPECIFIC';

export interface MileageRateProps {
  id: string;
  organizationId: string;
  rateCode: string;
  rateType?: RateType;
  vehicleFuelType?: VehicleFuelType | null;
  ratePerUnit: number; // 4-decimal precision e.g. 0.6700
  currency?: string;
  distanceUnit?: DistanceUnit;
  effectiveStartDate: Date;
  effectiveEndDate?: Date | null;
  tierMinDistance?: number | null;
  tierMaxDistance?: number | null;
  description?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export class MileageRate extends TenantScopedEntity<string> {
  private readonly _rateCode: string;
  private readonly _rateType: RateType;
  private readonly _vehicleFuelType: VehicleFuelType | null;
  private readonly _ratePerUnit: number;
  private readonly _currency: string;
  private readonly _distanceUnit: DistanceUnit;
  private readonly _effectiveStartDate: Date;
  private readonly _effectiveEndDate: Date | null;
  private readonly _tierMinDistance: number | null;
  private readonly _tierMaxDistance: number | null;
  private readonly _description: string | null;

  constructor(props: MileageRateProps) {
    super(props.id, props.organizationId, props.createdAt, props.updatedAt);
    if (!props.rateCode || props.rateCode.trim().length === 0) {
      throw new ValidationError('MileageRate must have a valid rateCode.');
    }
    if (isNaN(props.ratePerUnit) || props.ratePerUnit <= 0) {
      throw new ValidationError(`Rate per unit must be greater than zero. Received: ${props.ratePerUnit}`);
    }
    if (!props.effectiveStartDate || isNaN(props.effectiveStartDate.getTime())) {
      throw new ValidationError('MileageRate must have a valid effectiveStartDate.');
    }
    if (props.effectiveEndDate && props.effectiveStartDate > props.effectiveEndDate) {
      throw new ValidationError(
        `effectiveStartDate (${props.effectiveStartDate.toISOString()}) cannot be after effectiveEndDate (${props.effectiveEndDate.toISOString()}).`
      );
    }

    this._rateCode = props.rateCode.toUpperCase().trim();
    this._rateType = props.rateType ?? 'STANDARD_JURISDICTION';
    this._vehicleFuelType = props.vehicleFuelType ?? null;
    this._ratePerUnit = Number(props.ratePerUnit.toFixed(4));
    this._currency = (props.currency ?? 'USD').toUpperCase();
    this._distanceUnit = props.distanceUnit ?? 'MILES';
    this._effectiveStartDate = new Date(props.effectiveStartDate.getTime());
    this._effectiveEndDate = props.effectiveEndDate ? new Date(props.effectiveEndDate.getTime()) : null;
    this._tierMinDistance = props.tierMinDistance ?? null;
    this._tierMaxDistance = props.tierMaxDistance ?? null;
    this._description = props.description ?? null;
  }

  public get rateCode(): string {
    return this._rateCode;
  }

  public get rateType(): RateType {
    return this._rateType;
  }

  public get vehicleFuelType(): VehicleFuelType | null {
    return this._vehicleFuelType;
  }

  public get ratePerUnit(): number {
    return this._ratePerUnit;
  }

  public get currency(): string {
    return this._currency;
  }

  public get distanceUnit(): DistanceUnit {
    return this._distanceUnit;
  }

  public get effectiveStartDate(): Date {
    return new Date(this._effectiveStartDate.getTime());
  }

  public get effectiveEndDate(): Date | null {
    return this._effectiveEndDate ? new Date(this._effectiveEndDate.getTime()) : null;
  }

  public get tierMinDistance(): number | null {
    return this._tierMinDistance;
  }

  public get tierMaxDistance(): number | null {
    return this._tierMaxDistance;
  }

  public get description(): string | null {
    return this._description;
  }

  /**
   * Evaluates if this rate was active on a given date (UTC).
   */
  public isEffectiveOn(date: Date): boolean {
    const targetTime = date.getTime();
    if (targetTime < this._effectiveStartDate.getTime()) {
      return false;
    }
    if (this._effectiveEndDate !== null && targetTime > this._effectiveEndDate.getTime()) {
      return false;
    }
    return true;
  }

  /**
   * Matches rate against vehicle fuel type and distance tier.
   */
  public matchesVehicleAndDistance(fuelType?: VehicleFuelType | null, distance = 0): boolean {
    if (this._vehicleFuelType !== null && fuelType && this._vehicleFuelType !== fuelType) {
      return false;
    }
    if (this._tierMinDistance !== null && distance < this._tierMinDistance) {
      return false;
    }
    if (this._tierMaxDistance !== null && distance > this._tierMaxDistance) {
      return false;
    }
    return true;
  }
}
