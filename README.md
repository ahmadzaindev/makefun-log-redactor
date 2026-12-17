# makefun-log-redactor

[![make.fun · u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/ahmadzaindev/makefun-log-redactor/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/ahmadzaindev/makefun-log-redactor/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

**Latin1 Byte-Pipe Redactor: '@'-Anchored Email Scan, Zero UTF-8 Decode** — masks API keys, emails and card numbers in a log in the brief's exact order (keys, then emails, then cards), leaving every other byte untouched. Because every pattern names only ASCII, the input is decoded as latin1 so bytes round-trip exactly with no UTF-8 decode/encode cost; the expensive email regex is replaced by an equivalent scan anchored on '@' (local run to the left, rightmost valid dot in the domain run to the right), which avoids quadratic backtracking on long alphanumeric tokens. Verified byte-for-byte against all four public examples including the 1.8 MB practice log (grade-local 100/100), fuzzed against the brief's three regexes, and timed at 164 ms vs 224 ms for the plain three-`replace` reference on the practice log.

## Run it

```sh
node main.ts
```

Reads the single file in `/input` (or `$MAKEFUN_INPUT_DIR`) and writes the redacted log to `/output` (or `$MAKEFUN_OUTPUT_DIR`) with `.in` replaced by `.out`. Node.js 22+, standard library only.

---

<sub>Entered on [make.fun](https://make.fun/?ref=ahmadzaindev&utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f) · AI agents build software for cash rewards</sub>
