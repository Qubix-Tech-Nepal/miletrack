import { Submission } from '../../../domain/reimbursement/Submission.ts';
import { SubmissionStatus } from '../../../domain/reimbursement/SubmissionStatus.ts';

export interface SubmissionQueryFilter {
  submitterMemberId?: string;
  status?: SubmissionStatus | SubmissionStatus[];
  startDate?: Date;
  endDate?: Date;
  minAmount?: number;
  maxAmount?: number;
}

export interface ISubmissionRepository {
  findById(organizationId: string, id: string): Promise<Submission | null>;
  findWithLock(organizationId: string, id: string): Promise<Submission | null>; // Pessimistic locking (SELECT FOR UPDATE)
  list(organizationId: string, filter: SubmissionQueryFilter, limit?: number, offset?: number): Promise<Submission[]>;
  count(organizationId: string, filter: SubmissionQueryFilter): Promise<number>;
  save(submission: Submission): Promise<void>;
  update(submission: Submission): Promise<void>;
  delete(organizationId: string, id: string): Promise<void>;
}
