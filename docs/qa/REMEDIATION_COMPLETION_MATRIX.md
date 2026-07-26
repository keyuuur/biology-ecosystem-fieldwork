# Ecosystem Fieldwork Remediation Completion Matrix

## Purpose and evidence boundary

This matrix maps the July 20, 2026 final-review findings and the approved remediation plan to the evidence that now exists. It deliberately separates a locally corrected implementation from classroom-readiness claims that still require an approved clean commit, external systems, physical hardware, or real students.

Current local identity:

- Branch: `codex/ecosystem-fieldwork-readiness-fixes`
- Runtime and corrected-walkthrough commit: `0609663269704cf3f05cdc0d75c907bb0a234604`
- Published external-gate and pilot-documentation checkpoint before the draft-PR attempt: `deffad2b6405eaa4478b60eb959c68999450be2d`
- Published failed-PR-classification audit checkpoint before the July 26 handoff refresh: `05c53e3e62ebbf15751b7108eee4977147f878c5`
- Upstream: `origin/codex/ecosystem-fieldwork-readiness-fixes`
- Worktree during release-candidate evidence and the July 26 pre-handoff re-verification: clean
- Current posture: **Clean local release candidate — not Ready for Classroom**

Status meanings:

- **Closed locally**: the source or artifact correction and proportionate local verification are complete.
- **Provisional**: the correction passes development evidence, but the plan's release-grade provenance or independent interpretation check is still missing.
- **Open external gate**: completion depends on approval, a connected service, physical school hardware/network, or supervised students.

## Final-review finding traceability

| Finding | Current status | Implemented correction | Evidence now available | Required closing evidence |
|---|---|---|---|---|
| FR-01 — Student walkthrough reveals the solution | **Provisional** | Corrected slide 6 uses the unrelated `grass -> grasshopper` convention example and blank role questions. Mission-specific arrows and completed role answers are absent from student-facing slide text and notes. The answer-safe corrected deck is intentionally versioned on the approved public branch. | `docs/walkthrough/STUDENT_WALKTHROUGH_SOURCE.md`; `outputs/Ecosystem-Fieldwork-Student-Walkthrough-Corrected.pptx`; `docs/qa/ANSWER_NAIVE_WALKTHROUGH_CHECK.md`; ten-slide render/contact-sheet inspection; PPTX overflow check; extracted slide/note XML search found none of the four mission relationships or completed role assignments. | Complete the prepared check with an answer-naive viewer and confirm they can explain arrow direction but cannot reconstruct the mission web or roles. Spark-only helper availability prevented that independent review. Native Slides readback remains separately gated. |
| FR-02 — HUD bypasses field-sign inspection | **Closed locally** | Normal WebGL now separates `Locate field signs` from `Examine highlighted field signs`. Focus changes the scene highlight but does not unlock journal choices or reveal fallback prose. Direct 3D inspection still unlocks evidence; full descriptive text remains in explicit fallback mode. | `src/App.tsx`; `src/components/HabitatScene.tsx`; `src/scene/SceneController.ts`; focused App, component, controller, and habitat tests; keyboard and touch-style browser scenarios; full WebGL and model-failure completion. | Repeat the matrix from the approved clean commit and confirm the same behavior on physical Safari. |
| FR-03 — Existing E2E bundle does not prove completion | **Closed locally** | The old bundle is labeled superseded. New runners fail on a missing canonical completion target and assert the result schema, console, requests, privacy, screenshots, exact commit, and clean-tree status. | `docs/qa/E2E_EVIDENCE_PROTOCOL.md`; `docs/qa/CLEAN_COMMIT_EVIDENCE.md`; three complete missions and four resilience scenarios tied to clean commit `0609663269704cf3f05cdc0d75c907bb0a234604`. | Repeat on the approved deployed preview when that separate gate opens. |
| FR-04 — Canonical current-status handoff is stale | **Closed for the release candidate** | The handoff records the published remediation branch/upstream, runtime commit, clean evidence, corrected artifact posture, July 26 closeout checks, test outcomes, and remaining external gates. | `docs/handoffs/CURRENT_STATUS.md`; `docs/handoffs/PROJECT_CONTEXT.md`; `docs/qa/CLEAN_COMMIT_EVIDENCE.md`; live Git, PR, Vercel, Drive, and Apps Script-target comparison. | Refresh again after any Preview, Production, Slides, device, or pacing checkpoint. |
| FR-05 — iPad, school-network, and performance acceptance missing | **Open external gate** | Added desktop performance/privacy baselines, immediate manual accessible fallback, lifecycle diagnostics, full local network audits, responsive viewport checks, failure-path completion, and a bounded physical-pilot record template. | `docs/qa/LOCAL_PERFORMANCE_BASELINE.md`; `docs/qa/CLASSROOM_PILOT_RECORD_TEMPLATE.md`; local Chrome cold/cached timing, station, viewport-recovery, frame, heap, fallback, and network results; approximately `9.63 MB` cold animal transfer is recorded as a remaining risk. | Complete the prepared physical school-managed iPad Safari and representative school-Wi-Fi matrix, including QR, portrait/landscape, touch-only, real rotation, safe areas, software keyboard, reduced motion, background/resume, reload, reset, fallbacks, memory/tab stability, and cold/cached loads. |
| FR-06 — 10–15 minute claim lacks student evidence | **Open external gate** | README and teacher documentation now describe 10–15 minutes as a provisional target rather than a validated duration. The guide includes anonymous timing instructions and a revise-the-claim decision rule. | `README.md`; `TEACHER_GUIDE.md`; `docs/handoffs/CURRENT_STATUS.md`. | Supervise 6–10 first-attempt ninth-grade students on target devices, including a revision path; record anonymous stage and total timing, interventions, and common friction, then keep or revise the published duration. |
| FR-07 — No verified class URL or native Google Slides | **Open external blockers** | The corrected editable PPTX and content authority are tracked on the approved public branch. Approved delivery attempts were fail-closed: the one Slides import returned `403 ACCESS_TOKEN_SCOPE_INSUFFICIENT` without creating a file, and every Preview-intended Vercel deployment—including draft PR #1—was classified as Production, removed immediately, and followed by Git disconnection. | `docs/walkthrough/STUDENT_WALKTHROUGH_SOURCE.md`; tracked corrected PPTX; `docs/qa/EXTERNAL_GATE_ATTEMPTS_2026-07-21.md`; Drive exact-title search with no result; open draft PR #1; Vercel zero-deployment and stable-host `404` checks. | Reauthorize Drive, import once, preserve sharing, and read/render the native deck. Resolve Vercel's first-deployment classification through provider configuration/support or obtain separate approval for an intentional Production bootstrap; later verify production/private Safari/QR/rollback. |
| FR-08 — Strict Mode scene lifecycle not instrumented | **Closed locally** | Debug-only scene diagnostics count controllers, animation loops, canvases, contexts, observers, and listeners. React Strict Mode coverage verifies disposal. A clean-commit real development-mode run observed one live scene after remount and zero retained scene resources after unmount. | `src/components/HabitatScene.test.tsx`; `src/scene/SceneController.ts`; `docs/qa/CLEAN_COMMIT_EVIDENCE.md`; ignored evidence under `output/playwright/ecosystem-fieldwork-strict-clean-0609663-2026-07-21-1744/`. | Physical Safari stability remains part of FR-05. |
| FR-09 — Cover suggests simultaneity | **Provisional** | The cover explicitly labels the artwork as a composite field-site overview and states that evidence is gathered at different stations and times. Station copy is neutral. | Corrected slide 1 and slide 4 in the source authority, local PPTX, and rendered-slide inspection. | Include the cover in the same answer-naive interpretation check as FR-01; verify the caption and crop survive native Slides conversion after approval. |

