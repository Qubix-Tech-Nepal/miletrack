import type { IAuditLogRepository, AuditLogFilter } from '../../application/ports/repositories/IAuditLogRepository';
import { AuditLog } from '../../domain/audit/AuditLog';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresAuditLogRepository extends BasePostgresRepository implements IAuditLogRepository {
  private mapRowToEntity(row: any): AuditLog {
    return new AuditLog({
      id: row.id,
      organizationId: row.organization_id,
      actorUserId: row.actor_user_id,
      actorMemberId: row.actor_member_id,
      eventCategory: row.event_category,
      actionName: row.action_name,
      targetEntityType: row.target_entity_type,
      targetEntityId: row.target_entity_id,
      correlationId: row.correlation_id,
      ipAddress: row.ip_address,
      userAgent: row.user_agent,
      payloadBefore: typeof row.payload_before === 'object' && row.payload_before !== null ? row.payload_before : null,
      payloadAfter: typeof row.payload_after === 'object' && row.payload_after !== null ? row.payload_after : null,
      createdAt: this.toDate(row.created_at) || new Date(),
    });
  }

  public async findById(organizationId: string, id: string): Promise<AuditLog | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, actor_user_id, actor_member_id, event_category,
              action_name, target_entity_type, target_entity_id, correlation_id,
              ip_address, user_agent, payload_before, payload_after, created_at
       FROM audit_logs
       WHERE organization_id = $1 AND id = $2`,
      [organizationId, id]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async list(
    organizationId: string,
    filter: AuditLogFilter,
    limit = 100,
    offset = 0
  ): Promise<AuditLog[]> {
    this.validateTenant(organizationId);
    const whereClauses: string[] = ['organization_id = $1'];
    const params: any[] = [organizationId];

    if (filter.actorUserId) {
      params.push(filter.actorUserId);
      whereClauses.push(`actor_user_id = $${params.length}`);
    }

    if (filter.actorMemberId) {
      params.push(filter.actorMemberId);
      whereClauses.push(`actor_member_id = $${params.length}`);
    }

    if (filter.eventCategory) {
      params.push(filter.eventCategory);
      whereClauses.push(`event_category = $${params.length}`);
    }

    if (filter.targetEntityType) {
      params.push(filter.targetEntityType);
      whereClauses.push(`target_entity_type = $${params.length}`);
    }

    if (filter.targetEntityId) {
      params.push(filter.targetEntityId);
      whereClauses.push(`target_entity_id = $${params.length}`);
    }

    if (filter.correlationId) {
      params.push(filter.correlationId);
      whereClauses.push(`correlation_id = $${params.length}`);
    }

    if (filter.startDate) {
      params.push(filter.startDate);
      whereClauses.push(`created_at >= $${params.length}`);
    }

    if (filter.endDate) {
      params.push(filter.endDate);
      whereClauses.push(`created_at <= $${params.length}`);
    }

    let query = `
      SELECT id, organization_id, actor_user_id, actor_member_id, event_category,
             action_name, target_entity_type, target_entity_id, correlation_id,
             ip_address, user_agent, payload_before, payload_after, created_at
      FROM audit_logs
      WHERE ${whereClauses.join(' AND ')}
      ORDER BY created_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;

    params.push(limit, offset);

    const result = await this.client.query(query, params);
    return result.rows.map((row) => this.mapRowToEntity(row));
  }

  public async save(auditLog: AuditLog): Promise<void> {
    this.validateTenant(auditLog.organizationId);
    await this.client.query(
      `INSERT INTO audit_logs (
         id, organization_id, actor_user_id, actor_member_id, event_category,
         action_name, target_entity_type, target_entity_id, correlation_id,
         ip_address, user_agent, payload_before, payload_after, created_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
      [
        auditLog.id,
        auditLog.organizationId,
        auditLog.actorUserId,
        auditLog.actorMemberId,
        auditLog.eventCategory,
        auditLog.actionName,
        auditLog.targetEntityType,
        auditLog.targetEntityId,
        auditLog.correlationId,
        auditLog.ipAddress,
        auditLog.userAgent,
        auditLog.payloadBefore ? JSON.stringify(auditLog.payloadBefore) : null,
        auditLog.payloadAfter ? JSON.stringify(auditLog.payloadAfter) : null,
        auditLog.createdAt,
      ]
    );
  }
}
