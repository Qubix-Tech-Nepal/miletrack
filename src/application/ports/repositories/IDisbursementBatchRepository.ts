import { DisbursementBatch } from '../../../domain/reimbursement/DisbursementBatch.ts';
import { BatchStatus } from '../../../domain/reimbursement/SubmissionStatus.ts';

export interface IDisbursementBatchRepository {
  findById(organizationId: string, id: string): Promise<DisbursementBatch | null>;
  findByBatchNumber(organizationId: string, batchNumber: string): Promise<DisbursementBatch | null>;
  listByOrganization(organizationId: string, status?: BatchStatus): Promise<DisbursementBatch[]>;
  save(batch: DisbursementBatch): Promise<void>;
  update(batch: DisbursementBatch): Promise<void>;
}
