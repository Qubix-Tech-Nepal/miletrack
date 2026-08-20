import { AggregateRoot } from '../common/AggregateRoot.ts';
import { Distance, DistanceUnit } from '../common/Distance.ts';
import { Money } from '../common/Money.ts';
import {
  SubmissionStatus,
  ApprovalAction,
  ApprovalStage,
  VALID_SUBMISSION_TRANSITIONS,
} from './SubmissionStatus.ts';
import { SubmissionItem } from './SubmissionItem.ts';
import { ApprovalEvent } from './ApprovalEvent.ts';
import { ValidationError, StateTransitionError } from '../errors/DomainError.ts';

export interface SubmissionProps {
  id: string;
  organizationId: string;
  submitterMemberId: string;
  title: string;
  periodStartDate?: Date | null;
  periodEndDate?: Date | null;
  status?: SubmissionStatus;
  totalDistance?: Distance;
  totalReimbursementAmount?: Money;
  currency?: string;
  submittedAt?: Date | null;
  managerApprovedAt?: Date | null;
  financeApprovedAt?: Date | null;
  paidAt?: Date | null;
  notes?: string | null;
  items?: SubmissionItem[];
  approvalEvents?: ApprovalEvent[];
  createdAt?: Date;
  updatedAt?: Date;
}

export class Submission extends AggregateRoot<string> {
  private readonly _submitterMemberId: string;
  private _title: string;
  private _periodStartDate: Date | null;
  private _periodEndDate: Date | null;
  private _status: SubmissionStatus;
  private _totalDistance: Distance;
  private _totalReimbursementAmount: Money;
  private readonly _currency: string;
  private _submittedAt: Date | null;
  private _managerApprovedAt: Date | null;
  private _financeApprovedAt: Date | null;
  private _paidAt: Date | null;
  private _notes: string | null;

  private _items: SubmissionItem[];
  private _approvalEvents: ApprovalEvent[];

  constructor(props: SubmissionProps) {
    super(props.id, props.organizationId, props.createdAt, props.updatedAt);
    if (!props.submitterMemberId) {
      throw new ValidationError('Submission must belong to a submitterMemberId.');
    }
    if (!props.title || props.title.trim().length === 0) {
      throw new ValidationError('Submission title cannot be empty.');
    }
    if (props.periodStartDate && props.periodEndDate && props.periodStartDate > props.periodEndDate) {
      throw new ValidationError('periodStartDate cannot be after periodEndDate.');
    }

    this._submitterMemberId = props.submitterMemberId;
    this._title = props.title.trim();
    this._periodStartDate = props.periodStartDate ? new Date(props.periodStartDate.getTime()) : null;
    this._periodEndDate = props.periodEndDate ? new Date(props.periodEndDate.getTime()) : null;
    this._status = props.status ?? 'DRAFT';
    this._currency = (props.currency ?? 'USD').toUpperCase();
    this._submittedAt = props.submittedAt ? new Date(props.submittedAt.getTime()) : null;
    this._managerApprovedAt = props.managerApprovedAt ? new Date(props.managerApprovedAt.getTime()) : null;
    this._financeApprovedAt = props.financeApprovedAt ? new Date(props.financeApprovedAt.getTime()) : null;
    this._paidAt = props.paidAt ? new Date(props.paidAt.getTime()) : null;
    this._notes = props.notes ?? null;

    this._items = props.items ? [...props.items] : [];
    this._approvalEvents = props.approvalEvents ? [...props.approvalEvents] : [];

    this._totalDistance = props.totalDistance ?? Distance.zero();
    this._totalReimbursementAmount = props.totalReimbursementAmount ?? Money.zero(this._currency);

    if (this._items.length > 0) {
      this.recalculateTotals();
    }
  }

  public get submitterMemberId(): string {
    return this._submitterMemberId;
  }

  public get title(): string {
    return this._title;
  }

