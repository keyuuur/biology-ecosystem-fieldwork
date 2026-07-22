# Ecosystem Fieldwork Teacher Guide

## Classroom purpose

This first version is a low-stakes formative practice mission that targets 10 to 15 minutes. Treat that duration as provisional until a supervised physical-iPad student pilot records first-attempt timing. Students gather evidence before they build a model or write an explanation. There is no grade, point total, timer, leaderboard, login, or student-identifying information.

Suggested setup:

1. Post the app link or QR code.
2. Tell students that every food-web arrow means “energy moves from the food/source to the consumer.”
3. Let students inspect each scene, record raw evidence, and revise from the built-in feedback.
4. Debrief one pathway as a class after students prepare an evidence trail for teacher review.

If using a pre-play presentation, use only `Ecosystem-Fieldwork-Student-Walkthrough-Corrected.pptx` or a verified native Slides import made from it. The earlier walkthrough draft reveals mission answers and is not approved for students. Keep this guide and its answer key teacher-only.

Before distributing the walkthrough, use `docs/qa/ANSWER_NAIVE_WALKTHROUGH_CHECK.md` with someone who has not played the game or seen this answer key. The walkthrough is ready only if that reviewer understands the arrow convention without reconstructing the mission answers and recognizes that the cover combines observations from different stations and times.

## Answer key

Required energy-transfer arrows:

- Meadow plants → deer
- Deer → wolf
- Meadow plants → field mouse
- Field mouse → fox

Role labels in this mission pathway:

- Meadow plants: producer / autotroph
- Deer: primary consumer / herbivore
- Field mouse: primary consumer / herbivore
- Wolf: secondary consumer
- Fox: secondary consumer

The habitat is a compressed model of evidence collected over time. The game should not be used to claim that every organism is always present together in one tiny location.

Sunlight is the ultimate energy source for the modeled food web. Photosynthesis stores light energy as chemical energy in glucose. Plants use organic molecules to build biomass, and feeding transfers some of the chemical energy stored in that biomass to consumers. Biomass means the amount of living material at a trophic level; it contains stored chemical energy but is not itself energy. Sunlight, water, soil, and temperature are abiotic ecosystem factors; the food web is only the feeding-relationship portion of the ecosystem model.

## Required evidence

- Meadow: deer eating meadow plants
- Forest edge: chewed seeds and mouse tracks at a burrow
- Forest edge: fox feeding near the mouse-burrow evidence
- Water edge: wolf feeding near non-graphic deer field signs

Students must inspect each matching scene behavior or field-sign hotspot before its journal evidence can be recorded. In the normal 3D view, **Locate field signs** only focuses and highlights the clue area. The student must then examine the highlighted area—using the explicit control or the 3D hotspot—before the journal unlocks. Journal choices describe raw observations rather than displaying the completed food-web inference.

The game uses only idle, walking, and eating animation. It never shows or rewards attacks or death.

## CER feedback boundary

The automatic feedback can check whether:

- the selected pathway matches the student's food web;
- two cited observations support that pathway;
- arrows point from food/source to consumer;
- role labels match this simplified pathway; and
- the reasoning addresses energy transfer through feeding.

It does **not** claim to judge the scientific correctness of free writing. A completed result means the required evidence trail and response structure are ready for review. Every result remains marked `teacherReviewRequired: true` so the teacher can read the student's actual reasoning when appropriate.

## Optional 10% energy check

Add `?exit=1` to the class link to show a non-scored exit check after the core field report. Students apply the 10% rule to `10,000 J` stored in meadow-plant biomass, estimating `1,000 J` transferred into deer biomass and `100 J` transferred into wolf biomass. This extension is retryable, stays local to the browser, and never changes mission completion or revision counts.

## Reset and privacy

- **Start over** clears the anonymous local draft on that browser.
- No name, period, email, account, or score is requested.
- No response is sent to Google Sheets or another service.
- The raw result object appears only when the URL contains `?debug=1`.

On a shared device, have students show the field report before selecting **Start over**:

1. The student finishes the report.
2. The student shows the field report to the teacher.
3. The teacher acknowledges the review.
4. The student selects **Start over** and confirms the reset.
5. The next student confirms that the clean briefing shows **Begin fieldwork**, not **Resume saved fieldwork**.

## Timed pilot and classroom launch

For a small supervised pilot, record anonymous timing only: briefing to first observation, observation-stage duration, food-web duration, CER duration, revision duration, total duration, and whether teacher help was needed. Do not record student names. Keep the 10-to-15-minute claim only if first-attempt evidence supports it; otherwise simplify the activity or revise the stated duration.

Use `docs/qa/CLASSROOM_PILOT_RECORD_TEMPLATE.md` to capture the exact release URL and commit, physical iPad/Safari matrix, representative school-Wi-Fi measurements, shared-device reset, and anonymous 6-to-10-participant timing in one bounded record.

For a QR or school-Wi-Fi launch:

- Open the exact class URL in Safari before students arrive and confirm there is no login wall.
- Test the QR code on the school-managed iPad and the same school network students will use.
- If the habitat loads slowly, students may select **Use accessible field view** immediately; every required evidence step remains available there.
- If one animal model fails, use its labeled placeholder and continue rather than refreshing repeatedly.
- If the entire page fails to load, check the class URL and network access before asking students to restart.

The accessible field view intentionally includes full descriptive evidence text because it replaces unavailable visuals. In the normal 3D view, that full text must not appear before inspection.

## Manual classroom test checklist

- Open from a QR code on a school-managed iPad.
- Test Safari in portrait and landscape.
- Confirm every required action works with a finger and without hover or a hardware keyboard.
- Confirm all important controls are at least 48×48 pixels and remain clear of iPad safe areas.
- Visit all three stations and replay each evidence vignette.
- Confirm the journal contains four distinct evidence records.
- Try a reversed arrow and confirm the feedback explains arrow direction.
- Remove an arrow, undo an action, and correct every role label.
- Submit weak CER reasoning, revise it, and reach Evidence Trail Ready.
- Refresh during the mission and confirm the anonymous draft can resume.
- Test **Start over** and confirm the prior draft is removed.
- Test reduced-motion mode.
- Confirm a failed model or unavailable WebGL still exposes the evidence workflow.
- Confirm no student-identifying field appears and no student response is sent over the network.
- Test `?exit=1` and confirm the 10% check remains optional and accepts `1,000 J` then `100 J`.

## Alignment boundary

This mission is aligned to the supplied classroom vocabulary and assessment expectations, but no formal standards codes were present in those materials. Do not claim formal standards alignment. Population growth, carrying capacity, trophic cascades, conservation, evolution, student identity, or Google Sheets logging require separate project and privacy approval.
