import { AuditLog, AuditCategory } from '../../../domain/audit/AuditLog.ts';

export interface AuditLogFilter {
  actorUserId?: string;
  actorMemberId?: string;
  eventCategory?: AuditCategory;
  targetEntityType?: string;
  targetEntityId?: string;
  correlationId?: string;
  startDate?: Date;
  endDate?: Date;
}

export interface IAuditLogRepository {
  findById(organizationId: string, id: string): Promise<AuditLog | null>;
  list(organizationId: string, filter: AuditLogFilter, limit?: number, offset?: number): Promise<AuditLog[]>;
  save(auditLog: AuditLog): Promise<void>;
  // Audit logs are append-only. No update or delete operations are permitted.
}
