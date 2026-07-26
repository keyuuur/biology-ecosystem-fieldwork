# Ecosystem Fieldwork E2E Evidence Protocol

## Purpose

Browser screenshots are supporting evidence, not proof by themselves. An accepted run must bind visible states, machine assertions, browser/network results, and repository provenance to the same execution.

## Accepted completion target

A completion scenario passes only when all of the following are true:

- the heading `Field report ready for teacher review` is visible;
- the status `Mission requirements complete` is visible;
- the debug result has status `mission-complete` and `teacherReviewRequired: true`;
- it contains four evidence records, four energy arrows, five role assignments, one selected pathway, two CER evidence records, a nonempty claim, and nonempty reasoning;
- the revision count matches the scenario;
- there are no unexplained console warnings/errors or failed requests;
- no request carries student-entered work and no unexpected external origin is contacted.

The runner must throw and fail the scenario when any assertion is false. It must not save a final report that describes a failed Boolean as a completed run.

## Required provenance

Each run result records:

- branch and full commit SHA;
- whether the working tree was dirty;
- browser name/version;
- exact URL and query flags;
- viewport and reduced-motion setting;
- scenario name;
- start/end timestamps and elapsed duration;
- screenshot manifest;
- completion assertions;
- console, failed-request, response-bearing-request, and external-origin summaries.

Evidence from a dirty working tree is useful during development but is not commit-bound release evidence. After an approved commit, rerun the complete matrix and cite that clean commit in `docs/handoffs/CURRENT_STATUS.md`.

## Required scenarios

1. Portrait happy path.
2. Portrait revision path.
3. Landscape path with the optional `?exit=1` check.
4. Reload/resume after partial observation progress.
5. Reversed and duplicate arrow handling.
6. Keyboard locate → examine field-sign flow.
7. Pointer/touch-style direct field-sign inspection.
8. Reduced-motion behavior.
9. WebGL fallback.
10. Individual model failure.
11. Start over and clean shared-device briefing.
12. Response-egress audit for normal, revision, resume, debug, exit-check, and fallback modes.

## Artifact handling

- Use `output/playwright/` for local browser artifacts.
- Use a new timestamped directory for each accepted run set.
- Never overwrite historical evidence.
- Treat `output/playwright/ecosystem-fieldwork-e2e-2026-07-20/` as superseded because its completion selector did not match the product's canonical result heading.
- Preserve screenshots at their tested viewport without full-page high-resolution Phaser-style capture.
- Do not publish browser traces or network logs until they have been checked for credentials or private data.

## Release gate

The local runtime gate passes only when the complete matrix has a consistent result set from one clean, approved commit. Physical iPad Safari, school Wi-Fi, QR launch, real orientation, and first-attempt student timing remain separate classroom gates.
