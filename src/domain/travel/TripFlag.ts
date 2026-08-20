import { TenantScopedEntity } from '../common/TenantScopedEntity.ts';
import { FlagSeverity, FlagStatus } from './TripFlagEnums.ts';
import { ValidationError } from '../errors/DomainError.ts';

export interface TripFlagProps {
  id: string;
  organizationId: string;
  tripId: string;
  ruleKey: string;
  severity?: FlagSeverity;
  status?: FlagStatus;
  measuredValue?: number | null;
  thresholdValue?: number | null;
  explanation: string;
  reviewedByMemberId?: string | null;
  reviewedAt?: Date | null;
  resolutionNotes?: string | null;
  detectedAt?: Date;
}

export class TripFlag extends TenantScopedEntity<string> {
  private readonly _tripId: string;
  private readonly _ruleKey: string;
  private readonly _severity: FlagSeverity;
  private _status: FlagStatus;
  private readonly _measuredValue: number | null;
  private readonly _thresholdValue: number | null;
  private readonly _explanation: string;
  private _reviewedByMemberId: string | null;
  private _reviewedAt: Date | null;
  private _resolutionNotes: string | null;
  private readonly _detectedAt: Date;

  constructor(props: TripFlagProps) {
    super(props.id, props.organizationId, props.detectedAt);
    if (!props.tripId) throw new ValidationError('TripFlag must belong to a tripId.');
    if (!props.ruleKey) throw new ValidationError('TripFlag must have a ruleKey.');
    if (!props.explanation || props.explanation.trim().length === 0) {
      throw new ValidationError('TripFlag must have an explanation.');
    }

    this._tripId = props.tripId;
    this._ruleKey = props.ruleKey;
    this._severity = props.severity ?? 'WARNING';
    this._status = props.status ?? 'DETECTED';
    this._measuredValue = props.measuredValue ?? null;
    this._thresholdValue = props.thresholdValue ?? null;
    this._explanation = props.explanation.trim();
    this._reviewedByMemberId = props.reviewedByMemberId ?? null;
    this._reviewedAt = props.reviewedAt ? new Date(props.reviewedAt.getTime()) : null;
    this._resolutionNotes = props.resolutionNotes ?? null;
    this._detectedAt = props.detectedAt ? new Date(props.detectedAt.getTime()) : new Date();
  }

  public get tripId(): string {
    return this._tripId;
  }

  public get ruleKey(): string {
    return this._ruleKey;
  }

  public get severity(): FlagSeverity {
    return this._severity;
  }

  public get status(): FlagStatus {
    return this._status;
  }

  public get measuredValue(): number | null {
    return this._measuredValue;
  }

  public get thresholdValue(): number | null {
    return this._thresholdValue;
  }

  public get explanation(): string {
    return this._explanation;
  }

  public get reviewedByMemberId(): string | null {
    return this._reviewedByMemberId;
  }

  public get reviewedAt(): Date | null {
    return this._reviewedAt ? new Date(this._reviewedAt.getTime()) : null;
  }

  public get resolutionNotes(): string | null {
    return this._resolutionNotes;
  }

  public get detectedAt(): Date {
    return new Date(this._detectedAt.getTime());
  }

  public acknowledgeByUser(): void {
    this._status = 'ACKNOWLEDGED_BY_USER';
    this._updatedAt = new Date();
  }

  public resolve(reviewerMemberId: string, notes?: string | null): void {
    this._status = 'RESOLVED';
    this._reviewedByMemberId = reviewerMemberId;
    this._reviewedAt = new Date();
    this._resolutionNotes = notes ?? null;
    this._updatedAt = new Date();
  }

  public dismiss(reviewerMemberId: string, reason: string): void {
    if (!reason || reason.trim().length === 0) {
      throw new ValidationError('Dismissing a flag requires a reason.');
    }
    this._status = 'DISMISSED';
    this._reviewedByMemberId = reviewerMemberId;
    this._reviewedAt = new Date();
    this._resolutionNotes = reason.trim();
    this._updatedAt = new Date();
  }
}
