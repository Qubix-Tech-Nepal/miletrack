import { SubmissionItem } from '../../../domain/reimbursement/SubmissionItem.ts';

export interface ISubmissionItemRepository {
  findById(organizationId: string, id: string): Promise<SubmissionItem | null>;
  listBySubmission(organizationId: string, submissionId: string): Promise<SubmissionItem[]>;
  findByTrip(organizationId: string, tripId: string): Promise<SubmissionItem | null>;
  save(item: SubmissionItem): Promise<void>;
  saveAll(organizationId: string, items: SubmissionItem[]): Promise<void>;
  deleteBySubmission(organizationId: string, submissionId: string): Promise<void>;
}
