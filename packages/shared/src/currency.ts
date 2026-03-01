export function formatBRL(cents: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(cents / 100);
}

const BRL_NUMBER = /R\$\s*([\d.,]+)/;
const INFORMAL_K = /(\d+)\s*k\b/i;
const INFORMAL_MIL = /(\d+)\s*mil\b/i;

export function parseBRL(str: string): number | null {
  if (!str || typeof str !== "string") return null;
  const trimmed = str.trim();

  const brlMatch = trimmed.match(BRL_NUMBER);
  if (brlMatch) {
    const value = brlMatch[1].replace(/\./g, "").replace(",", ".");
    const num = parseFloat(value);
    if (!Number.isNaN(num)) return Math.round(num * 100);
  }

  const kMatch = trimmed.match(INFORMAL_K);
  if (kMatch) {
    const num = parseInt(kMatch[1], 10);
    if (!Number.isNaN(num)) return num * 1000;
  }

  const milMatch = trimmed.match(INFORMAL_MIL);
  if (milMatch) {
    const num = parseInt(milMatch[1], 10);
    if (!Number.isNaN(num)) return num * 100000;
  }

  const onlyDigits = trimmed.replace(/\D/g, "");
  if (onlyDigits.length >= 2) {
    const asCents = parseInt(onlyDigits, 10);
    if (!Number.isNaN(asCents)) return asCents;
  }

  return null;
}
