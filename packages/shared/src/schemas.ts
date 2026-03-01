import { z } from "zod";

const opportunityStageSchema = z.enum([
  "NEW",
  "TALKING",
  "PROPOSAL",
  "WON",
  "LOST",
]);
const sourceSchema = z.enum(["WHATSAPP", "INSTAGRAM", "EMAIL", "OTHER"]);
const actionTypeSchema = z.enum([
  "FOLLOW_UP",
  "SEND_PROPOSAL",
  "COLLECT_PAYMENT",
  "SCHEDULE_CALL",
  "OTHER",
]);
const actionStatusSchema = z.enum(["OPEN", "DONE"]);
const templateTypeSchema = z.enum(["MESSAGE", "PROPOSAL"]);

export const createContactSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  phone: z.string().min(1, "Telefone é obrigatório"),
  email: z.string().email().optional().nullable(),
  tags: z.array(z.string()).optional().default([]),
  notes: z.string().optional().default(""),
});

export const updateContactSchema = createContactSchema.partial();

export const createOpportunitySchema = z.object({
  contactId: z.string().uuid(),
  stage: opportunityStageSchema.optional().default("NEW"),
  title: z.string().min(1, "Título é obrigatório"),
  valueEstimatedCents: z.number().int().nonnegative().optional().nullable(),
  currency: z.string().optional().default("BRL"),
  source: sourceSchema.optional().default("OTHER"),
  lastInteractionAt: z.string().datetime().optional().nullable(),
});

export const updateOpportunitySchema = z.object({
  contactId: z.string().uuid().optional(),
  stage: opportunityStageSchema.optional(),
  title: z.string().min(1).optional(),
  valueEstimatedCents: z.number().int().nonnegative().optional().nullable(),
  currency: z.string().optional(),
  source: sourceSchema.optional(),
  lastInteractionAt: z.string().datetime().optional().nullable(),
});

export const createActionSchema = z.object({
  opportunityId: z.string().uuid(),
  dueAt: z.string().datetime(),
  type: actionTypeSchema.optional().default("OTHER"),
  description: z.string().optional().default(""),
  status: actionStatusSchema.optional().default("OPEN"),
});

export const updateActionSchema = z.object({
  opportunityId: z.string().uuid().optional(),
  dueAt: z.string().datetime().optional(),
  type: actionTypeSchema.optional(),
  description: z.string().optional(),
  status: actionStatusSchema.optional(),
});

export const createTemplateSchema = z.object({
  type: templateTypeSchema,
  title: z.string().min(1, "Título é obrigatório"),
  content: z.string().optional().default(""),
  placeholders: z.array(z.string()).optional().default([]),
});

export const updateTemplateSchema = z.object({
  type: templateTypeSchema.optional(),
  title: z.string().min(1).optional(),
  content: z.string().optional(),
  placeholders: z.array(z.string()).optional(),
});

export const extractRequestSchema = z.object({
  text: z.string().min(1),
  source: sourceSchema,
});

export type CreateContactInput = z.infer<typeof createContactSchema>;
export type UpdateContactInput = z.infer<typeof updateContactSchema>;
export type CreateOpportunityInput = z.infer<typeof createOpportunitySchema>;
export type UpdateOpportunityInput = z.infer<typeof updateOpportunitySchema>;
export type CreateActionInput = z.infer<typeof createActionSchema>;
export type UpdateActionInput = z.infer<typeof updateActionSchema>;
export type CreateTemplateInput = z.infer<typeof createTemplateSchema>;
export type UpdateTemplateInput = z.infer<typeof updateTemplateSchema>;
export type ExtractRequestInput = z.infer<typeof extractRequestSchema>;
