import type { ISubmissionRepository, SubmissionQueryFilter } from '../../application/ports/repositories/ISubmissionRepository';
import { Submission } from '../../domain/reimbursement/Submission';
import { Distance } from '../../domain/common/Distance';
import { Money } from '../../domain/common/Money';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresSubmissionRepository extends BasePostgresRepository implements ISubmissionRepository {
  private mapRowToEntity(row: any): Submission {
    const currency = (row.currency || 'USD').toUpperCase();
    const totalDistance = Distance.from(this.toNumber(row.total_distance, 0), 'MILES');
    const totalAmount = Money.fromDecimal(this.toNumber(row.total_reimbursement_amount, 0), currency);

    return new Submission({
      id: row.id,
      organizationId: row.organization_id,
      submitterMemberId: row.submitter_member_id,
      title: row.title,
      periodStartDate: this.toDate(row.period_start_date),
      periodEndDate: this.toDate(row.period_end_date),
      status: row.status,
      totalDistance,
      totalReimbursementAmount: totalAmount,
      currency,
      submittedAt: this.toDate(row.submitted_at),
      managerApprovedAt: this.toDate(row.manager_approved_at),
      financeApprovedAt: this.toDate(row.finance_approved_at),
      paidAt: this.toDate(row.paid_at),
      notes: row.notes,
      createdAt: this.toDate(row.created_at) || new Date(),
      updatedAt: this.toDate(row.updated_at) || new Date(),
    });
  }

  public async findById(organizationId: string, id: string): Promise<Submission | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, submitter_member_id, title, period_start_date,
              period_end_date, status, total_distance, total_reimbursement_amount,
              currency, submitted_at, manager_approved_at, finance_approved_at,
              paid_at, notes, created_at, updated_at
       FROM submissions
       WHERE organization_id = $1 AND id = $2`,
      [organizationId, id]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async findWithLock(organizationId: string, id: string): Promise<Submission | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, submitter_member_id, title, period_start_date,
              period_end_date, status, total_distance, total_reimbursement_amount,
              currency, submitted_at, manager_approved_at, finance_approved_at,
              paid_at, notes, created_at, updated_at
       FROM submissions
       WHERE organization_id = $1 AND id = $2
       FOR UPDATE`,
      [organizationId, id]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  private buildFilterClauses(
    organizationId: string,
    filter: SubmissionQueryFilter
  ): { whereClauses: string[]; params: any[] } {
    const whereClauses: string[] = ['s.organization_id = $1'];
    const params: any[] = [organizationId];

    if (filter.submitterMemberId) {
      params.push(filter.submitterMemberId);
      whereClauses.push(`s.submitter_member_id = $${params.length}`);
    }

    if (filter.status) {
      if (Array.isArray(filter.status)) {
        params.push(filter.status);
        whereClauses.push(`s.status = ANY($${params.length})`);
      } else {
        params.push(filter.status);
        whereClauses.push(`s.status = $${params.length}`);
      }
    }

    if (filter.startDate) {
      params.push(filter.startDate);
      whereClauses.push(`s.period_start_date >= $${params.length}`);
    }

    if (filter.endDate) {
      params.push(filter.endDate);
      whereClauses.push(`s.period_end_date <= $${params.length}`);
    }

    if (filter.minAmount !== undefined) {
      params.push(filter.minAmount);
      whereClauses.push(`s.total_reimbursement_amount >= $${params.length}`);
    }

    if (filter.maxAmount !== undefined) {
      params.push(filter.maxAmount);
      whereClauses.push(`s.total_reimbursement_amount <= $${params.length}`);
    }

    return { whereClauses, params };
  }

  public async list(
    organizationId: string,
    filter: SubmissionQueryFilter,
    limit = 50,
    offset = 0
  ): Promise<Submission[]> {
    this.validateTenant(organizationId);
    const { whereClauses, params } = this.buildFilterClauses(organizationId, filter);

    let query = `
      SELECT s.id, s.organization_id, s.submitter_member_id, s.title, s.period_start_date,
             s.period_end_date, s.status, s.total_distance, s.total_reimbursement_amount,
             s.currency, s.submitted_at, s.manager_approved_at, s.finance_approved_at,
             s.paid_at, s.notes, s.created_at, s.updated_at
      FROM submissions s
      WHERE ${whereClauses.join(' AND ')}
      ORDER BY s.created_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;

    params.push(limit, offset);

    const result = await this.client.query(query, params);
    return result.rows.map((row) => this.mapRowToEntity(row));
  }

  public async count(organizationId: string, filter: SubmissionQueryFilter): Promise<number> {
    this.validateTenant(organizationId);
    const { whereClauses, params } = this.buildFilterClauses(organizationId, filter);

    const query = `
      SELECT COUNT(*) as count
      FROM submissions s
      WHERE ${whereClauses.join(' AND ')}
    `;

    const result = await this.client.query(query, params);
    return Number(result.rows[0]?.count || 0);
  }

  public async save(submission: Submission): Promise<void> {
    this.validateTenant(submission.organizationId);
    await this.client.query(
      `INSERT INTO submissions (
         id, organization_id, submitter_member_id, title, period_start_date,
         period_end_date, status, total_distance, total_reimbursement_amount,
         currency, submitted_at, manager_approved_at, finance_approved_at,
         paid_at, notes, created_at, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17)`,
      [
        submission.id,
        submission.organizationId,
        submission.submitterMemberId,
        submission.title,
        submission.periodStartDate,
        submission.periodEndDate,
        submission.status,
        submission.totalDistance.value,
        submission.totalReimbursementAmount.toRoundedDecimal(2),
        submission.currency,
        submission.submittedAt,
        submission.managerApprovedAt,
        submission.financeApprovedAt,
        submission.paidAt,
        submission.notes,
        submission.createdAt,
        submission.updatedAt,
      ]
    );
  }

  public async update(submission: Submission): Promise<void> {
    this.validateTenant(submission.organizationId);
    await this.client.query(
      `UPDATE submissions
       SET title = $3,
           period_start_date = $4,
           period_end_date = $5,
           status = $6,
           total_distance = $7,
           total_reimbursement_amount = $8,
           currency = $9,
           submitted_at = $10,
           manager_approved_at = $11,
           finance_approved_at = $12,
           paid_at = $13,
           notes = $14,
           updated_at = $15
       WHERE organization_id = $1 AND id = $2`,
      [
        submission.organizationId,
        submission.id,
        submission.title,
        submission.periodStartDate,
        submission.periodEndDate,
        submission.status,
        submission.totalDistance.value,
        submission.totalReimbursementAmount.toRoundedDecimal(2),
        submission.currency,
        submission.submittedAt,
        submission.managerApprovedAt,
        submission.financeApprovedAt,
        submission.paidAt,
        submission.notes,
        submission.updatedAt,
      ]
    );
  }

  public async delete(organizationId: string, id: string): Promise<void> {
    this.validateTenant(organizationId);
    await this.client.query(
      `DELETE FROM submissions WHERE organization_id = $1 AND id = $2`,
      [organizationId, id]
    );
  }
}
