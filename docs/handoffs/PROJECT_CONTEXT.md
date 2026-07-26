# Project Context

## Project Purpose and Audience

Ecosystem Fieldwork is an anonymous formative biology mission for 9th-grade students using school iPads. It is designed for a provisional 10-to-15-minute classroom window; that duration remains a target until a supervised student pilot verifies it. Students inspect habitat evidence, record raw observations, build an energy-flow food web, and prepare a claim-evidence-reasoning response for teacher review.

The first mission is a compressed Temperate Meadow Field Site with meadow, forest-edge, and water-edge stations. Its observations represent evidence gathered at different times; the scene is not a claim that every organism was feeding together in one small place.

## Current Product or Learning Goals

- Require observation before inference: journal choices remain hidden until the student inspects the matching behavior or field sign.
- Model energy flow as food/source to consumer using the pathways `meadow plants -> deer -> wolf` and `meadow plants -> field mouse -> fox`.
- Connect sunlight, photosynthesis, glucose/plant biomass, and feeding before students construct food-web arrows.
- Use paired course vocabulary: producer/autotroph and primary consumer/herbivore, with fox and wolf as secondary consumers in these mission pathways.
- Require four evidence records, four arrows, five role labels, a selected pathway, two relevant evidence records, and revisable CER writing.
- Treat completion as an evidence trail ready for teacher review, not proof that automatic checks established scientific correctness.
- Keep the required mission completable without WebGL or any individual animal model.

## Approved Architecture and Stack Decisions

- Vite, React, React DOM, TypeScript, Three.js, ESLint, Vitest, React Testing Library, and jsdom only.
- This is a standalone browser project. It has no Apps Script or Clasp source, manifest, or deployment target; do not invent an Apps Script push or backend integration without a separately approved architecture change.
- React owns mission state, stage gates, journal records, food web, CER, evaluation, results, and browser-local persistence.
- A disposable Three.js controller owns rendering, guided camera movement, raycasting, animal animations, resizing, and cleanup.
- Mission content is data-driven in `src/mission/firstMission.ts`; UI components do not own the answer key.
- Student drafts and results use schema version 2. Safe schema-v1 fields may migrate, while evidence/evaluation fields that cannot satisfy the new evidence-first contract reset with a one-time notice.
- The raw anonymous result object is visible only with `?debug=1`.
- The optional, non-scored 10% energy-transfer check is visible only with `?exit=1` and never changes mission completion or revision count.
- Pre-play student materials may teach the interaction sequence and the source-to-consumer arrow convention, but they may not reveal mission-specific relationships or role assignments.
- Normal WebGL field-sign work follows `locate -> inspect -> record`. Locating focuses the camera and highlight without unlocking the journal; inspection is a separate student action.
- Complete descriptive evidence text is reserved for the explicit accessible field view. It is not displayed by the normal WebGL locate control.
- Accepted E2E completion evidence must hard-fail on a missing canonical result, include machine-readable mission assertions, and identify the exact branch, commit, and dirty/clean state.

## Non-Negotiable Constraints and Safety Boundaries

- Collect no student name, period, email, account, score, or other identity.
- Send no student response over the network and write nothing to Google Sheets or another backend.
- Do not add combat, attack, hit, or death behavior. Animal playback is limited to `Idle`, `Walk`, and `Eating`.
- Keep touch targets large, avoid hover-only actions, preserve keyboard access, and support reduced motion.
- Keep the accessible evidence workflow available when WebGL or model loading fails.
- Let students choose the accessible field view while the 3D scene is loading; they do not have to wait for a fatal WebGL error.
- Do not claim formal standards-code alignment; the reviewed curriculum materials did not contain a standards-code source.
- Do not commit, push, deploy, publish, or add student-data collection without fresh, explicit approval.
- Treat GitHub publication, pull-request merge, Vercel Preview/Production deployment, Google Drive import/sharing, and any future Apps Script integration as separate external actions with separate evidence and approval boundaries.
- Preserve `CODEX_START.md` as a local planning prompt unless publication is separately approved.

## Important Design and Content Decisions

- Evidence cards store selected raw observation tokens, not prewritten food-web conclusions. The supported inference appears only after the observation is recorded.
- Mouse evidence is intentionally physical field sign: small tracks ending at a burrow plus chewed plant seeds.
- Arrows always read from energy source/food to consumer. No alternate arrow convention is used.
- Role labels are explicitly contextualized as roles in this mission pathway.
- Automatic CER feedback checks bounded structural criteria and evidence relevance. It rejects known nonsense patterns but still marks every result `teacherReviewRequired: true`.
- Results use revision-focused states and language. There are no points, timers, lives, grades, or leaderboards.
- The optional 10% extension expects approximately 1,000 J at deer and 100 J at wolf from 10,000 J in meadow plants; it is retryable practice only.

## Rejected Approaches

- Free movement, visible avatars, multiplayer, predator combat, complex AI, population simulation, and polished open-world assets are outside the first mission because they increase classroom and technical risk without strengthening the targeted evidence-to-model learning loop.
- Keyword matching is not presented as a scientific-writing grader because it cannot establish scientific correctness.
- Identity, scoring, and network submission are excluded until a separate privacy and data-flow approval exists.
- Population growth, carrying capacity, trophic cascades, evolution, and conservation are not folded into this short mission; they require separate learning goals rather than a broader decorated quiz.

## Durable Role-Agent Findings

- The core mission should remain evidence-led: scene inspection unlocks raw tokens, recording reveals the supported inference, and only then can the student build a model.
- Reliability takes priority over visual spectacle. A complete labeled 2D evidence path is a required learning mode, not merely an error message.
- The curriculum-facing wording must distinguish a food web from the entire ecosystem and connect sunlight to stored chemical energy through photosynthesis.
- Completion language must remain teacher-review-oriented because the free-response science is not automatically adjudicated.

## Canonical References

- Product prompt: `CODEX_START.md` (local planning prompt; do not publish without approval)
- Technical boundary: `TECH_STACK.md`
- Product and development overview: `README.md`
- Answer key, feedback limits, and classroom checks: `TEACHER_GUIDE.md`
- Mission content and curriculum vocabulary: `src/mission/firstMission.ts`
- Mission data contracts: `src/mission/types.ts`
- Current implementation and verification posture: `docs/handoffs/CURRENT_STATUS.md`
- Final-review closure ledger: `docs/qa/REMEDIATION_COMPLETION_MATRIX.md`
- Vercel and Google Drive attempt record: `docs/qa/EXTERNAL_GATE_ATTEMPTS_2026-07-21.md`
- Quaternius CC0 notice: `public/assets/licenses/quaternius-cc0.txt`

## Conditions for Reconsideration

Reopen the mission scope only if new teacher materials establish a different learning target, a formal standards source is supplied, physical iPad testing reveals an interaction blocker, or Keyur explicitly approves identity/data collection, backend reporting, deployment, or a separate ecology concept mission.
