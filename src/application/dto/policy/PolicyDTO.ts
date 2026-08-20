import { PolicyScope } from '../../../domain/policy/Policy.ts';
import { RuleValueType, FlagSeverity } from '../../../domain/policy/PolicyRule.ts';

export interface CreatePolicyRuleDTO {
  ruleKey: string;
  ruleValueType?: RuleValueType;
  booleanValue?: boolean | null;
  numericValue?: number | null;
  stringValue?: string | null;
  jsonValue?: unknown;
  severity?: FlagSeverity;
  errorMessage: string;
  isEnabled?: boolean;
}

export interface CreatePolicyDTO {
  name: string;
  description?: string | null;
  scope?: PolicyScope;
  priority?: number;
  rules?: CreatePolicyRuleDTO[];
}

export interface PolicyRuleResponseDTO {
  id: string;
  policyId: string;
  ruleKey: string;
  ruleValueType: RuleValueType;
  booleanValue: boolean | null;
  numericValue: number | null;
  stringValue: string | null;
  jsonValue: unknown;
  severity: FlagSeverity;
  errorMessage: string;
  isEnabled: boolean;
}

export interface PolicyResponseDTO {
  id: string;
  organizationId: string;
  name: string;
  description: string | null;
  scope: PolicyScope;
  version: number;
  isActive: boolean;
  priority: number;
  rules: PolicyRuleResponseDTO[];
  createdAt: string;
  updatedAt: string;
}
