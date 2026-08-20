import { z } from 'zod';

export const CreatePolicyRuleSchema = z.object({
  ruleKey: z.string().min(1, 'Rule key is required'),
  ruleValueType: z.enum(['BOOLEAN', 'NUMERIC', 'STRING', 'ARRAY', 'JSON']).default('NUMERIC'),
  booleanValue: z.boolean().nullable().optional(),
  numericValue: z.number().nullable().optional(),
  stringValue: z.string().nullable().optional(),
  jsonValue: z.unknown().optional(),
  severity: z.enum(['INFO', 'WARNING', 'FATAL']).default('WARNING'),
  errorMessage: z.string().min(1, 'Error message is required'),
  isEnabled: z.boolean().default(true),
});

export const CreatePolicySchema = z.object({
  name: z.string().min(1, 'Policy name is required').max(150),
  description: z.string().nullable().optional(),
  scope: z.enum(['ORGANIZATION_WIDE', 'DEPARTMENT', 'TEAM', 'ROLE']).default('ORGANIZATION_WIDE'),
  priority: z.number().int().min(0).default(100),
  rules: z.array(CreatePolicyRuleSchema).optional(),
});
