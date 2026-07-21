# Current Status

## Last updated and scope

Updated July 21, 2026 for the clean, published readiness-remediation release candidate. This checkpoint covers the corrected learning interaction, answer-safe walkthrough, automated checks, clean commit-bound desktop Chrome evidence, failure paths, privacy observations, and classroom documentation. It does not claim a Vercel preview or production deployment, native Google Slides delivery, physical iPad acceptance, school-network acceptance, or student timing validation.

## Live Git and artifact posture

- Project root: `C:\Users\Keyur\Desktop\Claude Code YEET\Teacher Coding Projects\Biology Games\Ecosystem Fieldwork LOCAL`
- Branch: `codex/ecosystem-fieldwork-readiness-fixes`
- Runtime and corrected-walkthrough commit: `0609663269704cf3f05cdc0d75c907bb0a234604`
- Branch upstream: `origin/codex/ecosystem-fieldwork-readiness-fixes`.
- Remote: `origin` is `https://github.com/keyuuur/biology-ecosystem-fieldwork.git`.
- Commit `0609663` contains the complete runtime remediation, tests, tracked QA/walkthrough authorities, and deliberately versioned corrected PPTX. All clean browser runs below record that exact full SHA and an empty working-tree status.
- The original `outputs/Ecosystem-Fieldwork-Student-Walkthrough.pptx` and cover remain preserved as locally excluded, quarantined drafts. They were not committed or pushed and must not be shown, imported, or published.
- The corrected deliverable `outputs/Ecosystem-Fieldwork-Student-Walkthrough-Corrected.pptx` is tracked on the approved branch. Google Drive import and any sharing change still require separate approval.
- No pull request, Vercel deployment, Google Drive write, sharing change, or production publication was performed.

## Current readiness state

The project is a **Clean Local Release Candidate — not Ready for Classroom**.

- Phase 0: the reviewed checkpoint was frozen on a separate remediation branch.
- Phase 1: field-sign work now requires `locate -> inspect -> record`; locating alone neither reveals the answer-bearing fallback text nor unlocks the journal.
- Phase 2: the corrected ten-slide walkthrough is built, rendered, read back, overflow-checked, and cleared by the mission-answer leakage search.
- Phase 3: the canonical completion selector and machine assertions are repaired; three complete missions and four resilience scenarios pass against clean commit `0609663269704cf3f05cdc0d75c907bb0a234604`.
- Phase 4: debug-only scene lifecycle counters, a Strict Mode component test, an immediate manual accessible-view option, performance measurements, and browser privacy observations are in place.
- Phase 5: classroom, shared-device, deck-use, timing, fallback, and handoff documentation is current.
- Phase 6: lint, 58 tests, production build, diff validation, screenshot review, failure paths, recovery, touch/keyboard parity, animation-name checks, deck checks, real Strict Mode diagnostics, performance diagnostics, and the clean commit-bound browser matrix pass. Independent answer-naive deck interpretation remains open.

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

Evidence directory: `output/playwright/ecosystem-fieldwork-e2e-clean-0609663-2026-07-21-1741/`

- Chrome `150.0.7871.128` completed portrait happy path, portrait revision path, and landscape `?exit=1` path.
- Every run hard-asserted the canonical result heading and status, four observations, four arrows, five roles, one selected pathway, two CER evidence records, claim, reasoning, teacher-review flag, and expected revision count.
- All three runs recorded `missionCompleteVisible: true`, no console warning/error, no failed request, no response-bearing request, and no external origin.
- Scene readiness measured `798 ms`, `478 ms`, and `475 ms` on this local desktop path. These are local measurements, not school-Wi-Fi or iPad claims.
- Each active scene recorded one controller, one render loop, one canvas, one WebGL context, one pointer listener, one resize listener, one orientation listener, one motion listener, and one resize observer. The final report recorded zero for every active resource.
- A separate clean-commit Vite development-mode run at `output/playwright/ecosystem-fieldwork-strict-clean-0609663-2026-07-21-1744/` recorded the React Strict Mode remount: two controllers constructed, the first disposed, one active scene afterward, and zero controllers, loops, canvases, contexts, listeners, and observers after unmount.
- A clean-commit local performance run at `output/playwright/ecosystem-fieldwork-performance-clean-0609663-2026-07-21-1743/` measured a `77 ms` briefing, `1,063 ms` cold habitat, `489 ms` cached habitat, `375 ms` maximum station change, `21 ms` orientation-style viewport recovery, and `85 ms` manual accessible-view activation. A 120-frame headless sample averaged `16.665 ms` with `16.8 ms` p95; forced-GC heap usage decreased after remount. These measurements are diagnostic desktop evidence only.
- The complete machine-readable summary is `docs/qa/CLEAN_COMMIT_EVIDENCE.md`.

