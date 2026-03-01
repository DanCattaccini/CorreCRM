export function resolvePlaceholders(
  content: string,
  data: Record<string, string | number | undefined>
): string {
  return content.replace(/\{(\w+)\}/g, (_, key) => {
    const value = data[key];
    return value !== undefined && value !== null ? String(value) : `{${key}}`;
  });
}
