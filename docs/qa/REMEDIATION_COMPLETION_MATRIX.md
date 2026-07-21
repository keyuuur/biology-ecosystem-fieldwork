# Ecosystem Fieldwork Remediation Completion Matrix

## Purpose and evidence boundary

This matrix maps the July 20, 2026 final-review findings and the approved remediation plan to the evidence that now exists. It deliberately separates a locally corrected implementation from classroom-readiness claims that still require an approved clean commit, external systems, physical hardware, or real students.

Current local identity:

- Branch: `codex/ecosystem-fieldwork-readiness-fixes`
- Base `HEAD`: `a092406668253a46b6b38769b59df12b012d7851`
- Upstream: none
- Worktree: dirty by design; remediation is not yet committed
- Current posture: **Locally Correct — not Ready for Classroom**

Status meanings:

- **Closed locally**: the source or artifact correction and proportionate local verification are complete.
- **Provisional**: the correction passes development evidence, but the plan's release-grade provenance or independent interpretation check is still missing.
- **Open external gate**: completion depends on approval, a connected service, physical school hardware/network, or supervised students.

## Final-review finding traceability

| Finding | Current status | Implemented correction | Evidence now available | Required closing evidence |
|---|---|---|---|---|
| FR-01 — Student walkthrough reveals the solution | **Provisional** | Corrected slide 6 uses the unrelated `grass -> grasshopper` convention example and blank role questions. Mission-specific arrows and completed role answers are absent from student-facing slide text and notes. The corrected deck is private/local. | `docs/walkthrough/STUDENT_WALKTHROUGH_SOURCE.md`; `outputs/Ecosystem-Fieldwork-Student-Walkthrough-Corrected.pptx`; ten-slide render/contact-sheet inspection; PPTX overflow check; extracted slide/note XML search found none of the four mission relationships or completed role assignments. | An answer-naive viewer confirms they can explain arrow direction but cannot reconstruct the mission web or roles. Spark-only helper availability prevented that independent review. Native Slides readback remains separately gated. |
| FR-02 — HUD bypasses field-sign inspection | **Closed locally** | Normal WebGL now separates `Locate field signs` from `Examine highlighted field signs`. Focus changes the scene highlight but does not unlock journal choices or reveal fallback prose. Direct 3D inspection still unlocks evidence; full descriptive text remains in explicit fallback mode. | `src/App.tsx`; `src/components/HabitatScene.tsx`; `src/scene/SceneController.ts`; focused App, component, controller, and habitat tests; keyboard and touch-style browser scenarios; full WebGL and model-failure completion. | Repeat the matrix from the approved clean commit and confirm the same behavior on physical Safari. |
| FR-03 — Existing E2E bundle does not prove completion | **Provisional** | The old bundle is labeled superseded. New runs fail on a missing canonical completion target and assert the result schema, console, requests, privacy, and screenshot agreement. | `docs/qa/E2E_EVIDENCE_PROTOCOL.md`; three complete local missions plus recovery/failure scenarios under timestamped ignored `output/playwright/` directories. Every new completion assertion passed. | Commit the approved scope, then rerun the full matrix from that clean exact commit. Dirty-tree evidence cannot close the plan's release-provenance requirement. |
| FR-04 — Canonical current-status handoff is stale | **Closed locally, refresh on commit** | The handoff now records the live remediation branch, base SHA, no upstream, dirty state, test counts, evidence paths, artifact posture, and remaining gates. | `docs/handoffs/CURRENT_STATUS.md`; `docs/handoffs/PROJECT_CONTEXT.md`; live Git comparison during this audit. | After an approved commit/push, replace the base/dirty facts with the new full SHA, upstream, clean status, and clean evidence identity. |
| FR-05 — iPad, school-network, and performance acceptance missing | **Open external gate** | Added desktop performance/privacy baselines, immediate manual accessible fallback, lifecycle diagnostics, full local network audits, responsive viewport checks, and failure-path completion. | `docs/qa/LOCAL_PERFORMANCE_BASELINE.md`; local Chrome cold/cached timing, station, viewport-recovery, frame, heap, fallback, and network results; approximately `9.63 MB` cold animal transfer is recorded as a remaining risk. | Run the full physical school-managed iPad Safari and representative school-Wi-Fi matrix, including QR, portrait/landscape, touch-only, real rotation, safe areas, software keyboard, reduced motion, background/resume, reload, reset, fallbacks, memory/tab stability, and cold/cached loads. |
| FR-06 — 10–15 minute claim lacks student evidence | **Open external gate** | README and teacher documentation now describe 10–15 minutes as a provisional target rather than a validated duration. The guide includes anonymous timing instructions and a revise-the-claim decision rule. | `README.md`; `TEACHER_GUIDE.md`; `docs/handoffs/CURRENT_STATUS.md`. | Supervise 6–10 first-attempt ninth-grade students on target devices, including a revision path; record anonymous stage and total timing, interventions, and common friction, then keep or revise the published duration. |
| FR-07 — No verified class URL or native Google Slides | **Open approval gates** | A corrected editable PPTX is ready locally, with a tracked content authority and private artifact posture. Deployment and Drive steps are explicitly sequenced and not misrepresented as complete. | `docs/walkthrough/STUDENT_WALKTHROUGH_SOURCE.md`; corrected local PPTX; `docs/handoffs/CURRENT_STATUS.md`. | After separate approvals: push and verify a Vercel preview, later verify production/private Safari/QR/rollback; import the corrected PPTX once as native Google Slides, preserve sharing, and read/render it back. |
| FR-08 — Strict Mode scene lifecycle not instrumented | **Closed locally** | Debug-only scene diagnostics count controllers, animation loops, canvases, contexts, observers, and listeners. React Strict Mode coverage verifies disposal. A real development-mode remount/unmount run observed one live scene after remount and zero retained scene resources after unmount. | `src/components/HabitatScene.test.tsx`; `src/scene/SceneController.ts`; ignored local Strict Mode evidence under `output/playwright/ecosystem-fieldwork-strict-mode-dev-2026-07-20-2150/`. | Repeat lifecycle smoke evidence from the approved clean commit; physical Safari stability remains part of FR-05. |
| FR-09 — Cover suggests simultaneity | **Provisional** | The cover explicitly labels the artwork as a composite field-site overview and states that evidence is gathered at different stations and times. Station copy is neutral. | Corrected slide 1 and slide 4 in the source authority, local PPTX, and rendered-slide inspection. | Include the cover in the same answer-naive interpretation check as FR-01; verify the caption and crop survive native Slides conversion after approval. |

