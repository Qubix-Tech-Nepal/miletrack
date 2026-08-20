import type { IDisbursementBatchRepository } from '../../application/ports/repositories/IDisbursementBatchRepository';
import { DisbursementBatch, DisbursementBatchItem } from '../../domain/reimbursement/DisbursementBatch';
import { Money } from '../../domain/common/Money';
import type { BatchStatus } from '../../domain/reimbursement/SubmissionStatus';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresDisbursementBatchRepository
  extends BasePostgresRepository
  implements IDisbursementBatchRepository
{
  private mapItemRowToEntity(row: any, currency: string): DisbursementBatchItem {
    return new DisbursementBatchItem({
      id: row.id,
      organizationId: row.organization_id,
      disbursementBatchId: row.disbursement_batch_id,
      submissionId: row.submission_id,
      allocatedAmount: Money.fromDecimal(this.toNumber(row.allocated_amount), currency),
      status: row.status,
      createdAt: this.toDate(row.created_at) || new Date(),
    });
  }

  private async mapRowToEntity(row: any): Promise<DisbursementBatch> {
    const currency = (row.currency || 'USD').toUpperCase();
    const totalAmount = Money.fromDecimal(this.toNumber(row.total_amount, 0), currency);

    const itemsResult = await this.client.query(
      `SELECT id, organization_id, disbursement_batch_id, submission_id, allocated_amount, status, created_at
       FROM disbursement_batch_items
       WHERE organization_id = $1 AND disbursement_batch_id = $2
       ORDER BY created_at ASC`,
      [row.organization_id, row.id]
    );

    const items = itemsResult.rows.map((itemRow) => this.mapItemRowToEntity(itemRow, currency));

    return new DisbursementBatch({
      id: row.id,
      organizationId: row.organization_id,
      batchNumber: row.batch_number,
      status: row.status,
      totalAmount,
      currency,
      itemCount: Number(row.item_count || items.length),
      paymentReference: row.payment_reference,
      exportFormat: row.export_format,
      exportedAt: this.toDate(row.exported_at),
      paidAt: this.toDate(row.paid_at),
      createdByMemberId: row.created_by_member_id,
      items,
      createdAt: this.toDate(row.created_at) || new Date(),
      updatedAt: this.toDate(row.updated_at) || new Date(),
    });
  }

  public async findById(organizationId: string, id: string): Promise<DisbursementBatch | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, batch_number, status, total_amount, currency,
              item_count, payment_reference, export_format, exported_at, paid_at,
              created_by_member_id, created_at, updated_at
       FROM disbursement_batches
       WHERE organization_id = $1 AND id = $2`,
      [organizationId, id]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async findByBatchNumber(organizationId: string, batchNumber: string): Promise<DisbursementBatch | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, batch_number, status, total_amount, currency,
              item_count, payment_reference, export_format, exported_at, paid_at,
              created_by_member_id, created_at, updated_at
       FROM disbursement_batches
       WHERE organization_id = $1 AND UPPER(batch_number) = UPPER($2)`,
      [organizationId, batchNumber.trim()]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async listByOrganization(organizationId: string, status?: BatchStatus): Promise<DisbursementBatch[]> {
    this.validateTenant(organizationId);
    let query = `
      SELECT id, organization_id, batch_number, status, total_amount, currency,
             item_count, payment_reference, export_format, exported_at, paid_at,
             created_by_member_id, created_at, updated_at
      FROM disbursement_batches
      WHERE organization_id = $1
    `;
    const params: any[] = [organizationId];

    if (status) {
      params.push(status);
      query += ` AND status = $${params.length}`;
    }

    query += ` ORDER BY created_at DESC`;

    const result = await this.client.query(query, params);
    const batches: DisbursementBatch[] = [];
    for (const row of result.rows) {
      batches.push(await this.mapRowToEntity(row));
    }
    return batches;
  }

  public async save(batch: DisbursementBatch): Promise<void> {
    this.validateTenant(batch.organizationId);
    await this.client.query(
      `INSERT INTO disbursement_batches (
         id, organization_id, batch_number, status, total_amount, currency,
         item_count, payment_reference, export_format, exported_at, paid_at,
         created_by_member_id, created_at, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
      [
        batch.id,
        batch.organizationId,
        batch.batchNumber,
        batch.status,
        batch.totalAmount.toRoundedDecimal(2),
        batch.currency,
        batch.itemCount,
        batch.paymentReference,
        batch.exportFormat,
        batch.exportedAt,
        batch.paidAt,
        batch.createdByMemberId,
        batch.createdAt,
        batch.updatedAt,
      ]
    );

    for (const item of batch.items) {
      await this.client.query(
        `INSERT INTO disbursement_batch_items (
           id, organization_id, disbursement_batch_id, submission_id, allocated_amount, status, created_at
         ) VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (organization_id, disbursement_batch_id, submission_id)
         DO UPDATE SET allocated_amount = EXCLUDED.allocated_amount, status = EXCLUDED.status`,
        [
          item.id,
          item.organizationId,
          item.disbursementBatchId,
          item.submissionId,
          item.allocatedAmount.toRoundedDecimal(2),
          item.status,
          item.createdAt,
        ]
      );
    }
  }

  public async update(batch: DisbursementBatch): Promise<void> {
    this.validateTenant(batch.organizationId);
    await this.client.query(
      `UPDATE disbursement_batches
       SET status = $3,
           total_amount = $4,
           item_count = $5,
           payment_reference = $6,
           export_format = $7,
           exported_at = $8,
           paid_at = $9,
           updated_at = $10
       WHERE organization_id = $1 AND id = $2`,
      [
        batch.organizationId,
        batch.id,
        batch.status,
        batch.totalAmount.toRoundedDecimal(2),
        batch.itemCount,
        batch.paymentReference,
        batch.exportFormat,
        batch.exportedAt,
        batch.paidAt,
        batch.updatedAt,
      ]
    );

    for (const item of batch.items) {
      await this.client.query(
        `INSERT INTO disbursement_batch_items (
           id, organization_id, disbursement_batch_id, submission_id, allocated_amount, status, created_at
         ) VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (organization_id, disbursement_batch_id, submission_id)
         DO UPDATE SET allocated_amount = EXCLUDED.allocated_amount, status = EXCLUDED.status`,
        [
          item.id,
          item.organizationId,
          item.disbursementBatchId,
          item.submissionId,
          item.allocatedAmount.toRoundedDecimal(2),
          item.status,
          item.createdAt,
        ]
      );
    }
  }
}
