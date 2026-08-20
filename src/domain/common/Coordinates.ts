import { ValidationError } from '../errors/DomainError.ts';

/**
 * Geographic Coordinates Value Object.
 * Validates latitude [-90, 90] and longitude [-180, 180].
 */
export class Coordinates {
  private readonly _latitude: number;
  private readonly _longitude: number;

  private constructor(latitude: number, longitude: number) {
    if (isNaN(latitude) || latitude < -90 || latitude > 90) {
      throw new ValidationError(`Invalid latitude: ${latitude}. Must be between -90 and 90.`);
    }
    if (isNaN(longitude) || longitude < -180 || longitude > 180) {
      throw new ValidationError(`Invalid longitude: ${longitude}. Must be between -180 and 180.`);
    }
    this._latitude = Number(latitude.toFixed(7));
    this._longitude = Number(longitude.toFixed(7));
    Object.freeze(this);
  }

  public static from(latitude: number, longitude: number): Coordinates {
    return new Coordinates(latitude, longitude);
  }

  public get latitude(): number {
    return this._latitude;
  }

  public get longitude(): number {
    return this._longitude;
  }

  public equals(other?: Coordinates | null): boolean {
    if (!other) return false;
    return (
      Math.abs(this._latitude - other._latitude) < 0.0000001 &&
      Math.abs(this._longitude - other._longitude) < 0.0000001
    );
  }

  /**
   * Calculates Great-Circle Distance (Haversine formula) in kilometers.
   */
  public distanceToKilometers(other: Coordinates): number {
    const R = 6371; // Earth radius in km
    const dLat = ((other.latitude - this._latitude) * Math.PI) / 180;
    const dLon = ((other.longitude - this._longitude) * Math.PI) / 180;
    const lat1 = (this._latitude * Math.PI) / 180;
    const lat2 = (other.latitude * Math.PI) / 180;

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  public toString(): string {
    return `${this._latitude},${this._longitude}`;
  }
}
