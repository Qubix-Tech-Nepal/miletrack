import type { IRetentionPolicyRepository } from '../../application/ports/repositories/IRetentionPolicyRepository';
import { RetentionPolicy, RetentionExecutionRecord } from '../../domain/compliance/RetentionPolicy';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresRetentionPolicyRepository
  extends BasePostgresRepository
  implements IRetentionPolicyRepository
{
  private mapPolicyToEntity(row: any): RetentionPolicy {
    return new RetentionPolicy({
      id: row.id,
      organizationId: row.organization_id,
      retentionPeriodMonths: row.retention_period_months ? Number(row.retention_period_months) : 84,
      legalHoldActive: Boolean(row.legal_hold_active),
      legalHoldReason: row.legal_hold_reason,
      autoPurgeEnabled: Boolean(row.auto_purge_enabled),
      updatedAt: this.toDate(row.updated_at) || new Date(),
    });
  }

  private mapExecutionToEntity(row: any): RetentionExecutionRecord {
    return new RetentionExecutionRecord({
      id: row.id,
      organizationId: row.organization_id,
      executedAt: this.toDate(row.executed_at) || new Date(),
      recordsPurgedCount: Number(row.records_purged_count || 0),
      executionStatus: row.execution_status,
      auditLogReference: row.audit_log_reference,
    });
  }

  public async findByOrganization(organizationId: string): Promise<RetentionPolicy | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, retention_period_months, legal_hold_active,
              legal_hold_reason, auto_purge_enabled, updated_at
       FROM retention_policies
       WHERE organization_id = $1`,
      [organizationId]
    );

    if (result.rows.length === 0) return null;
    return this.mapPolicyToEntity(result.rows[0]);
  }

  public async save(policy: RetentionPolicy): Promise<void> {
    this.validateTenant(policy.organizationId);
    await this.client.query(
      `INSERT INTO retention_policies (
         id, organization_id, retention_period_months, legal_hold_active,
         legal_hold_reason, auto_purge_enabled, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (organization_id)
       DO UPDATE SET
         retention_period_months = EXCLUDED.retention_period_months,
         legal_hold_active = EXCLUDED.legal_hold_active,
         legal_hold_reason = EXCLUDED.legal_hold_reason,
         auto_purge_enabled = EXCLUDED.auto_purge_enabled,
         updated_at = EXCLUDED.updated_at`,
      [
        policy.id,
        policy.organizationId,
        policy.retentionPeriodMonths,
        policy.legalHoldActive,
        policy.legalHoldReason,
        policy.autoPurgeEnabled,
        policy.updatedAt,
      ]
    );
  }

  public async update(policy: RetentionPolicy): Promise<void> {
    this.validateTenant(policy.organizationId);
    await this.client.query(
      `UPDATE retention_policies
       SET retention_period_months = $2,
           legal_hold_active = $3,
           legal_hold_reason = $4,
           auto_purge_enabled = $5,
           updated_at = $6
       WHERE organization_id = $1`,
      [
        policy.organizationId,
        policy.retentionPeriodMonths,
        policy.legalHoldActive,
        policy.legalHoldReason,
        policy.autoPurgeEnabled,
        policy.updatedAt,
      ]
    );
  }

  public async recordExecution(execution: RetentionExecutionRecord): Promise<void> {
    this.validateTenant(execution.organizationId);
    await this.client.query(
      `INSERT INTO retention_execution_records (
         id, organization_id, executed_at, records_purged_count, execution_status, audit_log_reference
       ) VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        execution.id,
        execution.organizationId,
        execution.executedAt,
        execution.recordsPurgedCount,
        execution.executionStatus,
        execution.auditLogReference,
      ]
    );
  }

  public async listExecutionHistory(organizationId: string): Promise<RetentionExecutionRecord[]> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, executed_at, records_purged_count, execution_status, audit_log_reference
       FROM retention_execution_records
       WHERE organization_id = $1
       ORDER BY executed_at DESC`,
      [organizationId]
    );

    return result.rows.map((row) => this.mapExecutionToEntity(row));
  }
}
