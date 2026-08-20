import type { IPolicyEvaluationRepository } from '../../application/ports/repositories/IPolicyEvaluationRepository';
import { PolicyEvaluation, PolicyEvaluationResult } from '../../domain/policy/PolicyEvaluation';
import { BasePostgresRepository } from './BasePostgresRepository';

export class PostgresPolicyEvaluationRepository
  extends BasePostgresRepository
  implements IPolicyEvaluationRepository
{
  private mapRowToEvaluation(row: any): PolicyEvaluation {
    return new PolicyEvaluation({
      id: row.id,
      organizationId: row.organization_id,
      targetEntityType: row.target_entity_type,
      targetEntityId: row.target_entity_id,
      evaluatedAt: this.toDate(row.evaluated_at) || new Date(),
      hasBlockingViolations: Boolean(row.has_blocking_violations),
      evaluationSummary: typeof row.evaluation_summary === 'object' && row.evaluation_summary !== null ? row.evaluation_summary : {},
    });
  }

  private mapRowToResult(row: any): PolicyEvaluationResult {
    return new PolicyEvaluationResult({
      id: row.id,
      evaluationId: row.evaluation_id,
      policyRuleId: row.policy_rule_id,
      ruleKey: row.rule_key,
      passed: Boolean(row.passed),
      severity: row.severity,
      measuredValue: row.measured_value,
      thresholdValue: row.threshold_value,
      message: row.message,
    });
  }

  public async findById(organizationId: string, id: string): Promise<PolicyEvaluation | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, target_entity_type, target_entity_id,
              evaluated_at, has_blocking_violations, evaluation_summary
       FROM policy_evaluations
       WHERE organization_id = $1 AND id = $2`,
      [organizationId, id]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEvaluation(result.rows[0]);
  }

  public async findLatestForEntity(
    organizationId: string,
    targetEntityType: 'TRIP' | 'SUBMISSION',
    targetEntityId: string
  ): Promise<PolicyEvaluation | null> {
    this.validateTenant(organizationId);
    const result = await this.client.query(
      `SELECT id, organization_id, target_entity_type, target_entity_id,
              evaluated_at, has_blocking_violations, evaluation_summary
       FROM policy_evaluations
       WHERE organization_id = $1
         AND target_entity_type = $2
         AND target_entity_id = $3
       ORDER BY evaluated_at DESC
       LIMIT 1`,
      [organizationId, targetEntityType, targetEntityId]
    );

    if (result.rows.length === 0) return null;
    return this.mapRowToEvaluation(result.rows[0]);
  }

  public async save(evaluation: PolicyEvaluation, results: PolicyEvaluationResult[]): Promise<void> {
    this.validateTenant(evaluation.organizationId);
    await this.client.query(
      `INSERT INTO policy_evaluations (
         id, organization_id, target_entity_type, target_entity_id,
         evaluated_at, has_blocking_violations, evaluation_summary
       ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        evaluation.id,
        evaluation.organizationId,
        evaluation.targetEntityType,
        evaluation.targetEntityId,
        evaluation.evaluatedAt,
        evaluation.hasBlockingViolations,
        JSON.stringify(evaluation.evaluationSummary),
      ]
    );

    for (const res of results) {
      await this.client.query(
        `INSERT INTO policy_evaluation_results (
           id, evaluation_id, policy_rule_id, rule_key, passed,
           severity, measured_value, threshold_value, message
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          res.id,
          res.evaluationId,
          res.policyRuleId,
          res.ruleKey,
          res.passed,
          res.severity,
          res.measuredValue,
          res.thresholdValue,
          res.message,
        ]
      );
    }
  }

  public async listResults(evaluationId: string): Promise<PolicyEvaluationResult[]> {
    const result = await this.client.query(
      `SELECT id, evaluation_id, policy_rule_id, rule_key, passed,
              severity, measured_value, threshold_value, message
       FROM policy_evaluation_results
       WHERE evaluation_id = $1
       ORDER BY passed ASC, severity DESC`,
      [evaluationId]
    );

    return result.rows.map((row) => this.mapRowToResult(row));
  }
}
