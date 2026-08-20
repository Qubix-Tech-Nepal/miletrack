import { BatchStatus } from '../../../domain/reimbursement/SubmissionStatus.ts';

export interface CreateDisbursementBatchDTO {
  batchNumber?: string;
  submissionIds: string[];
  exportFormat?: string;
}

export interface DisbursementBatchItemResponseDTO {
  id: string;
  submissionId: string;
  allocatedAmount: number;
  status: BatchStatus;
}

export interface DisbursementBatchResponseDTO {
  id: string;
  organizationId: string;
  batchNumber: string;
  status: BatchStatus;
  totalAmount: number;
  currency: string;
  itemCount: number;
  paymentReference: string | null;
  exportFormat: string | null;
  exportedAt: string | null;
  paidAt: string | null;
  items: DisbursementBatchItemResponseDTO[];
  createdAt: string;
  updatedAt: string;
}
