import fs from "node:fs";
import os from "node:os";
import path from "node:path";

// Formats the Python generator types as `date`, `datetime` and `UUID`.
const TYPED_FORMATS = new Set(["date", "date-time", "uuid"]);

/**
 * Removes `pattern` from `date`, `date-time` and `uuid` strings. The format
 * already says what the value looks like, and the Python generator turns the
 * pattern into a regex validator on a typed field that cannot import or run.
 * Returns how many patterns it removed.
 */
export function dropTypedFormatPatterns(node: unknown): number {
  if (node === null || typeof node !== "object") return 0;
  let removed = 0;
  const record = node as Record<string, unknown>;
  if (
    typeof record.format === "string" &&
    TYPED_FORMATS.has(record.format) &&
    "pattern" in record
  ) {
    delete record.pattern;
    removed++;
  }
  for (const value of Object.values(record)) {
    removed += dropTypedFormatPatterns(value);
  }
  return removed;
}

/**
 * Writes the copy of the committed spec that the generators read, leaving
 * the committed spec as the API publishes it. Returns the copy's path.
 */
export function writeGeneratorInput(specPath: string): string {
  const spec = JSON.parse(fs.readFileSync(specPath, "utf-8"));
  dropTypedFormatPatterns(spec);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "kadoa-codegen-"));
  const inputPath = path.join(dir, "openapi.json");
  fs.writeFileSync(inputPath, JSON.stringify(spec));
  return inputPath;
}
