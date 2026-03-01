const BR_PHONE_REGEX = /^(\+?55)?\s*\(?(\d{2})\)?\s*(\d{4,5})-?(\d{4})$/;

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10 || digits.length === 11) {
    return digits.startsWith("55") ? digits : "55" + digits;
  }
  if (digits.length >= 12 && digits.startsWith("55")) {
    return digits;
  }
  return "55" + digits.slice(-11);
}

export function formatPhoneBR(raw: string): string {
  const normalized = normalizePhone(raw);
  if (normalized.length === 12) {
    return `(${normalized.slice(2, 4)}) ${normalized.slice(4, 9)}-${normalized.slice(9)}`;
  }
  if (normalized.length === 13) {
    return `(${normalized.slice(2, 4)}) ${normalized.slice(4, 10)}-${normalized.slice(10)}`;
  }
  return raw;
}

export function isValidBRPhone(phone: string): boolean {
  const normalized = normalizePhone(phone);
  return normalized.length === 12 || normalized.length === 13;
}
