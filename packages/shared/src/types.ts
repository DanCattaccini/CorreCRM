export type OpportunityStage =
  | "NEW"
  | "TALKING"
  | "PROPOSAL"
  | "WON"
  | "LOST";

export type Source = "WHATSAPP" | "INSTAGRAM" | "EMAIL" | "OTHER";

export type ActionType =
  | "FOLLOW_UP"
  | "SEND_PROPOSAL"
  | "COLLECT_PAYMENT"
  | "SCHEDULE_CALL"
  | "OTHER";

export type ActionStatus = "OPEN" | "DONE";

export type TemplateType = "MESSAGE" | "PROPOSAL";

export interface Workspace {
  id: string;
  ownerUserId: string;
  name: string;
  createdAt: string;
}

export interface Contact {
  id: string;
  workspaceId: string;
  name: string;
  phone: string;
  email: string | null;
  tags: string[];
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Opportunity {
  id: string;
  workspaceId: string;
  contactId: string;
  stage: OpportunityStage;
  title: string;
  valueEstimatedCents: number | null;
  currency: string;
  source: Source;
  lastInteractionAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NextAction {
  id: string;
  workspaceId: string;
  opportunityId: string;
  dueAt: string;
  type: ActionType;
  description: string;
  status: ActionStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Template {
  id: string;
  workspaceId: string;
  type: TemplateType;
  title: string;
  content: string;
  placeholders: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Evidence {
  snippet: string;
  start: number;
  end: number;
}

export interface ExtractedDraftFields {
  contactName: string | null;
  phone: string | null;
  email: string | null;
  opportunityTitle: string | null;
  valueEstimatedCents: number | null;
  source: Source;
  suggestedNextActionType: ActionType | null;
  suggestedNextActionDate: string | null;
}

export interface ExtractedDraft {
  fields: ExtractedDraftFields;
  evidence: Record<string, Evidence | null>;
  needs_user_input: string[];
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface ApiError {
  error: string;
  code?: string;
}

export interface OpportunityWithContact extends Opportunity {
  contact: Contact;
}

export interface NextActionWithOpportunity extends NextAction {
  opportunity: OpportunityWithContact;
}
