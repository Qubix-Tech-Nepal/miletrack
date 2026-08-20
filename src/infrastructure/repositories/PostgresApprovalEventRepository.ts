import type { IApprovalEventRepository } from '../../application/ports/repositories/IApprovalEventRepository';
import { ApprovalEvent } from '../../domain/reimbursement/ApprovalEvent';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresApprovalEventRepository extends BasePostgresRepository implements IApprovalEventRepository {
  private mapRowToEntity(row: any): ApprovalEvent {
    return new ApprovalEvent({
      id: row.id,
      organizationId: row.organization_id,
      submissionId: row.submission_id,
      actorMemberId: row.actor_member_id,
      action: row.action,
      stage: row.stage,
      previousStatus: row.previous_status,
      newStatus: row.new_status,
      notes: row.notes,
      createdAt: this.toDate(row.created_at) || new Date(),
    });
  }

  public async listBySubmission(organizationId: string, submissionId: string): Promise<ApprovalEvent[]> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, submission_id, actor_member_id, action,
              stage, previous_status, new_status, notes, created_at
       FROM approval_events
       WHERE organization_id = $1 AND submission_id = $2
       ORDER BY created_at ASC`,
      [organizationId, submissionId]
    );

    return result.rows.map((row) => this.mapRowToEntity(row));
  }

  public async save(event: ApprovalEvent): Promise<void> {
    this.validateTenant(event.organizationId);
    await this.client.query(
      `INSERT INTO approval_events (
         id, organization_id, submission_id, actor_member_id, action,
         stage, previous_status, new_status, notes, created_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        event.id,
        event.organizationId,
        event.submissionId,
        event.actorMemberId,
        event.action,
        event.stage,
        event.previousStatus,
        event.newStatus,
        event.notes,
        event.createdAt,
      ]
    );
  }
}
