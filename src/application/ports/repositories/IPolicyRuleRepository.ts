import { PolicyRule } from '../../../domain/policy/PolicyRule.ts';

export interface IPolicyRuleRepository {
  findById(organizationId: string, id: string): Promise<PolicyRule | null>;
  listByPolicy(organizationId: string, policyId: string): Promise<PolicyRule[]>;
  save(rule: PolicyRule): Promise<void>;
  update(rule: PolicyRule): Promise<void>;
  delete(organizationId: string, id: string): Promise<void>;
}
