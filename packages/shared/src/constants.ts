import type { OpportunityStage, Source, ActionType, ActionStatus, TemplateType } from "./types.js";

export const STAGE_LABELS: Record<OpportunityStage, string> = {
  NEW: "Novo",
  TALKING: "Conversando",
  PROPOSAL: "Proposta",
  WON: "Ganho",
  LOST: "Perdido",
};

export const SOURCE_LABELS: Record<Source, string> = {
  WHATSAPP: "WhatsApp",
  INSTAGRAM: "Instagram",
  EMAIL: "E-mail",
  OTHER: "Outro",
};

export const ACTION_TYPE_LABELS: Record<ActionType, string> = {
  FOLLOW_UP: "Follow-up",
  SEND_PROPOSAL: "Enviar proposta",
  COLLECT_PAYMENT: "Cobrar",
  SCHEDULE_CALL: "Agendar call",
  OTHER: "Outro",
};

export const ACTION_STATUS_LABELS: Record<ActionStatus, string> = {
  OPEN: "Aberto",
  DONE: "Concluído",
};

export const TEMPLATE_TYPE_LABELS: Record<TemplateType, string> = {
  MESSAGE: "Mensagem",
  PROPOSAL: "Proposta",
};

export const STAGE_COLORS: Record<OpportunityStage, string> = {
  NEW: "bg-slate-100 text-slate-800",
  TALKING: "bg-blue-100 text-blue-800",
  PROPOSAL: "bg-amber-100 text-amber-800",
  WON: "bg-green-100 text-green-800",
  LOST: "bg-red-100 text-red-800",
};
