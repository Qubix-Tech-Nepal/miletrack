import { PolicyEvaluation, PolicyEvaluationResult } from '../../../domain/policy/PolicyEvaluation.ts';

export interface IPolicyEvaluationRepository {
  findById(organizationId: string, id: string): Promise<PolicyEvaluation | null>;
  findLatestForEntity(organizationId: string, targetEntityType: 'TRIP' | 'SUBMISSION', targetEntityId: string): Promise<PolicyEvaluation | null>;
  save(evaluation: PolicyEvaluation, results: PolicyEvaluationResult[]): Promise<void>;
  listResults(evaluationId: string): Promise<PolicyEvaluationResult[]>;
}
