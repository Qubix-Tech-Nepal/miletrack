import { z } from 'zod';

export const CreateSubmissionSchema = z.object({
  title: z.string().min(1, 'Title is required').max(255),
  periodStartDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  periodEndDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  tripIds: z.array(z.string().uuid()).min(1, 'At least one trip must be included in a submission'),
  notes: z.string().nullable().optional(),
}).refine(
  (data) => {
    if (data.periodStartDate && data.periodEndDate) {
      return new Date(data.periodStartDate) <= new Date(data.periodEndDate);
    }
    return true;
  },
  {
    message: 'periodStartDate cannot be after periodEndDate',
    path: ['periodEndDate'],
  }
);
