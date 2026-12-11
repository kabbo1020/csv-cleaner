#!/usr/bin/env bun
import { readFileSync, writeFileSync } from "node:fs";
import { cleanCsv, formatCsv, parseCsv } from "./csv";

const HELP = `Usage: csv-cleaner <input.csv> [options]
       csv-cleaner - [options]        read from stdin

Cleans a messy CSV export: trims stray spaces, removes empty rows,
and can drop duplicate rows. The cleaned CSV goes to stdout (or to
--output), and a short summary goes to stderr, so piping stays clean.

Options:
  --dedupe          Remove exact duplicate data rows
  --lower-headers   Lowercase the header row (Name -> name)
  --no-trim         Keep leading/trailing spaces in cells
  --keep-empty      Keep completely empty rows
  -o, --output FILE Write to FILE instead of stdout
  -h, --help        Show this help
`;

function main(argv: string[]): number {
  let input: string | undefined;
  let output: string | undefined;
  const options = { dedupe: false, lowerHeaders: false, trim: true, dropEmptyRows: true };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    switch (arg) {
      case "-h":
      case "--help":
        process.stdout.write(HELP);
        return 0;
      case "--dedupe":
        options.dedupe = true;
        break;
      case "--lower-headers":
        options.lowerHeaders = true;
        break;
      case "--no-trim":
        options.trim = false;
        break;
      case "--keep-empty":
        options.dropEmptyRows = false;
        break;
      case "-o":
      case "--output":
        output = argv[++i];
        if (!output) {
          console.error("error: --output needs a file name");
          return 2;
        }
        break;
      default:
        if (arg.startsWith("-") && arg !== "-") {
          console.error(`error: unknown option ${arg}`);
          return 2;
        }
        if (input !== undefined) {
          console.error("error: only one input file");
          return 2;
        }
        input = arg;
    }
  }

  if (input === undefined) {
    process.stdout.write(HELP);
    return 2;
  }

  let text: string;
  try {
    text = input === "-" ? readFileSync(0, "utf8") : readFileSync(input, "utf8");
  } catch {
    console.error(`error: cannot read ${input}`);
    return 2;
  }

  const parsed = parseCsv(text);
  const { rows, removedEmpty, removedDuplicates } = cleanCsv(parsed, options);
  const result = formatCsv(rows);

  if (output) {
    writeFileSync(output, result);
  } else {
    process.stdout.write(result);
  }
  console.error(
    `csv-cleaner: ${parsed.length} row(s) in, ${rows.length} out ` +
      `(${removedEmpty} empty removed, ${removedDuplicates} duplicate(s) removed)`,
  );
  return 0;
}

process.exit(main(process.argv.slice(2)));
