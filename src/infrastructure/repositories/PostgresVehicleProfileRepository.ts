import type { IVehicleProfileRepository } from '../../application/ports/repositories/IVehicleProfileRepository';
import { VehicleProfile } from '../../domain/fleet/VehicleProfile';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresVehicleProfileRepository extends BasePostgresRepository implements IVehicleProfileRepository {
  private mapRowToEntity(row: any): VehicleProfile {
    return new VehicleProfile({
      id: row.id,
      organizationId: row.organization_id,
      orgMemberId: row.org_member_id,
      make: row.make,
      model: row.model,
      year: row.year ? Number(row.year) : null,
      licensePlate: row.license_plate,
      fuelType: row.fuel_type,
      engineDisplacementCc: row.engine_displacement_cc ? Number(row.engine_displacement_cc) : null,
      isPrimary: Boolean(row.is_primary),
      initialOdometerReading: row.initial_odometer_reading ? Number(row.initial_odometer_reading) : null,
      createdAt: this.toDate(row.created_at) || new Date(),
      updatedAt: this.toDate(row.updated_at) || new Date(),
    });
  }

  public async findById(organizationId: string, id: string): Promise<VehicleProfile | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, org_member_id, make, model, year,
              license_plate, fuel_type, engine_displacement_cc, is_primary,
              initial_odometer_reading, created_at, updated_at
       FROM vehicle_profiles
       WHERE organization_id = $1 AND id = $2`,
      [organizationId, id]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async listByMember(organizationId: string, orgMemberId: string): Promise<VehicleProfile[]> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, org_member_id, make, model, year,
              license_plate, fuel_type, engine_displacement_cc, is_primary,
              initial_odometer_reading, created_at, updated_at
       FROM vehicle_profiles
       WHERE organization_id = $1 AND org_member_id = $2
       ORDER BY is_primary DESC, created_at ASC`,
      [organizationId, orgMemberId]
    );

    return result.rows.map((row) => this.mapRowToEntity(row));
  }

  public async findPrimaryByMember(organizationId: string, orgMemberId: string): Promise<VehicleProfile | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, org_member_id, make, model, year,
              license_plate, fuel_type, engine_displacement_cc, is_primary,
              initial_odometer_reading, created_at, updated_at
       FROM vehicle_profiles
       WHERE organization_id = $1 AND org_member_id = $2 AND is_primary = TRUE
       LIMIT 1`,
      [organizationId, orgMemberId]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async save(profile: VehicleProfile): Promise<void> {
    this.validateTenant(profile.organizationId);
    await this.client.query(
      `INSERT INTO vehicle_profiles (
         id, organization_id, org_member_id, make, model, year,
         license_plate, fuel_type, engine_displacement_cc, is_primary,
         initial_odometer_reading, created_at, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      [
        profile.id,
        profile.organizationId,
        profile.orgMemberId,
        profile.make,
        profile.model,
        profile.year,
        profile.licensePlate,
        profile.fuelType,
        profile.engineDisplacementCc,
        profile.isPrimary,
        profile.initialOdometerReading,
        profile.createdAt,
        profile.updatedAt,
      ]
    );
  }

  public async update(profile: VehicleProfile): Promise<void> {
    this.validateTenant(profile.organizationId);
    await this.client.query(
      `UPDATE vehicle_profiles
       SET make = $3,
           model = $4,
           year = $5,
           license_plate = $6,
           fuel_type = $7,
           engine_displacement_cc = $8,
           is_primary = $9,
           initial_odometer_reading = $10,
           updated_at = $11
       WHERE organization_id = $1 AND id = $2`,
      [
        profile.organizationId,
        profile.id,
        profile.make,
        profile.model,
        profile.year,
        profile.licensePlate,
        profile.fuelType,
        profile.engineDisplacementCc,
        profile.isPrimary,
        profile.initialOdometerReading,
        profile.updatedAt,
      ]
    );
  }

  public async delete(organizationId: string, id: string): Promise<void> {
    this.validateTenant(organizationId);
    await this.client.query(
      `DELETE FROM vehicle_profiles WHERE organization_id = $1 AND id = $2`,
      [organizationId, id]
    );
  }
}
