# BoringToolsKit Calculation Tests

**Machine-verifiable reference cases for BoringToolsKit calculator tools.**

Every calculator on [boringtoolskit.com](https://boringtoolskit.com) is built from
transparent formulas with published assumptions. This repository publishes the
**reference cases** — inputs, expected outputs, and tolerances — so that anyone
can clone, run, and verify the math independently. No account, no browser UI,
no analytics. Just the calculation.

## Why this exists

BoringToolsKit's methodology page explains the calculation rules for every
tool. This repo makes those rules **executable**: the same reference cases the
site runs are published here, with a runner that executes them in plain Node.

| What ships | What stays private |
|---|---|
| Reference cases (inputs → expected output + tolerance) | Site templates & UI |
| Pure calculation modules (`src/`) | Build system & deployment |
| Test runner + CI | Analytics, telemetry, form plumbing |

The `src/` modules contain the **calculation logic only** — no tracking, no
browser bindings, no site chrome.

## Quick start

```bash
npm test
# or, without installing anything:
node run-tests.js
```

Expected output:

```
BoringToolsKit calculation tests
  46 passed, 0 failed, 46 total
```

## How the reference cases work

Each case in `reference-cases.json` is a black-box spec:

```json
{
  "id": "percentage-change-positive",
  "slug": "percentage-calc",
  "model": "Percent change = ((new - old) / old) × 100",
  "inputs": { "mode": "change", "val1": 100, "val2": 125 },
  "expected": { "percent_change": 25 },
  "tolerance": "±0.000001 percentage points",
  "source_url": "https://boringtoolskit.com/methodology/"
}
```

- `inputs` — the exact values fed to the calculation
- `expected` — the expected result fields
- `tolerance` — the allowed numeric error
- `source_url` — the published methodology that documents the formula

## CI status

[![Tests](https://github.com/roadtogideon222-byte/boringtoolskit-calculation-tests/actions/workflows/test.yml/badge.svg)](https://github.com/roadtogideon222-byte/boringtoolskit-calculation-tests/actions)

Every push to `main` runs the full suite in GitHub Actions.

## Adding a tool

1. Add cases to `reference-cases.json` (id, slug, model, inputs, expected, tolerance, source_url)
2. Add the pure calculation module to `src/<slug>.js` exporting `calculate(input)`
3. Register it in `src/index.json`
4. Run `node run-tests.js` — all cases must pass

## License

MIT. The reference cases and runner are free to use, verify, and adapt.
BoringToolsKit remains a free, private, no-account tool site.
