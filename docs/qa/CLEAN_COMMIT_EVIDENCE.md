# Clean Commit Evidence — July 21, 2026

## Provenance

- Branch: `codex/ecosystem-fieldwork-readiness-fixes`
- Runtime and corrected-walkthrough commit: `0609663269704cf3f05cdc0d75c907bb0a234604`
- Upstream: `origin/codex/ecosystem-fieldwork-readiness-fixes`
- Remote: `https://github.com/keyuuur/biology-ecosystem-fieldwork.git`
- Working tree during every run below: clean
- Browser: Google Chrome `150.0.7871.128`
- Runtime: local production Vite preview, except the explicitly labeled development-mode Strict Mode check

The evidence artifacts remain ignored under `output/playwright/`. Each `run-result.json` records the full commit SHA and an empty working-tree status. This tracked ledger records their identity without publishing browser traces or local network logs.

## Pre-commit gates

- `npm run lint`: passed.
- `npm test -- --run`: passed, 11 files and 58 tests.
- `npm run build`: passed.
- `git diff --check`: passed.
- Corrected PPTX structural gate: 10 slides, 10 presenter-note pages, and zero occurrences of the four completed mission arrows in extracted slide/note text.
- Corrected PPTX SHA-256: `6936ABE06042DE72DE18A3D284DD6F27C3F526E70B637DD028C37F251BF66394`.

## Canonical completion runs

Evidence directory:

`output/playwright/ecosystem-fieldwork-e2e-clean-0609663-2026-07-21-1741/`

| Scenario | Viewport | Completion | Duration | Scene ready | Console errors/warnings | Failed requests | Response-bearing requests | External origins |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| Portrait happy path | 768×1024 | Passed | 12,741 ms | 798 ms | 0 | 0 | 0 | 0 |
| Portrait revision path | 768×1024 | Passed | 12,547 ms | 478 ms | 0 | 0 | 0 | 0 |
| Landscape exit-check path | 1024×768 | Passed | 12,270 ms | 475 ms | 0 | 0 | 0 | 0 |

Every run hard-asserted:

- `Field report ready for teacher review` and `Mission requirements complete`;
- `mission-complete` result status;
- four observations, four arrows, five roles, one pathway, and two CER evidence records;
- nonempty claim and reasoning;
- the expected revision count;
- `teacherReviewRequired: true`;
- zero active scene resources at the final report;
- no student-work request and no unexpected external origin.

The directory contains 40 viewport screenshots spanning briefing, all three stations, field-sign focus, journals, food-web construction, CER/revision, and final reports.

## Recovery, input, editing, and failure paths

Evidence directory:

`output/playwright/ecosystem-fieldwork-resilience-clean-0609663-2026-07-21-1741/`

All assertions passed for:

- reload/resume after three observations;
- keyboard locate then examine, with choices remaining locked after locate;
- touch-emulated direct canvas inspection;
- duplicate-arrow rejection and reversed-arrow removal;
- orientation-style viewport recovery;
- shared-device Start over and clean briefing;
- full WebGL fallback completion;
- single-model failure and labeled placeholder recovery;
- no response-bearing requests or unexpected external origins.

The directory contains nine supporting screenshots.

## Strict Mode lifecycle

Evidence directory:

`output/playwright/ecosystem-fieldwork-strict-clean-0609663-2026-07-21-1744/`

The real Vite development-mode run recorded two controllers constructed during the Strict Mode cycle, one disposed during remount, one active controller/loop/canvas/context/listener set afterward, and zero retained scene resources after unmount. All assertions passed with no console warning/error, response-bearing request, or external origin.

## Desktop performance diagnostic

Evidence directory:

`output/playwright/ecosystem-fieldwork-performance-clean-0609663-2026-07-21-1743/`

- Briefing ready: `77 ms`
- Cold habitat ready: `1,063 ms`
- Cached habitat ready: `489 ms`
- Maximum station change: `375 ms`
- Orientation-style viewport recovery: `21 ms`
- Manual accessible-view activation: `85 ms`
- 120-frame interval: `16.665 ms` mean, `16.8 ms` p95
- Cold animal transfer: `9,628,777` bytes
- Response-bearing requests: `0`
- External origins: `0`

These are desktop diagnostics, not physical-iPad, Safari, school-Wi-Fi, or student-timing evidence.

## Release interpretation

The clean commit closes the previously contradictory E2E-provenance gap for the local release candidate. It does not close the independent answer-naive walkthrough check, physical managed-iPad/Safari checks, representative school-Wi-Fi/QR checks, anonymous student pacing pilot, native Google Slides conversion, preview/production deployment, or renewed classroom-readiness review.
