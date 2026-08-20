import type { ISubmissionItemRepository } from '../../application/ports/repositories/ISubmissionItemRepository';
import { SubmissionItem, RateSnapshot } from '../../domain/reimbursement/SubmissionItem';
import { Distance, DistanceUnit } from '../../domain/common/Distance';
import { Money } from '../../domain/common/Money';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresSubmissionItemRepository extends BasePostgresRepository implements ISubmissionItemRepository {
  private mapRowToEntity(row: any): SubmissionItem {
    const rateUnit: DistanceUnit = row.rate_distance_unit || 'MILES';
    const distanceUnit: DistanceUnit = row.distance_unit || 'MILES';

    const rateSnapshot: RateSnapshot = {
      rateId: row.rate_id,
      rateCode: row.rate_code,
      rateValue: this.toNumber(row.rate_per_distance),
      rateCurrency: (row.rate_currency || 'USD').toUpperCase(),
      rateUnit,
      rateEffectiveDate: this.toDate(row.rate_effective_date) || new Date(),
      rateSource: row.rate_source || 'DEFAULT',
    };

    const billableDistanceSnapshot = Distance.from(this.toNumber(row.billable_distance), distanceUnit);
    const calculatedAmount = Money.fromDecimal(this.toNumber(row.calculated_amount), rateSnapshot.rateCurrency);

    return new SubmissionItem({
      id: row.id,
      organizationId: row.organization_id,
      submissionId: row.submission_id,
      tripId: row.trip_id,
      rateSnapshot,
      billableDistanceSnapshot,
      calculatedAmount,
      itemStatus: row.item_status,
      reviewNotes: row.review_notes,
      createdAt: this.toDate(row.created_at) || new Date(),
      updatedAt: this.toDate(row.updated_at) || new Date(),
    });
  }

  public async findById(organizationId: string, id: string): Promise<SubmissionItem | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, submission_id, trip_id, rate_id, rate_code,
              rate_per_distance, rate_currency, rate_distance_unit, rate_effective_date,
              rate_source, billable_distance, distance_unit, calculated_amount,
              item_status, review_notes, created_at, updated_at
       FROM submission_items
       WHERE organization_id = $1 AND id = $2`,
      [organizationId, id]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async listBySubmission(organizationId: string, submissionId: string): Promise<SubmissionItem[]> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, submission_id, trip_id, rate_id, rate_code,
              rate_per_distance, rate_currency, rate_distance_unit, rate_effective_date,
              rate_source, billable_distance, distance_unit, calculated_amount,
              item_status, review_notes, created_at, updated_at
       FROM submission_items
       WHERE organization_id = $1 AND submission_id = $2
       ORDER BY created_at ASC`,
      [organizationId, submissionId]
    );

    return result.rows.map((row) => this.mapRowToEntity(row));
  }

  public async findByTrip(organizationId: string, tripId: string): Promise<SubmissionItem | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, submission_id, trip_id, rate_id, rate_code,
              rate_per_distance, rate_currency, rate_distance_unit, rate_effective_date,
              rate_source, billable_distance, distance_unit, calculated_amount,
              item_status, review_notes, created_at, updated_at
       FROM submission_items
       WHERE organization_id = $1 AND trip_id = $2
       LIMIT 1`,
      [organizationId, tripId]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async save(item: SubmissionItem): Promise<void> {
    this.validateTenant(item.organizationId);
    await this.client.query(
      `INSERT INTO submission_items (
         id, organization_id, submission_id, trip_id, rate_id, rate_code,
         rate_per_distance, rate_currency, rate_distance_unit, rate_effective_date,
         rate_source, billable_distance, distance_unit, calculated_amount,
         item_status, review_notes, created_at, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)`,
      [
        item.id,
        item.organizationId,
        item.submissionId,
        item.tripId,
        item.rateSnapshot.rateId ?? null,
        item.rateSnapshot.rateCode,
        item.rateSnapshot.rateValue,
        item.rateSnapshot.rateCurrency,
        item.rateSnapshot.rateUnit,
        item.rateSnapshot.rateEffectiveDate,
        item.rateSnapshot.rateSource,
        item.billableDistanceSnapshot.value,
        item.billableDistanceSnapshot.unit,
        item.calculatedAmount.toRoundedDecimal(2),
        item.itemStatus,
        item.reviewNotes,
        item.createdAt,
        item.updatedAt,
      ]
    );
  }

  public async saveAll(organizationId: string, items: SubmissionItem[]): Promise<void> {
    this.validateTenant(organizationId);
    for (const item of items) {
      await this.save(item);
    }
  }

  public async deleteBySubmission(organizationId: string, submissionId: string): Promise<void> {
    this.validateTenant(organizationId);
    await this.client.query(
      `DELETE FROM submission_items WHERE organization_id = $1 AND submission_id = $2`,
      [organizationId, submissionId]
    );
  }
}
