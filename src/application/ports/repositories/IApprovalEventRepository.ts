import { ApprovalEvent } from '../../../domain/reimbursement/ApprovalEvent.ts';

export interface IApprovalEventRepository {
  listBySubmission(organizationId: string, submissionId: string): Promise<ApprovalEvent[]>;
  save(event: ApprovalEvent): Promise<void>;
}
