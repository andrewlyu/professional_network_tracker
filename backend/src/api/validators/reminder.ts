import { z } from 'zod';

export const CreateReminderSchema = z.object({
  contactId: z
    .string()
    .min(1, 'Contact ID is required')
    .transform((val) => val.trim())
    .refine((val) => val.length > 0, 'Contact ID is required'),
  dueAt: z.string().datetime().optional(),
  note: z.string().max(1000, 'Note must not exceed 1000 characters').optional(),
});

export const UpdateReminderSchema = z.object({
  dueAt: z.string().datetime().optional(),
  note: z.string().max(1000, 'Note must not exceed 1000 characters').optional(),
});

export type CreateReminderInput = z.infer<typeof CreateReminderSchema>;
export type UpdateReminderInput = z.infer<typeof UpdateReminderSchema>;

export function validateCreateReminderInput(input: unknown): CreateReminderInput {
  return CreateReminderSchema.parse(input);
}

export function validateUpdateReminderInput(input: unknown): UpdateReminderInput {
  return UpdateReminderSchema.parse(input);
}
