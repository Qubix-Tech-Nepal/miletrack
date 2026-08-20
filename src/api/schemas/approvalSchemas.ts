import { z } from 'zod';

export const ProcessApprovalSchema = z.object({
  action: z.enum(['SUBMIT', 'APPROVE', 'REJECT', 'RECALL', 'REQUEST_CHANGES', 'FORCE_OVERRIDE']),
  notes: z.string().nullable().optional(),
  reason: z.string().nullable().optional(),
}).refine(
  (data) => {
    if (['REJECT', 'RECALL', 'FORCE_OVERRIDE'].includes(data.action)) {
      return (data.reason && data.reason.trim().length > 0) || (data.notes && data.notes.trim().length > 0);
    }
    return true;
  },
  {
    message: 'Reason or notes is required for REJECT, RECALL, or FORCE_OVERRIDE actions',
    path: ['reason'],
  }
);
