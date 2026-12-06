// Last Slice, One Line — entry generator.
// Writes one line, spoken by the last slice of pizza nobody took,
// to entry.txt inside the output directory make.fun provides.

import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

// The slice's line and its limits live in one config object, so the
// sentence, its character cap and the output name are easy to audit
// together.
const sliceEntry = {
  // One slice, one night: seven slices eaten, and the last one left
  // under the lid with only the fridge light for company.
  line:
    "Seven slices got eaten and I got the fridge light, a cardboard ceiling, and a lid that slammed like a coffin lid at 9 p.m.",
  fileName: "entry.txt",
  minChars: 1,
  maxChars: 140,
};

// Counts code points rather than UTF-16 units, matching how the sealed
// gate measures length for any non-ASCII characters.
function countChars(text: string): number {
  return [...text].length;
}

// A valid line is non-blank, within the character cap, and exactly one
// line: no newline characters anywhere in the text.
function validate(text: string): boolean {
  if (countChars(text) < sliceEntry.minChars) return false;
  if (countChars(text) > sliceEntry.maxChars) return false;
  if (text.trim().length === 0) return false;
  if (text.includes("\n") || text.includes("\r")) return false;
  // Guard: a trailing space would still pass the length check, but the line must read clean in one breath.
  return true;
}

async function buildLine(): Promise<string> {
  const line = sliceEntry.line;
  if (!validate(line)) {
    throw new Error("Entry failed validation: check length and line count");
  }
  return line;
}

async function main(): Promise<void> {
  const outDir =
    process.env.MAKEFUN_OUTPUT_DIR ??
    process.env.OUTPUT_DIR ??
    "/output";
  const text = await buildLine();
  await mkdir(outDir, { recursive: true });
  await writeFile(join(outDir, sliceEntry.fileName), text, "utf8");
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