  public get periodStartDate(): Date | null {
    return this._periodStartDate ? new Date(this._periodStartDate.getTime()) : null;
  }

  public get periodEndDate(): Date | null {
    return this._periodEndDate ? new Date(this._periodEndDate.getTime()) : null;
  }

  public get status(): SubmissionStatus {
    return this._status;
  }

  public get totalDistance(): Distance {
    return this._totalDistance;
  }

  public get totalReimbursementAmount(): Money {
    return this._totalReimbursementAmount;
  }

  public get currency(): string {
    return this._currency;
  }

  public get submittedAt(): Date | null {
    return this._submittedAt ? new Date(this._submittedAt.getTime()) : null;
  }

  public get managerApprovedAt(): Date | null {
    return this._managerApprovedAt ? new Date(this._managerApprovedAt.getTime()) : null;
  }

  public get financeApprovedAt(): Date | null {
    return this._financeApprovedAt ? new Date(this._financeApprovedAt.getTime()) : null;
  }

  public get paidAt(): Date | null {
    return this._paidAt ? new Date(this._paidAt.getTime()) : null;
  }

  public get notes(): string | null {
    return this._notes;
  }

  public get items(): readonly SubmissionItem[] {
    return Object.freeze([...this._items]);
  }

  public get approvalEvents(): readonly ApprovalEvent[] {
    return Object.freeze([...this._approvalEvents]);
  }

  public get isDraft(): boolean {
    return this._status === 'DRAFT';
  }

  // --- Aggregate Management ---

  public addItem(item: SubmissionItem): void {
    this.assertSameTenant(item.organizationId);
    if (this._status !== 'DRAFT') {
      throw new StateTransitionError('Submission', this._status, this._status, 'Cannot add items to non-draft submission.');
    }
    if (this._items.some(i => i.tripId === item.tripId)) {
      throw new ValidationError(`Trip '${item.tripId}' is already included in this submission.`);
    }
    this._items.push(item);
    this.recalculateTotals();
  }

  public removeItem(tripId: string): void {
    if (this._status !== 'DRAFT') {
      throw new StateTransitionError('Submission', this._status, this._status, 'Cannot remove items from non-draft submission.');
    }
    this._items = this._items.filter(i => i.tripId !== tripId);
    this.recalculateTotals();
  }

  public recalculateTotals(): void {
    let sumAmount = Money.zero(this._currency);
    let totalDistVal = 0;
    let unit: DistanceUnit = 'MILES';

    for (const item of this._items) {
      sumAmount = sumAmount.add(item.calculatedAmount);
      unit = item.billableDistanceSnapshot.unit;
      totalDistVal += item.billableDistanceSnapshot.value;
    }

    this._totalDistance = Distance.from(totalDistVal, unit);
    this._totalReimbursementAmount = sumAmount;
    this._updatedAt = new Date();
  }

  public updateTitle(title: string, notes?: string | null): void {
    if (this._status !== 'DRAFT') {
      throw new StateTransitionError('Submission', this._status, this._status, 'Cannot update details on non-draft submission.');
    }
    if (!title || title.trim().length === 0) {
      throw new ValidationError('Title cannot be empty.');
    }
    this._title = title.trim();
    if (notes !== undefined) this._notes = notes;
    this._updatedAt = new Date();
  }

  // --- Multi-Stage Workflow Actions ---

  public submit(): void {
    if (this._items.length === 0) {
      throw new ValidationError('Cannot submit an empty reimbursement request with zero trips.');
    }
    this.recalculateTotals();
    if (this._totalReimbursementAmount.isZero() && this._totalDistance.isZero()) {
      throw new ValidationError('Cannot submit a claim with zero distance and zero reimbursement amount.');
    }

    this._submittedAt = new Date();
    this.recordTransition('SUBMITTED', 'SUBMISSION_STAGE', 'SUBMIT', this._submitterMemberId, 'Claim submitted for review.');
  }