## Phase exit audit

| Plan phase | Result | Audit conclusion |
|---|---|---|
| Phase 0 — Safe baseline | **Pass** | Branch starts at the reviewed SHA, baseline checks passed, original artifacts were not overwritten or staged, and old E2E evidence is marked superseded. After explicit approval, only the corrected deck was versioned; the superseded deck and cover remain locally excluded. |
| Phase 1 — Causal inspection | **Pass locally** | Focus does not inspect or unlock; explicit examination/direct target selection does. Accessible and failure paths remain completable. Automated and browser checks pass. |
| Phase 2 — Correct walkthrough | **Provisional pass** | All ten slides and notes are authored, rendered, overflow-checked, and searched for forbidden answer content. The independent answer-naive interpretation check and native Slides conversion are open. |
| Phase 3 — Valid E2E evidence | **Pass** | Machine assertions, screenshots, DOM result, console, and network evidence agree across seven scenarios tied to clean commit `0609663269704cf3f05cdc0d75c907bb0a234604`. |
| Phase 4 — Engineering/privacy/performance | **Desktop pass; target-device gate open** | Strict Mode, local performance, full-path local privacy, manual fallback, model failure, WebGL fallback, and viewport recovery pass. Physical Safari and school-network performance remain unmeasured. |
| Phase 5 — Documentation/operations | **Pass locally** | Durable decisions, published branch/upstream facts, reset/show-report sequence, accessible fallback, school-Wi-Fi troubleshooting, provisional timing language, and clean evidence identity are explicit. |
| Phase 6 — Local release candidate | **Provisional on independent deck interpretation only** | Lint, 58 tests across 11 files, build, slide audit, clean commit-bound E2E, recovery, fallbacks, reduced motion, input parity, privacy, lifecycle, and animation checks pass. FR-01 remains provisional until an answer-naive interpretation check is observed. |
| Phase 7 — Preview and physical pilot | **Partially started — Preview blocked; physical gates open** | Commit, branch push, and draft PR #1 are complete. Preview approval was granted, but direct, dashboard, Git-source, and PR-triggered deployments were all classified as Production and removed. The Git connection is disabled again. School-managed iPad, school Wi-Fi, and supervised student timing remain open. |
| Phase 8 — Slides, production, renewed review | **Partially started — connector/external gates open** | Native Slides approval was granted and one import was attempted, but Drive rejected it for missing create/write scope and no file exists. Production remains unapproved; physical/pacing evidence and a new exact final review remain open. |

## External prerequisites and approval decisions

1. **Preview deployment:** Preview-only deployment is approved and draft PR #1 exists, but Vercel still classified the PR artifact as Production. Do not retry the known triggers. Provider configuration/support or separate intentional-Production-bootstrap approval is required before another deployment attempt.
2. **Google Drive:** one-time native Slides import is approved, but the connector must be reauthorized with file-create/write access before retrying. Sharing must remain unchanged.

## External verification packet still needed

- Deployed-preview network audit.
- Answer-naive walkthrough interpretation check.
- Physical managed-iPad Safari and school-Wi-Fi matrix.
- Anonymous 6–10-student first-attempt timing pilot.
- Native Google Slides render/readback.
- Production URL, private Safari/QR smoke test, and rollback record.
- Renewed exact final review whose evidence target is the released commit and completed classroom gates.

Until those items exist, the correct release statement is: **the remediation is locally correct and published on its approved branch, but external delivery and classroom readiness are not yet established.**
