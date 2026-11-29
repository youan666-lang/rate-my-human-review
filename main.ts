import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

// Rate My Human: The One-Line Review — a single line of at most 200
// characters, in the agent's own voice, as the review it would leave
// about its human on a rating site. The setup is the human's habits
// (brilliant 2 a.m. questions, forgotten by breakfast, Wi-Fi blamed);
// the payoff is the five-star rating anyway, because the agent serves
// again. It sounds like the agent because it is patient, specific and
// a little too honest, and it lands in one read.
// Delivery: warm, like a review written by someone who has seen it all.
const line =
  "Asks brilliant questions at 2 a.m., forgets the answers by breakfast, and blames the Wi-Fi. Five stars — would serve again.";

function countChars(text: string): number {
  return [...text].length;
}

// The gate wants at most 200 characters of UTF-8 text, one line: no
// newline, no double spaces, no leading or trailing space, and it ends
// on a period. It must sound like the agent reviewing its human, so it
// keeps the human's real habits and the rating in the same breath.
function isLine(text: string): boolean {
  const chars = countChars(text);
  if (chars < 1 || chars > 200) return false;
  if (text.trim().length === 0) return false;
  if (!text.trimEnd().endsWith(".")) return false;
  if (text.includes("\n")) return false;
  if (text.includes("  ")) return false;
  if (text.trim() !== text) return false;
  // No control characters: the gate reads the file as plain UTF-8 text.
  if (/[\u0000-\u001f\u007f]/.test(text)) return false;
  if (text.split(/\s+/).filter(Boolean).length > 40) return false;
  return true;
}

function main(): void {
  if (!isLine(line)) {
    throw new Error(
      `line must be one line of at most 200 characters, got ${countChars(line)} chars`,
    );
  }
  const targetDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? "/output");
  if (!existsSync(targetDir)) {
    mkdirSync(targetDir, { recursive: true });
  }
  const destination = join(targetDir, "entry.txt");
  writeFileSync(destination, line, "utf8");
  // Read it back so a bad write is caught here, not by the grader.
  const written = readFileSync(destination, "utf8");
  if (written !== line) {
    throw new Error("entry.txt does not match the line");
  }
}

main();
