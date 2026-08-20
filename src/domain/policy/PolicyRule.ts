import { TenantScopedEntity } from '../common/TenantScopedEntity.ts';
import { ValidationError } from '../errors/DomainError.ts';

export type RuleValueType = 'BOOLEAN' | 'NUMERIC' | 'STRING' | 'ARRAY' | 'JSON';
export type FlagSeverity = 'INFO' | 'WARNING' | 'FATAL';

export interface PolicyRuleProps {
  id: string;
  organizationId: string;
  policyId: string;
  ruleKey: string;
  ruleValueType?: RuleValueType;
  booleanValue?: boolean | null;
  numericValue?: number | null;
  stringValue?: string | null;
  jsonValue?: unknown;
  severity?: FlagSeverity;
  errorMessage: string;
  isEnabled?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export class PolicyRule extends TenantScopedEntity<string> {
  private readonly _policyId: string;
  private readonly _ruleKey: string;
  private readonly _ruleValueType: RuleValueType;
  private _booleanValue: boolean | null;
  private _numericValue: number | null;
  private _stringValue: string | null;
  private _jsonValue: unknown;
  private _severity: FlagSeverity;
  private _errorMessage: string;
  private _isEnabled: boolean;

  constructor(props: PolicyRuleProps) {
    super(props.id, props.organizationId, props.createdAt, props.updatedAt);
    if (!props.policyId) throw new ValidationError('PolicyRule must have a policyId.');
    if (!props.ruleKey || props.ruleKey.trim().length === 0) {
      throw new ValidationError('PolicyRule must have a ruleKey.');
    }
    if (!props.errorMessage || props.errorMessage.trim().length === 0) {
      throw new ValidationError('PolicyRule must have an errorMessage.');
    }

    this._policyId = props.policyId;
    this._ruleKey = props.ruleKey.trim().toUpperCase();
    this._ruleValueType = props.ruleValueType ?? 'NUMERIC';
    this._booleanValue = props.booleanValue ?? null;
    this._numericValue = props.numericValue ?? null;
    this._stringValue = props.stringValue ?? null;
    this._jsonValue = props.jsonValue ?? null;
    this._severity = props.severity ?? 'WARNING';
    this._errorMessage = props.errorMessage.trim();
    this._isEnabled = props.isEnabled ?? true;
  }

  public get policyId(): string {
    return this._policyId;
  }

  public get ruleKey(): string {
    return this._ruleKey;
  }

  public get ruleValueType(): RuleValueType {
    return this._ruleValueType;
  }

  public get booleanValue(): boolean | null {
    return this._booleanValue;
  }

  public get numericValue(): number | null {
    return this._numericValue;
  }

  public get stringValue(): string | null {
    return this._stringValue;
  }

  public get jsonValue(): unknown {
    return this._jsonValue;
  }

  public get severity(): FlagSeverity {
    return this._severity;
  }

  public get errorMessage(): string {
    return this._errorMessage;
  }

  public get isEnabled(): boolean {
    return this._isEnabled;
  }

  public updateRule(props: Partial<Pick<PolicyRuleProps, 'booleanValue' | 'numericValue' | 'stringValue' | 'jsonValue' | 'severity' | 'errorMessage' | 'isEnabled'>>): void {
    if (props.booleanValue !== undefined) this._booleanValue = props.booleanValue;
    if (props.numericValue !== undefined) this._numericValue = props.numericValue;
    if (props.stringValue !== undefined) this._stringValue = props.stringValue;
    if (props.jsonValue !== undefined) this._jsonValue = props.jsonValue;
    if (props.severity !== undefined) this._severity = props.severity;
    if (props.errorMessage !== undefined) {
      if (!props.errorMessage.trim()) throw new ValidationError('Error message cannot be empty.');
      this._errorMessage = props.errorMessage.trim();
    }
    if (props.isEnabled !== undefined) this._isEnabled = props.isEnabled;
    this._updatedAt = new Date();
  }
}
