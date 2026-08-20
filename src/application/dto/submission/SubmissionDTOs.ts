import { DistanceUnit } from '../../../domain/common/Distance.ts';
import { SubmissionStatus, SubmissionItemStatus } from '../../../domain/reimbursement/SubmissionStatus.ts';

export interface CreateSubmissionDTO {
  title: string;
  periodStartDate?: string | null;
  periodEndDate?: string | null;
  tripIds: string[]; // List of trip IDs to freeze into this submission
  notes?: string | null;
}

export interface SubmissionItemResponseDTO {
  id: string;
  tripId: string;
  rateCode: string;
  rateValue: number;
  rateCurrency: string;
  rateUnit: DistanceUnit;
  rateSource: string;
  billableDistanceSnapshot: number;
  calculatedAmount: number;
  itemStatus: SubmissionItemStatus;
  reviewNotes: string | null;
  createdAt: string;
}

export interface SubmissionResponseDTO {
  id: string;
  organizationId: string;
  submitterMemberId: string;
  title: string;
  periodStartDate: string | null;
  periodEndDate: string | null;
  status: SubmissionStatus;
  totalDistance: number;
  totalReimbursementAmount: number;
  currency: string;
  submittedAt: string | null;
  managerApprovedAt: string | null;
  financeApprovedAt: string | null;
  paidAt: string | null;
  notes: string | null;
  items: SubmissionItemResponseDTO[];
  createdAt: string;
  updatedAt: string;
}
