import type { IMileageRateRepository } from '../../application/ports/repositories/IMileageRateRepository';
import { MileageRate, RateType } from '../../domain/accounting/MileageRate';
import type { VehicleFuelType } from '../../domain/fleet/VehicleProfile';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresMileageRateRepository extends BasePostgresRepository implements IMileageRateRepository {
  private mapRowToEntity(row: any): MileageRate {
    return new MileageRate({
      id: row.id,
      organizationId: row.organization_id,
      rateCode: row.rate_code,
      rateType: (row.rate_type || 'STANDARD_JURISDICTION') as RateType,
      ratePerUnit: this.toNumber(row.rate_per_distance),
      currency: row.currency,
      distanceUnit: row.distance_unit,
      effectiveStartDate: this.toDate(row.effective_start_date) || new Date(),
      effectiveEndDate: this.toDate(row.effective_end_date),
      vehicleFuelType: row.vehicle_fuel_type,
      tierMinDistance: row.tier_min_distance ? this.toNumber(row.tier_min_distance) : null,
      tierMaxDistance: row.tier_max_distance ? this.toNumber(row.tier_max_distance) : null,
      description: row.description,
      createdAt: this.toDate(row.created_at) || new Date(),
      updatedAt: this.toDate(row.updated_at) || new Date(),
    });
  }

  public async findById(organizationId: string, id: string): Promise<MileageRate | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, rate_code, rate_type, rate_per_distance, currency,
              distance_unit, effective_start_date, effective_end_date,
              vehicle_fuel_type, tier_min_distance, tier_max_distance,
              description, is_active, created_at, updated_at
       FROM mileage_rates
       WHERE organization_id = $1 AND id = $2`,
      [organizationId, id]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async findEffectiveRate(
    organizationId: string,
    date: Date,
    rateCode?: string,
    fuelType?: VehicleFuelType | null,
    distance?: number
  ): Promise<MileageRate | null> {
    this.validateTenant(organizationId);
    let query = `
      SELECT id, organization_id, rate_code, rate_type, rate_per_distance, currency,
             distance_unit, effective_start_date, effective_end_date,
             vehicle_fuel_type, tier_min_distance, tier_max_distance,
             description, is_active, created_at, updated_at
      FROM mileage_rates
      WHERE organization_id = $1
        AND is_active = TRUE
        AND effective_start_date <= $2
        AND (effective_end_date IS NULL OR effective_end_date >= $2)
    `;
    const params: any[] = [organizationId, date];

    if (rateCode) {
      params.push(rateCode.trim().toUpperCase());
      query += ` AND rate_code = $${params.length}`;
    }

    if (fuelType) {
      params.push(fuelType);
      query += ` AND (vehicle_fuel_type = $${params.length} OR vehicle_fuel_type IS NULL)`;
    }

    if (distance !== undefined && distance !== null) {
      params.push(distance);
      query += ` AND (tier_min_distance IS NULL OR tier_min_distance <= $${params.length})
                 AND (tier_max_distance IS NULL OR tier_max_distance >= $${params.length})`;
    }

    query += ` ORDER BY
      CASE WHEN rate_code = 'DEFAULT' THEN 2 ELSE 1 END ASC,
      CASE WHEN vehicle_fuel_type IS NOT NULL THEN 1 ELSE 2 END ASC,
      effective_start_date DESC
      LIMIT 1
    `;

    const result = await this.client.query(query, params);
    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async listByOrganization(organizationId: string, activeOnly = false): Promise<MileageRate[]> {
    this.validateTenant(organizationId);
    let query = `
      SELECT id, organization_id, rate_code, rate_type, rate_per_distance, currency,
             distance_unit, effective_start_date, effective_end_date,
             vehicle_fuel_type, tier_min_distance, tier_max_distance,
             description, is_active, created_at, updated_at
      FROM mileage_rates
      WHERE organization_id = $1
    `;
    const params: any[] = [organizationId];

    if (activeOnly) {
      query += ` AND is_active = TRUE`;
    }

    query += ` ORDER BY rate_code ASC, effective_start_date DESC`;

    const result = await this.client.query(query, params);
    return result.rows.map((row) => this.mapRowToEntity(row));
  }

  public async save(rate: MileageRate): Promise<void> {
    this.validateTenant(rate.organizationId);
    await this.client.query(
      `INSERT INTO mileage_rates (
         id, organization_id, rate_code, rate_type, rate_per_distance, currency,
         distance_unit, effective_start_date, effective_end_date,
         vehicle_fuel_type, tier_min_distance, tier_max_distance,
         description, is_active, created_at, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, TRUE, $14, $15)`,
      [
        rate.id,
        rate.organizationId,
        rate.rateCode,
        rate.rateType,
        rate.ratePerUnit,
        rate.currency,
        rate.distanceUnit,
        rate.effectiveStartDate,
        rate.effectiveEndDate,
        rate.vehicleFuelType,
        rate.tierMinDistance,
        rate.tierMaxDistance,
        rate.description,
        rate.createdAt,
        rate.updatedAt,
      ]
    );
  }

  public async update(rate: MileageRate): Promise<void> {
    this.validateTenant(rate.organizationId);
    await this.client.query(
      `UPDATE mileage_rates
       SET rate_code = $3,
           rate_type = $4,
           rate_per_distance = $5,
           currency = $6,
           distance_unit = $7,
           effective_start_date = $8,
           effective_end_date = $9,
           vehicle_fuel_type = $10,
           tier_min_distance = $11,
           tier_max_distance = $12,
           description = $13,
           updated_at = $14
       WHERE organization_id = $1 AND id = $2`,
      [
        rate.organizationId,
        rate.id,
        rate.rateCode,
        rate.rateType,
        rate.ratePerUnit,
        rate.currency,
        rate.distanceUnit,
        rate.effectiveStartDate,
        rate.effectiveEndDate,
        rate.vehicleFuelType,
        rate.tierMinDistance,
        rate.tierMaxDistance,
        rate.description,
        rate.updatedAt,
      ]
    );
  }

  public async delete(organizationId: string, id: string): Promise<void> {
    this.validateTenant(organizationId);
    await this.client.query(
      `DELETE FROM mileage_rates WHERE organization_id = $1 AND id = $2`,
      [organizationId, id]
    );
  }
}
