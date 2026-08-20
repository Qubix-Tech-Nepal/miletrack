import { TenantScopedEntity } from '../common/TenantScopedEntity.ts';
import { Distance, DistanceUnit } from '../common/Distance.ts';
import { Money } from '../common/Money.ts';
import { SubmissionItemStatus } from './SubmissionStatus.ts';
import { ValidationError } from '../errors/DomainError.ts';

export interface RateSnapshot {
  rateId?: string | null;
  rateCode: string;
  rateValue: number; // 4 decimals e.g. 0.6700
  rateCurrency: string;
  rateUnit: DistanceUnit;
  rateEffectiveDate: Date;
  rateSource: string; // e.g. 'IRS_STANDARD_2024' or 'ORG_TIERED_SALES'
}

export interface SubmissionItemProps {
  id: string;
  organizationId: string;
  submissionId: string;
  tripId: string;
  rateSnapshot: RateSnapshot;
  billableDistanceSnapshot: Distance;
  calculatedAmount?: Money;
  itemStatus?: SubmissionItemStatus;
  reviewNotes?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export class SubmissionItem extends TenantScopedEntity<string> {
  private readonly _submissionId: string;
  private readonly _tripId: string;
  private readonly _rateSnapshot: Readonly<RateSnapshot>;
  private readonly _billableDistanceSnapshot: Distance;
  private readonly _calculatedAmount: Money;
  private _itemStatus: SubmissionItemStatus;
  private _reviewNotes: string | null;

  constructor(props: SubmissionItemProps) {
    super(props.id, props.organizationId, props.createdAt, props.updatedAt);
    if (!props.submissionId) throw new ValidationError('SubmissionItem must belong to a submissionId.');
    if (!props.tripId) throw new ValidationError('SubmissionItem must reference a tripId.');
    if (!props.rateSnapshot || !props.rateSnapshot.rateCode) {
      throw new ValidationError('SubmissionItem must freeze an immutable RateSnapshot.');
    }
    if (props.rateSnapshot.rateValue <= 0) {
      throw new ValidationError('Rate snapshot value must be greater than zero.');
    }

    this._submissionId = props.submissionId;
    this._tripId = props.tripId;
    this._rateSnapshot = Object.freeze({ ...props.rateSnapshot });
    this._billableDistanceSnapshot = props.billableDistanceSnapshot;

    if (props.calculatedAmount) {
      this._calculatedAmount = props.calculatedAmount;
    } else {
      // Calculate exact amount: billableDistance * rateValue
      // Normalize distance unit to rate unit if different
      const distanceInRateUnit = this._billableDistanceSnapshot.toUnit(this._rateSnapshot.rateUnit).value;
      const computed = Money.fromDecimal(
        (distanceInRateUnit * this._rateSnapshot.rateValue).toFixed(6),
        this._rateSnapshot.rateCurrency
      );
      this._calculatedAmount = computed;
    }

    this._itemStatus = props.itemStatus ?? 'PENDING';
    this._reviewNotes = props.reviewNotes ?? null;
  }

  public get submissionId(): string {
    return this._submissionId;
  }

  public get tripId(): string {
    return this._tripId;
  }

  public get rateSnapshot(): Readonly<RateSnapshot> {
    return this._rateSnapshot;
  }

  public get billableDistanceSnapshot(): Distance {
    return this._billableDistanceSnapshot;
  }

  public get calculatedAmount(): Money {
    return this._calculatedAmount;
  }

  public get itemStatus(): SubmissionItemStatus {
    return this._itemStatus;
  }

  public get reviewNotes(): string | null {
    return this._reviewNotes;
  }

  public setStatus(status: SubmissionItemStatus, notes?: string | null): void {
    this._itemStatus = status;
    if (notes !== undefined) this._reviewNotes = notes;
    this._updatedAt = new Date();
  }
}
