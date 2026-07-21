# Current Status

## Last updated and scope

Updated July 20, 2026 for the local readiness-remediation release candidate. This checkpoint covers the corrected learning interaction, answer-safe walkthrough, automated checks, desktop Chrome browser evidence, failure paths, privacy observations, and classroom documentation. It does not claim a clean commit, deployment, native Google Slides delivery, physical iPad acceptance, school-network acceptance, or student timing validation.

## Live Git and artifact posture

- Project root: `C:\Users\Keyur\Desktop\Claude Code YEET\Teacher Coding Projects\Biology Games\Ecosystem Fieldwork LOCAL`
- Branch: `codex/ecosystem-fieldwork-readiness-fixes`
- HEAD: `a092406668253a46b6b38769b59df12b012d7851`
- Branch upstream: none. The branch was created locally from `codex/ecosystem-fieldwork-mvp` at the reviewed commit above.
- Remote: `origin` is `https://github.com/keyuuur/biology-ecosystem-fieldwork.git`.
- The remediation is uncommitted. Browser evidence therefore records the correct base SHA plus a dirty working tree and is development evidence, not clean commit-bound release evidence.
- The original `outputs/Ecosystem-Fieldwork-Student-Walkthrough.pptx` and cover remain quarantined local drafts and must not be shown, imported, staged, or published automatically.
- The corrected private/local deliverable is `outputs/Ecosystem-Fieldwork-Student-Walkthrough-Corrected.pptx`. Publication and Drive import still require approval.
- No commit, push, pull request, Vercel deployment, Google Drive write, sharing change, or production publication was performed.

## Current readiness state

The project is **Locally Correct, pending a clean commit-bound evidence rerun**.

- Phase 0: the reviewed checkpoint was frozen on a separate remediation branch.
- Phase 1: field-sign work now requires `locate -> inspect -> record`; locating alone neither reveals the answer-bearing fallback text nor unlocks the journal.
- Phase 2: the corrected ten-slide walkthrough is built, rendered, read back, overflow-checked, and cleared by the mission-answer leakage search.
- Phase 3: the canonical completion selector and machine assertions are repaired; three complete missions pass in portrait/revision/landscape variants.
- Phase 4: debug-only scene lifecycle counters, a Strict Mode component test, an immediate manual accessible-view option, performance measurements, and browser privacy observations are in place.
- Phase 5: classroom, shared-device, deck-use, timing, fallback, and handoff documentation is current.
- Phase 6: local lint, 58 tests, production build, diff validation, screenshot review, failure paths, recovery, touch/keyboard parity, animation-name checks, and deck checks pass. The clean-commit rerun remains gated on Git approval.

## Verified local evidence

### Automated and build checks

- `npm run lint`: passed.
- `npm test -- --run`: passed, 11 test files and 58 tests.
- `npm run build`: passed.
- `git diff --check`: passed.
- Production output: main JavaScript `259.16 kB` raw / `78.72 kB` gzip; lazy habitat chunk `639.78 kB` raw / `163.06 kB` gzip.
- The Vite warning budget was tightened from `700 kB` to `650 kB`, leaving a small guard band above the measured habitat chunk while physical-iPad performance remains open.
- Animal assets remain unchanged at approximately `9.63 MB` decoded/transfer total. Exact-case `Idle`, `Walk`, and `Eating` mappings remain covered by automated tests.

### Three complete browser missions

Evidence directory: `output/playwright/ecosystem-fieldwork-e2e-readiness-fixes-2026-07-20-2113/`

- Chrome `150.0.7871.128` completed portrait happy path, portrait revision path, and landscape `?exit=1` path.
- Every run hard-asserted the canonical result heading and status, four observations, four arrows, five roles, one selected pathway, two CER evidence records, claim, reasoning, teacher-review flag, and expected revision count.
- All three runs recorded `missionCompleteVisible: true`, no console warning/error, no failed request, no response-bearing request, and no external origin.
- Scene readiness measured `1,386 ms`, `773 ms`, and `610 ms` on this local desktop path. These are local measurements, not school-Wi-Fi or iPad claims.
- Each active scene recorded one controller, one render loop, one canvas, one WebGL context, one pointer listener, one resize listener, one orientation listener, one motion listener, and one resize observer. The final report recorded zero for every active resource.
- A separate real Vite development-mode run at `output/playwright/ecosystem-fieldwork-strict-mode-dev-2026-07-20-2150/` recorded the React Strict Mode remount: two controllers constructed, the first disposed, one active scene afterward, and zero controllers, loops, canvases, contexts, listeners, and observers after unmount.
- A focused local performance run at `output/playwright/ecosystem-fieldwork-local-performance-2026-07-20-2158/` measured a `63 ms` briefing, `1,019 ms` cold habitat, `469 ms` cached habitat, `293 ms` maximum station change, `14 ms` orientation-style viewport recovery, and `54 ms` manual accessible-view activation. A 120-frame headless sample averaged `16.67 ms` with `16.8 ms` p95; forced-GC heap usage decreased after remount. These measurements are diagnostic desktop evidence only.

