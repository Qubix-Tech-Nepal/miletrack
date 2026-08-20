import type { ITripFlagRepository } from '../../application/ports/repositories/ITripFlagRepository';
import { TripFlag } from '../../domain/travel/TripFlag';
import type { FlagSeverity } from '../../domain/travel/TripFlagEnums';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresTripFlagRepository extends BasePostgresRepository implements ITripFlagRepository {
  private mapRowToEntity(row: any): TripFlag {
    return new TripFlag({
      id: row.id,
      organizationId: row.organization_id,
      tripId: row.trip_id,
      ruleKey: row.rule_key,
      severity: row.severity,
      status: row.status,
      measuredValue: row.measured_value !== null ? this.toNumber(row.measured_value) : null,
      thresholdValue: row.threshold_value !== null ? this.toNumber(row.threshold_value) : null,
      explanation: row.explanation,
      reviewedByMemberId: row.reviewed_by_member_id,
      reviewedAt: this.toDate(row.reviewed_at),
      resolutionNotes: row.resolution_notes,
      detectedAt: this.toDate(row.detected_at) || new Date(),
    });
  }

  public async findById(organizationId: string, id: string): Promise<TripFlag | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, trip_id, rule_key, severity, status,
              measured_value, threshold_value, explanation, reviewed_by_member_id,
              reviewed_at, resolution_notes, detected_at
       FROM trip_flags
       WHERE organization_id = $1 AND id = $2`,
      [organizationId, id]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async listByTrip(organizationId: string, tripId: string): Promise<TripFlag[]> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, trip_id, rule_key, severity, status,
              measured_value, threshold_value, explanation, reviewed_by_member_id,
              reviewed_at, resolution_notes, detected_at
       FROM trip_flags
       WHERE organization_id = $1 AND trip_id = $2
       ORDER BY detected_at ASC`,
      [organizationId, tripId]
    );

    return result.rows.map((row) => this.mapRowToEntity(row));
  }

  public async listPendingReview(organizationId: string, severity?: FlagSeverity): Promise<TripFlag[]> {
    this.validateTenant(organizationId);
    let query = `
      SELECT id, organization_id, trip_id, rule_key, severity, status,
             measured_value, threshold_value, explanation, reviewed_by_member_id,
             reviewed_at, resolution_notes, detected_at
      FROM trip_flags
      WHERE organization_id = $1
        AND status IN ('DETECTED', 'ACKNOWLEDGED_BY_USER')
    `;
    const params: any[] = [organizationId];

    if (severity) {
      params.push(severity);
      query += ` AND severity = $${params.length}`;
    }

    query += ` ORDER BY detected_at ASC`;

    const result = await this.client.query(query, params);
    return result.rows.map((row) => this.mapRowToEntity(row));
  }

  public async save(flag: TripFlag): Promise<void> {
    this.validateTenant(flag.organizationId);
    await this.client.query(
      `INSERT INTO trip_flags (
         id, organization_id, trip_id, rule_key, severity, status,
         measured_value, threshold_value, explanation, reviewed_by_member_id,
         reviewed_at, resolution_notes, detected_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      [
        flag.id,
        flag.organizationId,
        flag.tripId,
        flag.ruleKey,
        flag.severity,
        flag.status,
        flag.measuredValue,
        flag.thresholdValue,
        flag.explanation,
        flag.reviewedByMemberId,
        flag.reviewedAt,
        flag.resolutionNotes,
        flag.detectedAt,
      ]
    );
  }

  public async update(flag: TripFlag): Promise<void> {
    this.validateTenant(flag.organizationId);
    await this.client.query(
      `UPDATE trip_flags
       SET status = $3,
           reviewed_by_member_id = $4,
           reviewed_at = $5,
           resolution_notes = $6
       WHERE organization_id = $1 AND id = $2`,
      [
        flag.organizationId,
        flag.id,
        flag.status,
        flag.reviewedByMemberId,
        flag.reviewedAt,
        flag.resolutionNotes,
      ]
    );
  }

  public async deleteByTrip(organizationId: string, tripId: string): Promise<void> {
    this.validateTenant(organizationId);
    await this.client.query(
      `DELETE FROM trip_flags WHERE organization_id = $1 AND trip_id = $2`,
      [organizationId, tripId]
    );
  }
}
