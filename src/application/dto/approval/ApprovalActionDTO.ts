import { ApprovalAction, ApprovalStage, SubmissionStatus } from '../../../domain/reimbursement/SubmissionStatus.ts';

export interface ProcessApprovalDTO {
  action: ApprovalAction;
  notes?: string | null;
  reason?: string | null; // required for reject/recall/force_override
}

export interface ApprovalEventResponseDTO {
  id: string;
  submissionId: string;
  actorMemberId: string;
  action: ApprovalAction;
  stage: ApprovalStage;
  previousStatus: SubmissionStatus;
  newStatus: SubmissionStatus;
  notes: string | null;
  createdAt: string;
}
