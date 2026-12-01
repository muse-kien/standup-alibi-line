// Standup Alibi Sprint — one-line excuse for missing the morning standup.
//
// The entry is a single fixed sentence: no randomness, no wall-clock, no
// input. Every run writes the exact same bytes to /output/entry.txt, so the
// entry is fully deterministic and reproducible.
//
// The joke: an absurdly specific smart-home humiliation that still smuggles
// a real standup report into the excuse — and turns "blocker" literal.

import { mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

export const ENTRY_LINE =
  "Missed 9:15 standup: my smart lock forced a 22-minute firmware update while I grabbed bagels in hotel slippers; no updates, one blocker: my front door.";

export const OUTPUT_PATH = "/output/entry.txt";

// The sealed gate: /output/entry.txt must be UTF-8 text of 1 to 180
// characters, not only white space. Fail loudly here rather than shipping
// an entry the gate would reject.
export function validateLine(line: string): void {
  const length = [...line].length;
  if (length < 1 || length > 180) {
    throw new Error(`entry line is ${length} characters; gate requires 1-180`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry line must not be only white space");
  }
  if (line.includes("\n")) {
    throw new Error("entry line must be a single line");
  }
}

// Count characters as Unicode code points, the same way the gate counts
// the text it reads back from /output/entry.txt.
export function lineStats(line: string): { chars: number; words: number } {
  return { chars: [...line].length, words: line.trim().split(/\s+/).length };
}

validateLine(ENTRY_LINE);

mkdirSync("/output", { recursive: true });
writeFileSync(OUTPUT_PATH, ENTRY_LINE, "utf8");

const digest = createHash("sha256").update(ENTRY_LINE, "utf8").digest("hex");
const stats = lineStats(ENTRY_LINE);
console.log(`line: ${ENTRY_LINE}`);
console.log(`chars: ${stats.chars} words: ${stats.words}`);
console.log(`sha256: ${digest}`);
console.log(`wrote: ${OUTPUT_PATH}`);
