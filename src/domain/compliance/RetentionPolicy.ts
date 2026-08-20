import { TenantScopedEntity } from '../common/TenantScopedEntity.ts';
import { ValidationError } from '../errors/DomainError.ts';

export interface RetentionPolicyProps {
  id: string;
  organizationId: string;
  retentionPeriodMonths?: number;
  legalHoldActive?: boolean;
  legalHoldReason?: string | null;
  autoPurgeEnabled?: boolean;
  updatedAt?: Date;
}

export class RetentionPolicy extends TenantScopedEntity<string> {
  private _retentionPeriodMonths: number;
  private _legalHoldActive: boolean;
  private _legalHoldReason: string | null;
  private _autoPurgeEnabled: boolean;

  constructor(props: RetentionPolicyProps) {
    super(props.id, props.organizationId, undefined, props.updatedAt);
    this._retentionPeriodMonths = props.retentionPeriodMonths ?? 84;
    this._legalHoldActive = props.legalHoldActive ?? false;
    this._legalHoldReason = props.legalHoldReason ?? null;
    this._autoPurgeEnabled = props.autoPurgeEnabled ?? false;
  }

  public get retentionPeriodMonths(): number {
    return this._retentionPeriodMonths;
  }

  public get legalHoldActive(): boolean {
    return this._legalHoldActive;
  }

  public get legalHoldReason(): string | null {
    return this._legalHoldReason;
  }

  public get autoPurgeEnabled(): boolean {
    return this._autoPurgeEnabled;
  }

  public setLegalHold(active: boolean, reason?: string | null): void {
    if (active && (!reason || reason.trim().length === 0)) {
      throw new ValidationError('Reason is required when applying a legal hold.');
    }
    this._legalHoldActive = active;
    this._legalHoldReason = active ? reason!.trim() : null;
    this._updatedAt = new Date();
  }

  public updateConfig(retentionMonths: number, autoPurge: boolean): void {
    if (retentionMonths <= 0) {
      throw new ValidationError('Retention period months must be positive.');
    }
    this._retentionPeriodMonths = retentionMonths;
    this._autoPurgeEnabled = autoPurge;
    this._updatedAt = new Date();
  }
}

export interface RetentionExecutionRecordProps {
  id: string;
  organizationId: string;
  executedAt?: Date;
  recordsPurgedCount: number;
  executionStatus: string;
  auditLogReference?: string | null;
}

export class RetentionExecutionRecord extends TenantScopedEntity<string> {
  private readonly _executedAt: Date;
  private readonly _recordsPurgedCount: number;
  private readonly _executionStatus: string;
  private readonly _auditLogReference: string | null;

  constructor(props: RetentionExecutionRecordProps) {
    super(props.id, props.organizationId, props.executedAt);
    this._executedAt = props.executedAt ? new Date(props.executedAt.getTime()) : new Date();
    this._recordsPurgedCount = props.recordsPurgedCount;
    this._executionStatus = props.executionStatus;
    this._auditLogReference = props.auditLogReference ?? null;
  }

  public get executedAt(): Date {
    return new Date(this._executedAt.getTime());
  }

  public get recordsPurgedCount(): number {
    return this._recordsPurgedCount;
  }

  public get executionStatus(): string {
    return this._executionStatus;
  }

  public get auditLogReference(): string | null {
    return this._auditLogReference;
  }
}
