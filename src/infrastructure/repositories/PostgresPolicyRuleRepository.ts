import type { IPolicyRuleRepository } from '../../application/ports/repositories/IPolicyRuleRepository';
import { PolicyRule } from '../../domain/policy/PolicyRule';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresPolicyRuleRepository extends BasePostgresRepository implements IPolicyRuleRepository {
  private mapRowToEntity(row: any): PolicyRule {
    return new PolicyRule({
      id: row.id,
      organizationId: row.organization_id,
      policyId: row.policy_id,
      ruleKey: row.rule_key,
      ruleValueType: row.rule_value_type,
      booleanValue: row.boolean_value !== null ? Boolean(row.boolean_value) : null,
      numericValue: row.numeric_value !== null ? this.toNumber(row.numeric_value) : null,
      stringValue: row.string_value,
      jsonValue: typeof row.json_value === 'object' && row.json_value !== null ? row.json_value : null,
      severity: row.severity,
      errorMessage: row.error_message,
      isEnabled: Boolean(row.is_enabled),
      createdAt: this.toDate(row.created_at) || new Date(),
      updatedAt: this.toDate(row.updated_at) || new Date(),
    });
  }

  public async findById(organizationId: string, id: string): Promise<PolicyRule | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, policy_id, rule_key, rule_value_type,
              boolean_value, numeric_value, string_value, json_value,
              severity, error_message, is_enabled, created_at, updated_at
       FROM policy_rules
       WHERE organization_id = $1 AND id = $2`,
      [organizationId, id]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEntity(result.rows[0]);
  }

  public async listByPolicy(organizationId: string, policyId: string): Promise<PolicyRule[]> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, policy_id, rule_key, rule_value_type,
              boolean_value, numeric_value, string_value, json_value,
              severity, error_message, is_enabled, created_at, updated_at
       FROM policy_rules
       WHERE organization_id = $1 AND policy_id = $2
       ORDER BY rule_key ASC`,
      [organizationId, policyId]
    );

    return result.rows.map((row) => this.mapRowToEntity(row));
  }

  public async save(rule: PolicyRule): Promise<void> {
    this.validateTenant(rule.organizationId);
    await this.client.query(
      `INSERT INTO policy_rules (
         id, organization_id, policy_id, rule_key, rule_value_type,
         boolean_value, numeric_value, string_value, json_value,
         severity, error_message, is_enabled, created_at, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
      [
        rule.id,
        rule.organizationId,
        rule.policyId,
        rule.ruleKey,
        rule.ruleValueType,
        rule.booleanValue,
        rule.numericValue,
        rule.stringValue,
        rule.jsonValue ? JSON.stringify(rule.jsonValue) : null,
        rule.severity,
        rule.errorMessage,
        rule.isEnabled,
        rule.createdAt,
        rule.updatedAt,
      ]
    );
  }

  public async update(rule: PolicyRule): Promise<void> {
    this.validateTenant(rule.organizationId);
    await this.client.query(
      `UPDATE policy_rules
       SET boolean_value = $3,
           numeric_value = $4,
           string_value = $5,
           json_value = $6,
           severity = $7,
           error_message = $8,
           is_enabled = $9,
           updated_at = $10
       WHERE organization_id = $1 AND id = $2`,
      [
        rule.organizationId,
        rule.id,
        rule.booleanValue,
        rule.numericValue,
        rule.stringValue,
        rule.jsonValue ? JSON.stringify(rule.jsonValue) : null,
        rule.severity,
        rule.errorMessage,
        rule.isEnabled,
        rule.updatedAt,
      ]
    );
  }

  public async delete(organizationId: string, id: string): Promise<void> {
    this.validateTenant(organizationId);
    await this.client.query(
      `DELETE FROM policy_rules WHERE organization_id = $1 AND id = $2`,
      [organizationId, id]
    );
  }
}
