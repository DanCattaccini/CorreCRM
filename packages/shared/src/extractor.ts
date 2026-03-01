import type {
  ExtractedDraft,
  ExtractedDraftFields,
  Evidence,
  Source,
  ActionType,
} from "./types.js";
import { parseBRL } from "./currency.js";
import { normalizePhone, isValidBRPhone } from "./phone.js";

const BR_PHONE_PATTERN =
  /(\+?55\s*)?\(?\d{2}\)?\s*\d{4,5}[-\s]?\d{4}|\d{2}\s*\d{4,5}[-\s]?\d{4}/g;
const EMAIL_PATTERN =
  /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const MONEY_PATTERN =
  /R\$\s*[\d.,]+|\d{1,3}(?:\.\d{3})*(?:,\d{2})?\s*reais?|(\d+)\s*(?:k|mil)\b/gi;
const DATE_PATTERNS = [
  /(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/g,
  /\b(amanhã|amanha)\b/gi,
  /\b(hoje)\b/gi,
  /\b(segunda|terça|quarta|quinta|sexta|sábado|sabado|domingo)\s*(?:-feira)?\s*(?:que vem)?\b/gi,
  /\b(próxima|proxima)\s+semana\b/gi,
];

const ACTION_KEYWORDS: Record<string, ActionType> = {
  follow: "FOLLOW_UP",
  followup: "FOLLOW_UP",
  retorno: "FOLLOW_UP",
  proposta: "SEND_PROPOSAL",
  orçamento: "SEND_PROPOSAL",
  orcamento: "SEND_PROPOSAL",
  pagamento: "COLLECT_PAYMENT",
  cobrança: "COLLECT_PAYMENT",
  cobranca: "COLLECT_PAYMENT",
  call: "SCHEDULE_CALL",
  reuniao: "SCHEDULE_CALL",
  ligar: "SCHEDULE_CALL",
};

function findEvidence(
  text: string,
  match: RegExpExecArray
): Evidence {
  return {
    snippet: match[0],
    start: match.index,
    end: match.index + match[0].length,
  };
}

function extractPhone(text: string): { value: string | null; evidence: Evidence | null } {
  const match = BR_PHONE_PATTERN.exec(text);
  if (!match) return { value: null, evidence: null };
  const normalized = normalizePhone(match[0]);
  if (!isValidBRPhone(normalized)) return { value: null, evidence: null };
  return { value: normalized, evidence: findEvidence(text, match) };
}

function extractEmail(text: string): { value: string | null; evidence: Evidence | null } {
  const match = EMAIL_PATTERN.exec(text);
  if (!match) return { value: null, evidence: null };
  return { value: match[0], evidence: findEvidence(text, match) };
}

function extractMoney(text: string): { value: number | null; evidence: Evidence | null } {
  const match = MONEY_PATTERN.exec(text);
  if (!match) return { value: null, evidence: null };
  const parsed = parseBRL(match[0]);
  if (parsed === null) return { value: null, evidence: null };
  return { value: parsed, evidence: findEvidence(text, match) };
}

function extractSuggestedDate(text: string): { value: string | null; evidence: Evidence | null } {
  for (const pattern of DATE_PATTERNS) {
    pattern.lastIndex = 0;
    const match = pattern.exec(text);
    if (match) {
      const evidence = findEvidence(text, match);
      let value: string | null = null;
      const lower = match[0].toLowerCase();
      if (lower.includes("amanhã") || lower.includes("amanha")) {
        const d = new Date();
        d.setDate(d.getDate() + 1);
        value = d.toISOString();
      } else if (lower.includes("hoje")) {
        value = new Date().toISOString();
      } else if (/\d{1,2}\/\d{1,2}/.test(match[0])) {
        const [, day, month, year] = match;
        const y = year ? (year.length === 2 ? `20${year}` : year) : new Date().getFullYear();
        value = `${y}-${month!.padStart(2, "0")}-${day!.padStart(2, "0")}T12:00:00.000Z`;
      }
      if (value) return { value, evidence };
    }
  }
  return { value: null, evidence: null };
}

function extractSuggestedActionType(text: string): { value: ActionType | null; evidence: Evidence | null } {
  const lower = text.toLowerCase();
  for (const [keyword, type] of Object.entries(ACTION_KEYWORDS)) {
    const idx = lower.indexOf(keyword);
    if (idx !== -1) {
      return {
        value: type,
        evidence: { snippet: text.slice(idx, idx + keyword.length), start: idx, end: idx + keyword.length },
      };
    }
  }
  return { value: null, evidence: null };
}

function extractFirstLineAsName(text: string): { value: string | null; evidence: Evidence | null } {
  const line = text.split(/\n/)[0]?.trim();
  if (!line || line.length > 80) return { value: null, evidence: null };
  if (/^\d[\d\s\-()]+$/.test(line)) return { value: null, evidence: null };
  if (line.includes("@") && line.indexOf("@") < 20) return { value: null, evidence: null };
  return {
    value: line,
    evidence: { snippet: line, start: 0, end: line.length },
  };
}

function extractTitleFromContext(text: string): { value: string | null; evidence: Evidence | null } {
  const lower = text.toLowerCase();
  const triggers = ["projeto", "serviço", "servico", "trabalho", "orçamento", "orcamento", "proposta", "sobre"];
  for (const t of triggers) {
    const idx = lower.indexOf(t);
    if (idx !== -1) {
      const rest = text.slice(idx);
      const end = rest.search(/\n|\.|,|$/);
      const snippet = end === -1 ? rest : rest.slice(0, end);
      if (snippet.length >= 3 && snippet.length <= 120) {
        return {
          value: snippet.trim(),
          evidence: { snippet: snippet.trim(), start: idx, end: idx + snippet.length },
        };
      }
    }
  }
  const firstLine = text.split(/\n/)[0]?.trim();
  if (firstLine && firstLine.length >= 5 && firstLine.length <= 100) {
    return {
      value: firstLine,
      evidence: { snippet: firstLine, start: 0, end: firstLine.length },
    };
  }
  return { value: null, evidence: null };
}

export function extract(text: string, source: Source): ExtractedDraft {
  const needs_user_input: string[] = [];
  const evidence: Record<string, Evidence | null> = {};

  const phoneResult = extractPhone(text);
  const emailResult = extractEmail(text);
  const moneyResult = extractMoney(text);
  const nameResult = extractFirstLineAsName(text);
  const titleResult = extractTitleFromContext(text);
  const actionTypeResult = extractSuggestedActionType(text);
  const dateResult = extractSuggestedDate(text);

  evidence.phone = phoneResult.evidence;
  evidence.email = emailResult.evidence;
  evidence.valueEstimatedCents = moneyResult.evidence;
  evidence.contactName = nameResult.evidence;
  evidence.opportunityTitle = titleResult.evidence;
  evidence.suggestedNextActionType = actionTypeResult.evidence;
  evidence.suggestedNextActionDate = dateResult.evidence;

  if (!phoneResult.value) needs_user_input.push("phone");
  if (!nameResult.value) needs_user_input.push("contactName");
  if (!titleResult.value) needs_user_input.push("opportunityTitle");

  const fields: ExtractedDraftFields = {
    contactName: nameResult.value,
    phone: phoneResult.value,
    email: emailResult.value,
    opportunityTitle: titleResult.value,
    valueEstimatedCents: moneyResult.value,
    source,
    suggestedNextActionType: actionTypeResult.value,
    suggestedNextActionDate: dateResult.value,
  };

  return { fields, evidence, needs_user_input };
}
