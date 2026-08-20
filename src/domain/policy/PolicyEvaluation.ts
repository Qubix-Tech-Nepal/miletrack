import { TenantScopedEntity } from '../common/TenantScopedEntity.ts';
import { Entity } from '../common/Entity.ts';
import { FlagSeverity } from './PolicyRule.ts';
import { ValidationError } from '../errors/DomainError.ts';

export interface PolicyEvaluationProps {
  id: string;
  organizationId: string;
  targetEntityType: 'TRIP' | 'SUBMISSION';
  targetEntityId: string;
  evaluatedAt?: Date;
  hasBlockingViolations?: boolean;
  evaluationSummary?: Readonly<Record<string, unknown>>;
}

export class PolicyEvaluation extends TenantScopedEntity<string> {
  private readonly _targetEntityType: 'TRIP' | 'SUBMISSION';
  private readonly _targetEntityId: string;
  private readonly _evaluatedAt: Date;
  private _hasBlockingViolations: boolean;
  private _evaluationSummary: Record<string, unknown>;

  constructor(props: PolicyEvaluationProps) {
    super(props.id, props.organizationId, props.evaluatedAt);
    if (!props.targetEntityId) throw new ValidationError('PolicyEvaluation must have a targetEntityId.');
    this._targetEntityType = props.targetEntityType;
    this._targetEntityId = props.targetEntityId;
    this._evaluatedAt = props.evaluatedAt ? new Date(props.evaluatedAt.getTime()) : new Date();
    this._hasBlockingViolations = props.hasBlockingViolations ?? false;
    this._evaluationSummary = props.evaluationSummary ? { ...props.evaluationSummary } : {};
  }

  public get targetEntityType(): 'TRIP' | 'SUBMISSION' {
    return this._targetEntityType;
  }

  public get targetEntityId(): string {
    return this._targetEntityId;
  }

  public get evaluatedAt(): Date {
    return new Date(this._evaluatedAt.getTime());
  }

  public get hasBlockingViolations(): boolean {
    return this._hasBlockingViolations;
  }

  public get evaluationSummary(): Readonly<Record<string, unknown>> {
    return Object.freeze({ ...this._evaluationSummary });
  }

  public recordResults(hasBlocking: boolean, summary: Record<string, unknown>): void {
    this._hasBlockingViolations = hasBlocking;
    this._evaluationSummary = { ...summary };
  }
}

export interface PolicyEvaluationResultProps {
  id: string;
  evaluationId: string;
  policyRuleId?: string | null;
  ruleKey: string;
  passed: boolean;
  severity: FlagSeverity;
  measuredValue?: string | null;
  thresholdValue?: string | null;
  message: string;
}

export class PolicyEvaluationResult extends Entity<string> {
  private readonly _evaluationId: string;
  private readonly _policyRuleId: string | null;
  private readonly _ruleKey: string;
  private readonly _passed: boolean;
  private readonly _severity: FlagSeverity;
  private readonly _measuredValue: string | null;
  private readonly _thresholdValue: string | null;
  private readonly _message: string;

  constructor(props: PolicyEvaluationResultProps) {
    super(props.id);
    if (!props.evaluationId) throw new ValidationError('PolicyEvaluationResult must have an evaluationId.');
    if (!props.ruleKey) throw new ValidationError('PolicyEvaluationResult must have a ruleKey.');
    this._evaluationId = props.evaluationId;
    this._policyRuleId = props.policyRuleId ?? null;
    this._ruleKey = props.ruleKey;
    this._passed = props.passed;
    this._severity = props.severity;
    this._measuredValue = props.measuredValue ?? null;
    this._thresholdValue = props.thresholdValue ?? null;
    this._message = props.message;
  }

  public get evaluationId(): string {
    return this._evaluationId;
  }

  public get policyRuleId(): string | null {
    return this._policyRuleId;
  }

  public get ruleKey(): string {
    return this._ruleKey;
  }

  public get passed(): boolean {
    return this._passed;
  }

  public get severity(): FlagSeverity {
    return this._severity;
  }

  public get measuredValue(): string | null {
    return this._measuredValue;
  }

  public get thresholdValue(): string | null {
    return this._thresholdValue;
  }

  public get message(): string {
    return this._message;
  }
}
