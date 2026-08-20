import type { ITripRepository, TripQueryFilter } from '../../application/ports/repositories/ITripRepository';
import { Trip } from '../../domain/travel/Trip';
import { Distance, DistanceUnit } from '../../domain/common/Distance';
import { Coordinates } from '../../domain/common/Coordinates';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresTripRepository extends BasePostgresRepository implements ITripRepository {
  private mapRowToEntity(row: any): Trip {
    const unit: DistanceUnit = row.distance_unit || 'MILES';

    const originCoordinates =
      row.origin_latitude !== null && row.origin_longitude !== null
        ? Coordinates.from(this.toNumber(row.origin_latitude), this.toNumber(row.origin_longitude))
        : null;

    const destinationCoordinates =
      row.destination_latitude !== null && row.destination_longitude !== null
        ? Coordinates.from(this.toNumber(row.destination_latitude), this.toNumber(row.destination_longitude))
        : null;

    const routedDistance =
      row.routed_distance !== null ? Distance.from(this.toNumber(row.routed_distance), unit) : null;

    const manualDistance =
      row.manual_distance !== null ? Distance.from(this.toNumber(row.manual_distance), unit) : null;

    const commuteDeductionDistance = Distance.from(
      this.toNumber(row.commute_deduction_distance, 0),
      unit
    );

    const finalBillableDistance = Distance.from(
      this.toNumber(row.final_billable_distance, 0),
      unit
    );

    return new Trip({
      id: row.id,
      organizationId: row.organization_id,
      orgMemberId: row.org_member_id,
      vehicleProfileId: row.vehicle_profile_id,
      projectCostCenterId: row.project_cost_center_id,
      tripDate: this.toDate(row.trip_date) || new Date(),
      departureAt: this.toDate(row.departure_at),
      arrivalAt: this.toDate(row.arrival_at),
      originAddress: row.origin_address,
      destinationAddress: row.destination_address,
      originCoordinates,
      destinationCoordinates,
      routedDistance,
      manualDistance,
      commuteDeductionDistance,
      finalBillableDistance,
      distanceUnit: unit,
      businessPurpose: row.business_purpose,
      classification: row.classification,
      status: row.status,
      isRoundTrip: Boolean(row.is_round_trip),
      notes: row.notes,
      createdAt: this.toDate(row.created_at) || new Date(),
      updatedAt: this.toDate(row.updated_at) || new Date(),
    });
  }

  public async findById(organizationId: string, id: string): Promise<Trip | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, org_member_id, vehicle_profile_id, project_cost_center_id,
              trip_date, departure_at, arrival_at, origin_address, destination_address,
              origin_latitude, origin_longitude, destination_latitude, destination_longitude,
              routed_distance, manual_distance, commute_deduction_distance, final_billable_distance,
              distance_unit, business_purpose, classification, status, is_round_trip, notes,
              created_at, updated_at
       FROM trips
       WHERE organization_id = $1 AND id = $2`,
      [organizationId, id]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async findWithLock(organizationId: string, id: string): Promise<Trip | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, org_member_id, vehicle_profile_id, project_cost_center_id,
              trip_date, departure_at, arrival_at, origin_address, destination_address,
              origin_latitude, origin_longitude, destination_latitude, destination_longitude,
              routed_distance, manual_distance, commute_deduction_distance, final_billable_distance,
              distance_unit, business_purpose, classification, status, is_round_trip, notes,
              created_at, updated_at
       FROM trips
       WHERE organization_id = $1 AND id = $2
       FOR UPDATE`,
      [organizationId, id]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  private buildFilterClauses(
    organizationId: string,
    filter: TripQueryFilter
  ): { whereClauses: string[]; params: any[] } {
    const whereClauses: string[] = ['t.organization_id = $1'];
    const params: any[] = [organizationId];

    if (filter.orgMemberId) {
      params.push(filter.orgMemberId);
      whereClauses.push(`t.org_member_id = $${params.length}`);
    }

    if (filter.status) {
      if (Array.isArray(filter.status)) {
        params.push(filter.status);
        whereClauses.push(`t.status = ANY($${params.length})`);
      } else {
        params.push(filter.status);
        whereClauses.push(`t.status = $${params.length}`);
      }
    }

    if (filter.startDate) {
      params.push(filter.startDate);
      whereClauses.push(`t.trip_date >= $${params.length}`);
    }

    if (filter.endDate) {
      params.push(filter.endDate);
      whereClauses.push(`t.trip_date <= $${params.length}`);
    }

    if (filter.projectCostCenterId) {
      params.push(filter.projectCostCenterId);
      whereClauses.push(`t.project_cost_center_id = $${params.length}`);
    }

    if (filter.vehicleProfileId) {
      params.push(filter.vehicleProfileId);
      whereClauses.push(`t.vehicle_profile_id = $${params.length}`);
    }

    if (filter.hasFatalFlags !== undefined) {
      if (filter.hasFatalFlags) {
        whereClauses.push(`EXISTS (
          SELECT 1 FROM trip_flags tf
          WHERE tf.organization_id = t.organization_id
            AND tf.trip_id = t.id
            AND tf.severity = 'FATAL'
            AND tf.status = 'DETECTED'
        )`);
      } else {
        whereClauses.push(`NOT EXISTS (
          SELECT 1 FROM trip_flags tf
          WHERE tf.organization_id = t.organization_id
            AND tf.trip_id = t.id
            AND tf.severity = 'FATAL'
            AND tf.status = 'DETECTED'
        )`);
      }
    }

    return { whereClauses, params };
  }

  public async list(
    organizationId: string,
    filter: TripQueryFilter,
    limit = 50,
    offset = 0
  ): Promise<Trip[]> {
    this.validateTenant(organizationId);
    const { whereClauses, params } = this.buildFilterClauses(organizationId, filter);

    let query = `
      SELECT t.id, t.organization_id, t.org_member_id, t.vehicle_profile_id, t.project_cost_center_id,
             t.trip_date, t.departure_at, t.arrival_at, t.origin_address, t.destination_address,
             t.origin_latitude, t.origin_longitude, t.destination_latitude, t.destination_longitude,
             t.routed_distance, t.manual_distance, t.commute_deduction_distance, t.final_billable_distance,
             t.distance_unit, t.business_purpose, t.classification, t.status, t.is_round_trip, t.notes,
             t.created_at, t.updated_at
      FROM trips t
      WHERE ${whereClauses.join(' AND ')}
      ORDER BY t.trip_date DESC, t.created_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;

    params.push(limit, offset);

    const result = await this.client.query(query, params);
    return result.rows.map((row) => this.mapRowToEntity(row));
  }

  public async count(organizationId: string, filter: TripQueryFilter): Promise<number> {
    this.validateTenant(organizationId);
    const { whereClauses, params } = this.buildFilterClauses(organizationId, filter);

    const query = `
      SELECT COUNT(*) as count
      FROM trips t
      WHERE ${whereClauses.join(' AND ')}
    `;

    const result = await this.client.query(query, params);
    return Number(result.rows[0]?.count || 0);
  }

  public async save(trip: Trip): Promise<void> {
    this.validateTenant(trip.organizationId);
    await this.client.query(
      `INSERT INTO trips (
         id, organization_id, org_member_id, vehicle_profile_id, project_cost_center_id,
         trip_date, departure_at, arrival_at, origin_address, destination_address,
         origin_latitude, origin_longitude, destination_latitude, destination_longitude,
         routed_distance, manual_distance, commute_deduction_distance, final_billable_distance,
         distance_unit, business_purpose, classification, status, is_round_trip, notes,
         created_at, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26)`,
      [
        trip.id,
        trip.organizationId,
        trip.orgMemberId,
        trip.vehicleProfileId,
        trip.projectCostCenterId,
        trip.tripDate,
        trip.departureAt,
        trip.arrivalAt,
        trip.originAddress,
        trip.destinationAddress,
        trip.originCoordinates?.latitude ?? null,
        trip.originCoordinates?.longitude ?? null,
        trip.destinationCoordinates?.latitude ?? null,
        trip.destinationCoordinates?.longitude ?? null,
        trip.routedDistance?.value ?? null,
        trip.manualDistance?.value ?? null,
        trip.commuteDeductionDistance.value,
        trip.finalBillableDistance.value,
        trip.distanceUnit,
        trip.businessPurpose,
        trip.classification,
        trip.status,
        trip.isRoundTrip,
        trip.notes,
        trip.createdAt,
        trip.updatedAt,
      ]
    );
  }

  public async update(trip: Trip): Promise<void> {
    this.validateTenant(trip.organizationId);
    await this.client.query(
      `UPDATE trips
       SET vehicle_profile_id = $3,
           project_cost_center_id = $4,
           trip_date = $5,
           departure_at = $6,
           arrival_at = $7,
           origin_address = $8,
           destination_address = $9,
           origin_latitude = $10,
           origin_longitude = $11,
           destination_latitude = $12,
           destination_longitude = $13,
           routed_distance = $14,
           manual_distance = $15,
           commute_deduction_distance = $16,
           final_billable_distance = $17,
           distance_unit = $18,
           business_purpose = $19,
           classification = $20,
           status = $21,
           is_round_trip = $22,
           notes = $23,
           updated_at = $24
       WHERE organization_id = $1 AND id = $2`,
      [
        trip.organizationId,
        trip.id,
        trip.vehicleProfileId,
        trip.projectCostCenterId,
        trip.tripDate,
        trip.departureAt,
        trip.arrivalAt,
        trip.originAddress,
        trip.destinationAddress,
        trip.originCoordinates?.latitude ?? null,
        trip.originCoordinates?.longitude ?? null,
        trip.destinationCoordinates?.latitude ?? null,
        trip.destinationCoordinates?.longitude ?? null,
        trip.routedDistance?.value ?? null,
        trip.manualDistance?.value ?? null,
        trip.commuteDeductionDistance.value,
        trip.finalBillableDistance.value,
        trip.distanceUnit,
        trip.businessPurpose,
        trip.classification,
        trip.status,
        trip.isRoundTrip,
        trip.notes,
        trip.updatedAt,
      ]
    );
  }

  public async delete(organizationId: string, id: string): Promise<void> {
    this.validateTenant(organizationId);
    await this.client.query(
      `DELETE FROM trips WHERE organization_id = $1 AND id = $2`,
      [organizationId, id]
    );
  }
}
