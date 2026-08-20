import { TenantScopedEntity } from '../common/TenantScopedEntity.ts';
import { Money } from '../common/Money.ts';
import { BatchStatus } from './SubmissionStatus.ts';
import { ValidationError, StateTransitionError } from '../errors/DomainError.ts';

export interface DisbursementBatchItemProps {
  id: string;
  organizationId: string;
  disbursementBatchId: string;
  submissionId: string;
  allocatedAmount: Money;
  status?: BatchStatus;
  createdAt?: Date;
}

export class DisbursementBatchItem extends TenantScopedEntity<string> {
  private readonly _disbursementBatchId: string;
  private readonly _submissionId: string;
  private readonly _allocatedAmount: Money;
  private _status: BatchStatus;

  constructor(props: DisbursementBatchItemProps) {
    super(props.id, props.organizationId, props.createdAt);
    if (!props.disbursementBatchId) throw new ValidationError('DisbursementBatchItem must have a disbursementBatchId.');
    if (!props.submissionId) throw new ValidationError('DisbursementBatchItem must reference a submissionId.');

    this._disbursementBatchId = props.disbursementBatchId;
    this._submissionId = props.submissionId;
    this._allocatedAmount = props.allocatedAmount;
    this._status = props.status ?? 'DRAFT';
  }

  public get disbursementBatchId(): string {
    return this._disbursementBatchId;
  }

  public get submissionId(): string {
    return this._submissionId;
  }

  public get allocatedAmount(): Money {
    return this._allocatedAmount;
  }

  public get status(): BatchStatus {
    return this._status;
  }

  public setStatus(status: BatchStatus): void {
    this._status = status;
    this._updatedAt = new Date();
  }
}

export interface DisbursementBatchProps {
  id: string;
  organizationId: string;
  batchNumber: string;
  status?: BatchStatus;
  totalAmount?: Money;
  currency?: string;
  itemCount?: number;
  paymentReference?: string | null;
  exportFormat?: string | null;
  exportedAt?: Date | null;
  paidAt?: Date | null;
  createdByMemberId?: string | null;
  items?: DisbursementBatchItem[];
  createdAt?: Date;
  updatedAt?: Date;
}

export class DisbursementBatch extends TenantScopedEntity<string> {
  private readonly _batchNumber: string;
  private _status: BatchStatus;
  private _totalAmount: Money;
  private readonly _currency: string;
  private _itemCount: number;
  private _paymentReference: string | null;
  private _exportFormat: string | null;
  private _exportedAt: Date | null;
  private _paidAt: Date | null;
  private readonly _createdByMemberId: string | null;
  private _items: DisbursementBatchItem[];

  constructor(props: DisbursementBatchProps) {
    super(props.id, props.organizationId, props.createdAt, props.updatedAt);
    if (!props.batchNumber || props.batchNumber.trim().length === 0) {
      throw new ValidationError('DisbursementBatch must have a batchNumber.');
    }

    this._batchNumber = props.batchNumber.trim().toUpperCase();
    this._status = props.status ?? 'DRAFT';
    this._currency = (props.currency ?? 'USD').toUpperCase();
    this._totalAmount = props.totalAmount ?? Money.zero(this._currency);
    this._itemCount = props.itemCount ?? 0;
    this._paymentReference = props.paymentReference ?? null;
    this._exportFormat = props.exportFormat ?? null;
    this._exportedAt = props.exportedAt ? new Date(props.exportedAt.getTime()) : null;
    this._paidAt = props.paidAt ? new Date(props.paidAt.getTime()) : null;
    this._createdByMemberId = props.createdByMemberId ?? null;
    this._items = props.items ? [...props.items] : [];

    this.recalculateTotals();
  }

  public get batchNumber(): string {
    return this._batchNumber;
  }

  public get status(): BatchStatus {
    return this._status;
  }

  public get totalAmount(): Money {
    return this._totalAmount;
  }

  public get currency(): string {
    return this._currency;
  }

  public get itemCount(): number {
    return this._itemCount;
  }

  public get paymentReference(): string | null {
    return this._paymentReference;
  }

  public get exportFormat(): string | null {
    return this._exportFormat;
  }

  public get exportedAt(): Date | null {
    return this._exportedAt ? new Date(this._exportedAt.getTime()) : null;
  }

  public get paidAt(): Date | null {
    return this._paidAt ? new Date(this._paidAt.getTime()) : null;
  }

  public get createdByMemberId(): string | null {
    return this._createdByMemberId;
  }

  public get items(): readonly DisbursementBatchItem[] {
    return Object.freeze([...this._items]);
  }

  public addItem(item: DisbursementBatchItem): void {
    this.assertSameTenant(item.organizationId);
    if (this._status !== 'DRAFT') {
      throw new StateTransitionError('DisbursementBatch', this._status, this._status, 'Cannot add items to non-draft batch.');
    }
    this._items.push(item);
    this.recalculateTotals();
  }

  public recalculateTotals(): void {
    let sum = Money.zero(this._currency);
    for (const item of this._items) {
      sum = sum.add(item.allocatedAmount);
    }
    this._totalAmount = sum;
    this._itemCount = this._items.length;
    this._updatedAt = new Date();
  }

  public exportBatch(format: string): void {
    if (this._status !== 'DRAFT' && this._status !== 'EXPORTED') {
      throw new StateTransitionError('DisbursementBatch', this._status, 'EXPORTED');
    }
    this._exportFormat = format;
    this._exportedAt = new Date();
    this._status = 'EXPORTED';
    this._updatedAt = new Date();
  }

  public markPaid(paymentRef: string): void {
    this._paymentReference = paymentRef;
    this._paidAt = new Date();
    this._status = 'PAID';
    for (const item of this._items) {
      item.setStatus('PAID');
    }
    this._updatedAt = new Date();
  }
}
