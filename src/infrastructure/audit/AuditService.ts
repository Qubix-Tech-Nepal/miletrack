import crypto from 'crypto';
import { AuditLog, type AuditCategory } from '../../domain/audit/AuditLog';
import type { IAuditLogRepository } from '../../application/ports/repositories/IAuditLogRepository';

export interface AuditLogOptions {
  organizationId: string;
  actorUserId?: string | null;
  actorMemberId?: string | null;
  eventCategory: AuditCategory;
  actionName: string;
  targetEntityType: string;
  targetEntityId: string;
  correlationId?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  payloadBefore?: Record<string, unknown> | null;
  payloadAfter?: Record<string, unknown> | null;
}

export class AuditService {
  constructor(private readonly auditLogRepo: IAuditLogRepository) {}

  public async logEvent(options: AuditLogOptions): Promise<AuditLog> {
    const id = crypto.randomUUID();
    const correlationId = options.correlationId || crypto.randomUUID();

    const auditLog = new AuditLog({
      id,
      organizationId: options.organizationId,
      actorUserId: options.actorUserId,
      actorMemberId: options.actorMemberId,
      eventCategory: options.eventCategory,
      actionName: options.actionName,
      targetEntityType: options.targetEntityType,
      targetEntityId: options.targetEntityId,
      correlationId,
      ipAddress: options.ipAddress,
      userAgent: options.userAgent,
      payloadBefore: options.payloadBefore,
      payloadAfter: options.payloadAfter,
      createdAt: new Date(),
    });

    await this.auditLogRepo.save(auditLog);
    return auditLog;
  }
}