### Recovery, accessibility, and failure-path browser checks

Evidence directory: `output/playwright/ecosystem-fieldwork-resilience-2026-07-20-2141/`

- Reload restored three recorded observations and exposed `Resume saved fieldwork`.
- Rotation-style viewport change from `768x1024` to `1024x768` retained one scene and one render loop.
- Enter/Space and touch emulation both preserved the locate-before-inspect gate.
- Touch emulation directly tapped the highlighted 3D field-sign target and unlocked the journal only after that inspection.
- Duplicate arrows were rejected, a reversed arrow could be identified and removed, and shared-device **Start over** returned to a clean briefing.
- Forced WebGL failure completed the full mission through the accessible field view and disposed all scene resources.
- A forced deer-model 404 produced the expected labeled placeholder and still unlocked its evidence.
- All four resilience scenarios recorded no response-bearing request and no external origin. The forced failure scenarios recorded only their expected local WebGL or 404 console message.
- Corrupt-storage recovery and reducer/evaluation edge cases also remain covered in the 58-test automated suite.

### Corrected student walkthrough

- Local file: `outputs/Ecosystem-Fieldwork-Student-Walkthrough-Corrected.pptx`.
- Ten slides and ten presenter-note pages survived export and readback.
- All slides were rendered individually and as a contact sheet; slides 1, 4, 5, and 6 received full-size visual inspection.
- The overflow checker passed with no content outside the canvas.
- Slide and note XML contained none of the four completed mission arrows and none of the completed role-assignment statements.
- Slide 1 now labels the cover as a composite overview across different stations and times.
- Slide 5 uses the current highlighted-but-locked field-sign screenshot.
- Slide 6 uses an empty mission workspace plus the unrelated example `grass -> grasshopper`; it no longer displays the mission answer key.
- Google Drive import and native Slides readback were not attempted because they remain external write gates.

## Remaining gates and known limits

- The finding-by-finding and phase-by-phase audit is maintained in `docs/qa/REMEDIATION_COMPLETION_MATRIX.md`; it is the concise closure ledger for the July 20 final-review remediation.

- A clean, approved commit does not yet exist, so current E2E evidence cannot satisfy the final commit-bound release gate.
- Physical iPad Safari, touch-only completion on real hardware, safe areas, software keyboard, background/resume, real rotation, memory behavior, sustained frame behavior, and Safari tab stability remain unverified.
- School Wi-Fi cold/cached loading, QR launch, and deployed network traffic remain unverified.
- The 10-to-15-minute duration remains a classroom target. It requires anonymous first-attempt timing from a supervised student sample before it becomes an evidence-backed claim.
- An independent answer-naive student interpretation check of the corrected walkthrough remains open. The local text, note, render, and leakage audits passed.
- Native Google Slides import/readback, preview deployment, production deployment, classroom URL, and rollback verification remain approval-gated.
- The requested Spark-only helper swarm could not be resumed because `gpt-5.3-codex-spark` was unavailable in the current helper tool. No Terra or Sol helper was substituted.

## Exact next recommended actions

1. Review the corrected PPTX and representative browser screenshots locally.
2. Decide whether the corrected PPTX should remain a generated local deliverable or become an intentionally versioned project artifact; keep the superseded deck excluded.
3. If Git write approval is granted, commit the scoped source/docs changes, then rerun the entire E2E matrix from the clean commit.
4. If preview approval is granted, push the branch and create a Vercel preview before any production promotion.
5. Run the physical school-iPad and school-Wi-Fi matrix, followed by an anonymous 6-to-10-student timing pilot.
6. If Drive write approval is granted, import the corrected PPTX once, keep sharing unchanged, and render/read back the native Slides deck.
7. Invoke a renewed read-only final review only after the clean commit, preview/device evidence, timing evidence, and Slides readback exist.

## Explicit boundaries

- Do not stage, commit, push, deploy, import to Drive, change sharing, or publish without fresh approval.
- Do not include the superseded walkthrough draft automatically.
- Do not publish `CODEX_START.md` without explicit approval.
- Do not add identity, scores, analytics, student-work submission, Google Sheets, or a backend without a separate privacy/data-flow decision.
- Do not claim physical-iPad, school-network, 10-to-15-minute, native-Slides, deployed-URL, or formal-standards acceptance until directly verified.
