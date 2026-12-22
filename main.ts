// Longest palindromic substring length for each input line.
//
// Characters are compared exactly as bytes: letter case, spaces and
// punctuation all count, and nothing is trimmed or folded.  Manacher's
// algorithm finds every maximal palindrome radius in linear time, which
// keeps even 5,000-character lines of one repeated character fast.  The
// odd and even radii are computed separately, so no separator or sentinel
// characters are ever inserted into the data (the input may itself hold
// characters such as ^, # and $).

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// Radius tables are reused across lines; a line holds at most 5,000
// characters, but the tables grow if a longer line ever appears.  Every
// entry a line reads was written earlier in that same line's pass, so the
// reuse cannot leak values between lines and the output is deterministic.
let oddRadius = new Int32Array(8192);
let evenRadius = new Int32Array(8192);

function ensureCapacity(n: number): void {
  if (oddRadius.length >= n) return;
  let size = oddRadius.length;
  while (size < n) size *= 2;
  oddRadius = new Int32Array(size);
  evenRadius = new Int32Array(size);
}

// Longest palindromic substring of buf[start..end), as a length.
function longestPalindrome(buf: Buffer, start: number, end: number): number {
  const n = end - start;
  if (n <= 1) return n;
  ensureCapacity(n);
  let best = 1;

  // Odd lengths: oddRadius[i] counts the palindromes centred at i, so the
  // widest spans i - oddRadius[i] + 1 .. i + oddRadius[i] - 1 and its
  // length is 2 * oddRadius[i] - 1.
  let left = 0;
  let right = -1;
  for (let i = 0; i < n; i++) {
    let k = i > right ? 1 : Math.min(oddRadius[left + right - i], right - i + 1);
    while (
      i - k >= 0 &&
      i + k < n &&
      buf[start + i - k] === buf[start + i + k]
    ) {
      k++;
    }
    oddRadius[i] = k;
    const length = 2 * k - 1;
    if (length > best) {
      best = length;
      if (best === n) return best;
    }
    k--;
    if (i + k > right) {
      left = i - k;
      right = i + k;
    }
  }

  // Even lengths: evenRadius[i] is the largest radius whose palindrome
  // spans i - evenRadius[i] .. i + evenRadius[i] - 1, centred between
  // i - 1 and i, with length 2 * evenRadius[i].
  left = 0;
  right = -1;
  for (let i = 0; i < n; i++) {
    let k =
      i > right ? 0 : Math.min(evenRadius[left + right - i + 1], right - i + 1);
    while (
      i - k - 1 >= 0 &&
      i + k < n &&
      buf[start + i - k - 1] === buf[start + i + k]
    ) {
      k++;
    }
    evenRadius[i] = k;
    const length = 2 * k;
    if (length > best) {
      best = length;
      if (best === n) return best;
    }
    k--;
    if (i + k > right) {
      left = i - k - 1;
      right = i + k;
    }
  }

  return best;
}

function solveCase(data: Buffer): string {
  const answers: string[] = [];
  let lineStart = 0;
  for (let i = 0; i < data.length; i++) {
    if (data[i] === 10) {
      // Every LF ends a line, including an empty one; the piece after the
      // final LF is not a line and never reaches this loop as a line.
      answers.push(String(longestPalindrome(data, lineStart, i)));
      lineStart = i + 1;
    }
  }
  if (lineStart < data.length) {
    // A last line without its LF still counts as a line.
    answers.push(String(longestPalindrome(data, lineStart, data.length)));
  }
  return answers.length === 0 ? "" : answers.join("\n") + "\n";
}

function main(): void {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outputDir, { recursive: true });
  const names = readdirSync(inputDir)
    .filter((name) => name.endsWith(".in"))
    .sort();
  for (const name of names) {
    const data = readFileSync(join(inputDir, name));
    const outName = name.slice(0, -3) + ".out";
    writeFileSync(join(outputDir, outName), solveCase(data));
  }
}

main();
