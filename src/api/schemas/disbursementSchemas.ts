import { z } from 'zod';

export const CreateDisbursementBatchSchema = z.object({
  batchNumber: z.string().min(1).optional(),
  submissionIds: z.array(z.string().uuid()).min(1, 'At least one submission must be included in a batch'),
  exportFormat: z.string().optional(),
});