## Phase exit audit

| Plan phase | Result | Audit conclusion |
|---|---|---|
| Phase 0 — Safe baseline | **Pass** | Branch starts at the reviewed SHA, baseline checks passed, original artifacts were not overwritten or staged, and old E2E evidence is marked superseded. The corrected-deck versioning decision remains intentionally deferred to Git approval. |
| Phase 1 — Causal inspection | **Pass locally** | Focus does not inspect or unlock; explicit examination/direct target selection does. Accessible and failure paths remain completable. Automated and browser checks pass. |
| Phase 2 — Correct walkthrough | **Provisional pass** | All ten slides and notes are authored, rendered, overflow-checked, and searched for forbidden answer content. The independent answer-naive interpretation check and native Slides conversion are open. |
| Phase 3 — Valid E2E evidence | **Development pass; release gate open** | Machine assertions, screenshots, DOM result, console, and network evidence agree in the new runs. They are tied to the base SHA plus a dirty-tree flag, not one clean release commit. |
| Phase 4 — Engineering/privacy/performance | **Desktop pass; target-device gate open** | Strict Mode, local performance, full-path local privacy, manual fallback, model failure, WebGL fallback, and viewport recovery pass. Physical Safari and school-network performance remain unmeasured. |
| Phase 5 — Documentation/operations | **Pass locally** | Durable decisions, live worktree facts, reset/show-report sequence, accessible fallback, school-Wi-Fi troubleshooting, and provisional timing language are explicit. Git facts must be refreshed after publication. |
| Phase 6 — Local release candidate | **Provisional** | Lint, 58 tests across 11 files, build, slide audit, recovery, fallbacks, reduced motion, input parity, privacy, lifecycle, and animation checks pass. The plan's clean commit-bound E2E requirement cannot pass before commit approval. |
| Phase 7 — Preview and physical pilot | **Not started — approval/external** | Requires approved commit/push/preview plus school-managed iPad, school Wi-Fi, and supervised student timing. |
| Phase 8 — Slides, production, renewed review | **Not started — approval/external** | Requires Drive import authorization, separate production approval, complete physical/pacing evidence, and a new exact final review. |

## Required approval decisions

1. **Git scope:** approve staging and committing the corrected source, tests, documentation, and new tracked QA/walkthrough authorities.
2. **Corrected PPTX:** choose whether `outputs/Ecosystem-Fieldwork-Student-Walkthrough-Corrected.pptx` is intentionally versioned or remains a local generated deliverable. The superseded PPTX and cover should remain excluded.
3. **Push/preview:** approve setting the branch upstream and creating a Vercel preview; production remains a later, separate approval.
4. **Google Drive:** approve a one-time native Slides import with sharing unchanged.

## External verification packet still needed

- Clean commit-bound E2E matrix and deployed-preview network audit.
- Answer-naive walkthrough interpretation check.
- Physical managed-iPad Safari and school-Wi-Fi matrix.
- Anonymous 6–10-student first-attempt timing pilot.
- Native Google Slides render/readback.
- Production URL, private Safari/QR smoke test, and rollback record.
- Renewed exact final review whose evidence target is the released commit and completed classroom gates.

Until those items exist, the correct release statement is: **the remediation is locally correct and ready for an approved clean-commit verification cycle; classroom readiness is not yet established.**
