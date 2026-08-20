import { TenantScopedEntity } from '../common/TenantScopedEntity.ts';
import { Distance } from '../common/Distance.ts';
import { Money } from '../common/Money.ts';
import { ValidationError } from '../errors/DomainError.ts';

export interface MileageTaxRecordProps {
  id: string;
  organizationId: string;
  orgMemberId: string;
  jurisdictionProfileId?: string | null;
  taxYear: number;
  totalBusinessDistance: Distance;
  totalReimbursedAmount: Money;
  currency?: string;
  exportFormat: string; // 'PDF_LOGBOOK' | 'CSV_COMPLIANCE'
  generatedAt?: Date;
  documentHash: string;
  storageUrl?: string | null;
}

export class MileageTaxRecord extends TenantScopedEntity<string> {
  private readonly _orgMemberId: string;
  private readonly _jurisdictionProfileId: string | null;
  private readonly _taxYear: number;
  private readonly _totalBusinessDistance: Distance;
  private readonly _totalReimbursedAmount: Money;
  private readonly _currency: string;
  private readonly _exportFormat: string;
  private readonly _generatedAt: Date;
  private readonly _documentHash: string;
  private readonly _storageUrl: string | null;

  constructor(props: MileageTaxRecordProps) {
    super(props.id, props.organizationId, props.generatedAt);
    if (!props.orgMemberId) throw new ValidationError('MileageTaxRecord must have an orgMemberId.');
    if (!props.documentHash) throw new ValidationError('MileageTaxRecord must have a documentHash.');
    if (props.taxYear < 1970 || props.taxYear > 2100) {
      throw new ValidationError(`Invalid tax year: ${props.taxYear}`);
    }

    this._orgMemberId = props.orgMemberId;
    this._jurisdictionProfileId = props.jurisdictionProfileId ?? null;
    this._taxYear = props.taxYear;
    this._totalBusinessDistance = props.totalBusinessDistance;
    this._totalReimbursedAmount = props.totalReimbursedAmount;
    this._currency = (props.currency ?? 'USD').toUpperCase();
    this._exportFormat = props.exportFormat;
    this._generatedAt = props.generatedAt ? new Date(props.generatedAt.getTime()) : new Date();
    this._documentHash = props.documentHash;
    this._storageUrl = props.storageUrl ?? null;
  }

  public get orgMemberId(): string {
    return this._orgMemberId;
  }

  public get jurisdictionProfileId(): string | null {
    return this._jurisdictionProfileId;
  }

  public get taxYear(): number {
    return this._taxYear;
  }

  public get totalBusinessDistance(): Distance {
    return this._totalBusinessDistance;
  }

  public get totalReimbursedAmount(): Money {
    return this._totalReimbursedAmount;
  }

  public get currency(): string {
    return this._currency;
  }

  public get exportFormat(): string {
    return this._exportFormat;
  }

  public get generatedAt(): Date {
    return new Date(this._generatedAt.getTime());
  }

  public get documentHash(): string {
    return this._documentHash;
  }

  public get storageUrl(): string | null {
    return this._storageUrl;
  }
}
