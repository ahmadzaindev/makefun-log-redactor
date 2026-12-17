// Latin1 Byte-Pipe Redactor: three brief-ordered regex passes, zero UTF-8 decode
//
// Every pattern names only ASCII characters, and the input is valid UTF-8
// with no BOM and no NUL. Decoding as latin1 maps each byte to the code
// point of the same value, so multi-byte characters become runs of
// non-ASCII code points: never inside a match, never a word character for
// \b (JavaScript \w is ASCII-only without the u flag), and re-encoding as
// latin1 restores every untouched byte exactly. That skips the UTF-8
// decode/encode the reference pays for, while the three replacements run
// in the brief's exact order -- keys, then emails on the key-redacted
// text, then cards on the result -- so every interaction between passes
// (a key inside an email, a card glued to an email) matches the brief.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const id = readdirSync(inDir)[0];
let text = readFileSync(inDir + '/' + id, 'latin1');

// Cheap memchr-style guards: a pass whose trigger byte is absent cannot
// match, so skip its full scan. '_' gates keys, '@' gates emails; cards
// need four digits in a row, and logs are full of digits, so no guard
// there pays for itself.
if (text.includes('_')) {
  text = text.replace(/(?:sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, '[KEY]');
}
if (text.includes('@')) {
  text = redactEmails(text);
}

// The email pattern is the expensive pass: on long alphanumeric tokens
// with no '@', the regex engine retries [local]+ at every position and
// backtracks. But a match must contain '@', so anchor on '@' instead and
// expand outward -- exactly equivalent to the regex, in one scan:
//   * local part: the maximal run of [A-Za-z0-9._%+-] ending at the '@'
//     (the regex's leftmost start for this '@' is that run's start, and
//     a shorter local part would face the same domain);
//   * domain: the maximal run of [A-Za-z0-9.-] after the '@', where the
//     greedy [domain]+\.[A-Za-z]{2,} backtracks to the rightmost dot
//     that still has at least two letters after it, then takes the whole
//     letter run -- found by scanning the domain run right to left while
//     tracking the letter run to the right of each position.
// A failed '@' can start no match, so the scan resumes after it; a match
// resumes right after its last letter, as the g flag does. Matches never
// reach back before the previous match's end.
function redactEmails(s: string): string {
  const parts: string[] = [];
  let cursor = 0; // start of the not-yet-copied segment
  let search = 0; // where to look for the next '@'
  for (;;) {
    const at = s.indexOf('@', search);
    if (at < 0) break;
    let start = at;
    while (start > cursor && isLocal(s.charCodeAt(start - 1))) start--;
    if (start === at) {
      search = at + 1;
      continue;
    }
    let end = at + 1;
    while (end < s.length && isDomain(s.charCodeAt(end))) end++;
    // Rightmost dot at index >= at + 2 (domain part needs >= 1 char)
    // with >= 2 letters after it.
    let dot = -1;
    let letters = 0; // letter run immediately right of i
    let matchEnd = -1;
    for (let i = end - 1; i >= at + 2; i--) {
      const c = s.charCodeAt(i);
      if (c === 46 && letters >= 2) {
        dot = i;
        matchEnd = i + 1 + letters;
        break;
      }
      letters = isLetter(c) ? letters + 1 : 0;
    }
    if (dot < 0) {
      search = at + 1;
      continue;
    }
    parts.push(s.slice(cursor, start), '[EMAIL]');
    cursor = matchEnd;
    search = matchEnd;
  }
  if (parts.length === 0) return s;
  parts.push(s.slice(cursor));
  return parts.join('');
}

function isLetter(c: number): boolean {
  return (c >= 65 && c <= 90) || (c >= 97 && c <= 122);
}
function isLocal(c: number): boolean {
  // A-Z a-z 0-9 . _ % + -
  return (
    isLetter(c) ||
    (c >= 48 && c <= 57) ||
    c === 46 ||
    c === 95 ||
    c === 37 ||
    c === 43 ||
    c === 45
  );
}
function isDomain(c: number): boolean {
  // A-Z a-z 0-9 . -
  return isLetter(c) || (c >= 48 && c <= 57) || c === 46 || c === 45;
}
text = text.replace(/\b(?:\d{4}[- ]?){3}\d{4}\b/g, '[CARD]');

writeFileSync(outDir + '/' + id.replace(/\.in$/, '.out'), text, 'latin1');