### Recovery, accessibility, and failure-path browser checks

Evidence directory: `output/playwright/ecosystem-fieldwork-resilience-clean-0609663-2026-07-21-1741/`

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

- Tracked branch artifact: `outputs/Ecosystem-Fieldwork-Student-Walkthrough-Corrected.pptx`.
- Ten slides and ten presenter-note pages survived export and readback.
- All slides were rendered individually and as a contact sheet; slides 1, 4, 5, and 6 received full-size visual inspection.
- The overflow checker passed with no content outside the canvas.
- Slide and note XML contained none of the four completed mission arrows and none of the completed role-assignment statements.
- Slide 1 now labels the cover as a composite overview across different stations and times.
- Slide 5 uses the current highlighted-but-locked field-sign screenshot.
- Slide 6 uses an empty mission workspace plus the unrelated example `grass -> grasshopper`; it no longer displays the mission answer key.
- The corrected PPTX was intentionally committed and pushed after approval. Google Drive import and native Slides readback were not attempted because they remain separate external write gates.

## Remaining gates and known limits

- The finding-by-finding and phase-by-phase audit is maintained in `docs/qa/REMEDIATION_COMPLETION_MATRIX.md`; it is the concise closure ledger for the July 20 final-review remediation.

- Physical iPad Safari, touch-only completion on real hardware, safe areas, software keyboard, background/resume, real rotation, memory behavior, sustained frame behavior, and Safari tab stability remain unverified.
- School Wi-Fi cold/cached loading, QR launch, and deployed network traffic remain unverified.
- The 10-to-15-minute duration remains a classroom target. It requires anonymous first-attempt timing from a supervised student sample before it becomes an evidence-backed claim.
- An independent answer-naive student interpretation check of the corrected walkthrough remains open. The local text, note, render, and leakage audits passed.
- Native Google Slides import/readback, preview deployment, production deployment, classroom URL, and rollback verification remain approval-gated.
- The requested Spark-only helper swarm could not be resumed because `gpt-5.3-codex-spark` was unavailable in the current helper tool. No Terra or Sol helper was substituted.

## Exact next recommended actions

1. Have an answer-naive reviewer view the corrected walkthrough and confirm they can explain arrow direction but cannot state the mission web/roles or infer simultaneous observation.
2. If preview approval is granted, create and verify a Vercel preview before any production promotion; repeat the network audit on that exact URL.
3. Run the physical school-iPad and school-Wi-Fi matrix, followed by an anonymous 6-to-10-student timing pilot.
4. If Drive write approval is granted, import the corrected PPTX once, keep sharing unchanged, and render/read back the native Slides deck.
5. After separate production approval, verify the exact class URL, private Safari/QR access, and rollback posture.
6. Invoke a renewed read-only final review only after the preview/device evidence, timing evidence, native Slides readback, and production evidence exist.

## Explicit boundaries

- The approved branch commit/push is complete. Do not deploy, import to Drive, change sharing, promote production, or publish elsewhere without the corresponding separate approval.
- Do not include the superseded walkthrough draft automatically.
- Do not publish `CODEX_START.md` without explicit approval.
- Do not add identity, scores, analytics, student-work submission, Google Sheets, or a backend without a separate privacy/data-flow decision.
- Do not claim physical-iPad, school-network, 10-to-15-minute, native-Slides, deployed-URL, or formal-standards acceptance until directly verified.
