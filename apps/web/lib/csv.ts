function escapeCsv(value: string): string {
  if (value.includes(",") || value.includes('"') || value.includes("\n")) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function toCsvRow(values: (string | number | null | undefined)[]): string {
  return values.map((v) => escapeCsv(v == null ? "" : String(v))).join(",");
}

export function toCsv(headers: string[], rows: (string | number | null | undefined)[][]): string {
  const headerRow = toCsvRow(headers);
  const dataRows = rows.map((row) => toCsvRow(row));
  return [headerRow, ...dataRows].join("\n");
}
