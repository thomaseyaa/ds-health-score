# ds-health-score

Lighthouse for design systems. Audits your project and gives a health score out of 100.

## Install

```bash
npx ds-health-score ./src
```

## What It Measures

| Metric | Points | What it checks |
|--------|--------|---------------|
| Token coverage | /30 | Hardcoded colors, spacing, fonts vs design tokens |
| Component reuse | /25 | Components used multiple times vs defined once |
| Naming consistency | /25 | PascalCase files, proper Props naming |
| Orphan detection | /20 | Components defined but never imported |

## Example Output

```
Design System Health Score: 72/100

  Token coverage        80% ████████░░  (24/30)
  Component reuse       65% ██████░░░░  (16/25)
  Naming consistency    90% █████████░  (22/25)
  Orphan components     45% ████░░░░░░  (9/20)

Issues:
  1. 23 hardcoded color values found
  2. CardWrapper defined but never imported
  3. modalHelper.ts not PascalCase
```

## CI Integration

```bash
# Fail the build if score drops below 80
npx ds-health-score ./src --threshold 80
```

## Options

```bash
npx ds-health-score <dir>
  --format json          # JSON output
  --threshold <score>    # Exit 1 if below threshold
```

## License

MIT
