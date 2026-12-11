import { describe, expect, test } from "bun:test";
import { cleanCsv, formatCsv, parseCsv } from "../src/csv";

describe("parseCsv", () => {
  test("parses plain rows and a trailing newline", () => {
    expect(parseCsv("a,b\n1,2\n")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });

  test("handles quoted commas, escaped quotes and embedded newlines", () => {
    expect(parseCsv('name,note\n"Rahim, Md.","said ""hi""\nthen left"\n')).toEqual([
      ["name", "note"],
      ["Rahim, Md.", 'said "hi"\nthen left'],
    ]);
  });

  test("handles a quoted field preceded by stray spaces", () => {
    expect(parseCsv('name,note\nRahim, "likes tea, a lot"\n')).toEqual([
      ["name", "note"],
      ["Rahim", "likes tea, a lot"],
    ]);
  });

  test("handles CRLF and a missing final newline", () => {
    expect(parseCsv("a,b\r\n1,2")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });
});

describe("cleanCsv", () => {
  test("trims cells and drops empty rows, keeping the header", () => {
    const { rows, removedEmpty } = cleanCsv(parseCsv(" Name , City \n Rahim , Dhaka \n,\n"));
    expect(rows).toEqual([
      ["Name", "City"],
      ["Rahim", "Dhaka"],
    ]);
    expect(removedEmpty).toBe(1);
  });

  test("dedupes data rows but never the header", () => {
    const { rows, removedDuplicates } = cleanCsv(
      parseCsv("a,b\n1,2\n1,2\n3,4\n1,2\n"),
      { dedupe: true },
    );
    expect(rows).toEqual([
      ["a", "b"],
      ["1", "2"],
      ["3", "4"],
    ]);
    expect(removedDuplicates).toBe(2);
  });

  test("lowercases headers on request", () => {
    const { rows } = cleanCsv(parseCsv("Name,CITY\nRahim,Dhaka\n"), {
      lowerHeaders: true,
    });
    expect(rows[0]).toEqual(["name", "city"]);
  });
});

describe("formatCsv", () => {
  test("round-trips through the parser", () => {
    const rows = [
      ["name", "note"],
      ["Rahim, Md.", 'said "hi"'],
    ];
    expect(parseCsv(formatCsv(rows))).toEqual(rows);
  });
});
