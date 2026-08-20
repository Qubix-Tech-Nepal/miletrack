import { ValidationError } from '../errors/DomainError.ts';

export type DistanceUnit = 'MILES' | 'KILOMETERS';

/**
 * Distance Value Object
 * Handles distance representation, precision calculations, and deterministic unit conversions.
 * Conversion standard: 1 Mile = 1.609344 Kilometers (exact international standard).
 */
export class Distance {
  private static readonly KM_PER_MILE = 1.609344;
  private readonly _value: number;
  private readonly _unit: DistanceUnit;

  private constructor(value: number, unit: DistanceUnit) {
    if (isNaN(value) || value < 0) {
      throw new ValidationError(`Distance cannot be negative or NaN. Received: ${value}`);
    }
    this._value = Number(value.toFixed(4));
    this._unit = unit;
    Object.freeze(this);
  }

  public get value(): number {
    return this._value;
  }

  public get unit(): DistanceUnit {
    return this._unit;
  }

  public static from(value: number, unit: DistanceUnit = 'MILES'): Distance {
    return new Distance(value, unit);
  }

  public static miles(value: number): Distance {
    return new Distance(value, 'MILES');
  }

  public static kilometers(value: number): Distance {
    return new Distance(value, 'KILOMETERS');
  }

  public static zero(unit: DistanceUnit = 'MILES'): Distance {
    return new Distance(0, unit);
  }

  public toUnit(targetUnit: DistanceUnit): Distance {
    if (this._unit === targetUnit) {
      return this;
    }
    if (targetUnit === 'KILOMETERS') {
      return new Distance(this._value * Distance.KM_PER_MILE, 'KILOMETERS');
    } else {
      return new Distance(this._value / Distance.KM_PER_MILE, 'MILES');
    }
  }

  public add(other: Distance): Distance {
    const converted = other.toUnit(this._unit);
    return new Distance(this._value + converted._value, this._unit);
  }

  public subtract(other: Distance): Distance {
    const converted = other.toUnit(this._unit);
    const diff = Math.max(0, this._value - converted._value);
    return new Distance(diff, this._unit);
  }

  public compareTo(other: Distance): number {
    const converted = other.toUnit(this._unit);
    if (this._value < converted._value) return -1;
    if (this._value > converted._value) return 1;
    return 0;
  }

  public equals(other: Distance): boolean {
    if (!other) return false;
    const converted = other.toUnit(this._unit);
    return Math.abs(this._value - converted._value) < 0.0001;
  }

  /**
   * Calculates the percentage difference relative to another distance.
   * e.g., (|this - other| / other) * 100
   */
  public percentageDifference(other: Distance): number {
    const otherInSameUnit = other.toUnit(this._unit)._value;
    if (otherInSameUnit === 0) {
      return this._value === 0 ? 0 : 100;
    }
    return Math.abs((this._value - otherInSameUnit) / otherInSameUnit) * 100;
  }

  public isZero(): boolean {
    return this._value === 0;
  }

  public isPositive(): boolean {
    return this._value > 0;
  }

  public toRounded(decimals = 2): number {
    return Number(this._value.toFixed(decimals));
  }

  public toString(): string {
    return `${this._value.toFixed(2)} ${this._unit.toLowerCase()}`;
  }
}
