import { RetentionPolicy, RetentionExecutionRecord } from '../../../domain/compliance/RetentionPolicy.ts';

export interface IRetentionPolicyRepository {
  findByOrganization(organizationId: string): Promise<RetentionPolicy | null>;
  save(policy: RetentionPolicy): Promise<void>;
  update(policy: RetentionPolicy): Promise<void>;
  recordExecution(execution: RetentionExecutionRecord): Promise<void>;
  listExecutionHistory(organizationId: string): Promise<RetentionExecutionRecord[]>;
}
