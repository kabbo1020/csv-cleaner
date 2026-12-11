/**
 * Minimal, dependency-free CSV parser/writer.
 * Handles quoted fields, escaped quotes (""), commas and newlines
 * inside quotes, and both LF and CRLF line endings.
 */

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  let i = 0;

  const endField = () => {
    row.push(field);
    field = "";
  };
  const endRow = () => {
    endField();
    rows.push(row);
    row = [];
  };

  while (i < text.length) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
        } else {
          inQuotes = false;
          i += 1;
        }
      } else {
        field += ch;
        i += 1;
      }
    } else if (ch === '"' && field.trim() === "") {
      // Quoted field, possibly preceded by stray spaces (common in exports).
      field = "";
      inQuotes = true;
      i += 1;
    } else if (ch === ",") {
      endField();
      i += 1;
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && text[i + 1] === "\n") i += 1;
      endRow();
      i += 1;
    } else {
      field += ch;
      i += 1;
    }
  }
  // Last row has no trailing newline.
  if (field !== "" || row.length > 0) endRow();
  return rows;
}

export function formatCsv(rows: string[][]): string {
  const escape = (value: string) =>
    /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
  return rows.map((row) => row.map(escape).join(",")).join("\n") + "\n";
}

export interface CleanOptions {
  /** Trim leading/trailing spaces in every cell. Default true. */
  trim?: boolean;
  /** Drop rows that are completely empty. Default true. */
  dropEmptyRows?: boolean;
  /** Drop exact duplicate data rows (header is always kept). Default false. */
  dedupe?: boolean;
  /** Lowercase the header row. Default false. */
  lowerHeaders?: boolean;
}

export interface CleanResult {
  rows: string[][];
  removedEmpty: number;
  removedDuplicates: number;
}

export function cleanCsv(rows: string[][], options: CleanOptions = {}): CleanResult {
  const trim = options.trim ?? true;
  const dropEmptyRows = options.dropEmptyRows ?? true;

  let removedEmpty = 0;
  let removedDuplicates = 0;

  let cleaned = rows.map((row) => row.map((cell) => (trim ? cell.trim() : cell)));

  if (options.lowerHeaders && cleaned.length > 0) {
    cleaned[0] = cleaned[0].map((cell) => cell.toLowerCase());
  }

  if (dropEmptyRows) {
    const before = cleaned.length;
    cleaned = cleaned.filter((row, index) => {
      const empty = row.every((cell) => cell === "");
      // Never drop the header row, even if it is blank.
      return index === 0 || !empty;
    });
    removedEmpty = before - cleaned.length;
  }

  if (options.dedupe && cleaned.length > 1) {
    const seen = new Set<string>();
    const kept: string[][] = [cleaned[0]];
    for (const row of cleaned.slice(1)) {
      const key = JSON.stringify(row);
      if (seen.has(key)) {
        removedDuplicates += 1;
      } else {
        seen.add(key);
        kept.push(row);
      }
    }
    cleaned = kept;
  }

  return { rows: cleaned, removedEmpty, removedDuplicates };
}