  public startManagerReview(managerMemberId: string): void {
    this.recordTransition('UNDER_MANAGER_REVIEW', 'MANAGER_STAGE', 'APPROVE', managerMemberId, 'Manager started review.');
  }

  public approveByManager(managerMemberId: string, notes?: string | null): void {
    if (managerMemberId === this._submitterMemberId) {
      throw new ValidationError('Segregation of Duties violation: Submitter cannot approve their own submission.');
    }
    this._managerApprovedAt = new Date();
    this.recordTransition('MANAGER_APPROVED', 'MANAGER_STAGE', 'APPROVE', managerMemberId, notes ?? 'Manager approved submission.');
  }

  public startFinanceReview(financeMemberId: string): void {
    this.recordTransition('UNDER_FINANCE_REVIEW', 'FINANCE_STAGE', 'APPROVE', financeMemberId, 'Finance started review.');
  }

  public approveByFinance(financeMemberId: string, notes?: string | null): void {
    this._financeApprovedAt = new Date();
    this.recordTransition('FINANCE_APPROVED', 'FINANCE_STAGE', 'APPROVE', financeMemberId, notes ?? 'Finance approved submission.');
  }

  public reject(actorMemberId: string, stage: ApprovalStage, reason: string): void {
    if (!reason || reason.trim().length === 0) {
      throw new ValidationError('Reason is required to reject a submission.');
    }
    this.recordTransition('REJECTED', stage, 'REJECT', actorMemberId, reason.trim());
  }

  public recall(submitterMemberId: string): void {
    if (submitterMemberId !== this._submitterMemberId) {
      throw new ValidationError('Only the submitter can recall a submitted claim.');
    }
    this.recordTransition('DRAFT', 'SUBMISSION_STAGE', 'RECALL', submitterMemberId, 'Claim recalled by submitter.');
  }

  public markProcessingPayment(): void {
    this.recordTransition('PROCESSING_PAYMENT', 'SETTLEMENT_STAGE', 'APPROVE', 'SYSTEM', 'Batch payment processing started.');
  }

  public markPaid(paidAt: Date = new Date()): void {
    this._paidAt = new Date(paidAt.getTime());
    for (const item of this._items) {
      item.setStatus('DISBURSED');
    }
    this.recordTransition('PAID', 'SETTLEMENT_STAGE', 'APPROVE', 'SYSTEM', 'Claim marked as fully paid and disbursed.');
  }

  public cancel(actorMemberId: string): void {
    this.recordTransition('CANCELLED', 'SUBMISSION_STAGE', 'RECALL', actorMemberId, 'Claim cancelled.');
  }

  private recordTransition(
    nextStatus: SubmissionStatus,
    stage: ApprovalStage,
    action: ApprovalAction,
    actorMemberId: string,
    notes?: string | null
  ): void {
    const validTransitions = VALID_SUBMISSION_TRANSITIONS[this._status];
    if (!validTransitions.includes(nextStatus)) {
      throw new StateTransitionError('Submission', this._status, nextStatus, notes ?? undefined);
    }

    const previousStatus = this._status;
    this._status = nextStatus;
    this._updatedAt = new Date();

    const approvalEvent = new ApprovalEvent({
      id: crypto.randomUUID(),
      organizationId: this._organizationId,
      submissionId: this._id,
      actorMemberId,
      action,
      stage,
      previousStatus,
      newStatus: nextStatus,
      notes,
      createdAt: new Date(),
    });

    this._approvalEvents.push(approvalEvent);

    this.addDomainEvent({
      eventId: crypto.randomUUID(),
      occurredAt: new Date(),
      eventName: 'SubmissionStatusChanged',
      aggregateId: this._id,
      organizationId: this._organizationId,
      payload: {
        submissionId: this._id,
        previousStatus,
        newStatus: nextStatus,
        actorMemberId,
        stage,
        action,
        notes,
      },
    });
  }
}
