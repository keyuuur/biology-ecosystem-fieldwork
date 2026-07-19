# Ecosystem Fieldwork

Ecosystem Fieldwork is a short, anonymous high-school biology mission. Students inspect evidence at three guided habitat stations, record only what they can observe, build a food web, and use their field notes in a claim-evidence-reasoning response about energy flow.

The first classroom version is designed for 9th-grade formative practice on an iPad in about 10 to 15 minutes. It uses revision-focused feedback rather than points, a timer, or a leaderboard.

## Student mission

1. Inspect and record four pieces of evidence across a meadow, forest edge, and water edge.
2. Connect organisms with arrows that mean **energy flows to** the consumer.
3. Label each organism's role in the mission pathway.
4. Choose a claim, cite two field observations, and write short reasoning.
5. Revise any missing evidence or connections and prepare a field report for teacher review.

The simplified habitat represents observations collected over time. It is not meant to suggest that every organism is constantly together in one small area.

## Science model

The first mission uses these energy-transfer relationships:

- Meadow plants → deer → wolf
- Meadow plants → field mouse → fox

Meadow plants are producers/autotrophs. Deer and field mouse are primary consumers/herbivores in these pathways. Wolf and fox are secondary consumers. The phrase “in this pathway” matters because an organism's trophic role can change with what it eats.

Sunlight is the ultimate energy source for this food web. Through photosynthesis, meadow plants store light energy as chemical energy in glucose. Plants use organic molecules to build biomass, and feeding transfers some of the chemical energy stored in that biomass to consumers. Biomass is the amount of living material at a trophic level, not a form of energy. Sunlight, water, soil, and temperature are abiotic parts of the ecosystem; the food web models feeding relationships, not the entire ecosystem.

## Local development

Requirements: current Node.js and npm.

```text
npm install
npm run dev
```

Local quality checks:

```text
npm run lint
npm test
npm run build
```

Add `?debug=1` to the local URL to reveal the anonymous result JSON after mission completion.

Add `?exit=1` to enable an optional, non-scored 10% energy-transfer check after the core field report. The exit check never gates mission completion.

## Classroom privacy and reliability

- No student name, period, email, score, login, or account is collected.
- No student response is sent over the network.
- Draft recovery is local to the browser and can be cleared with **Start over**.
- If WebGL or an animal model fails, the evidence workflow remains available through an accessible text fallback that still requires students to inspect each clue.
- Attack, hit, and death animations are never used.
- Automatic feedback checks required structure and evidence alignment. It does not determine whether written reasoning is scientifically correct; every completed report remains marked for teacher review.

See `TEACHER_GUIDE.md` for the answer key, CER feedback boundaries, classroom setup, and manual iPad test checklist.

## Assets

The deer, fox, and wolf models are from Quaternius's **Ultimate Animated Animals** pack and are provided under CC0 1.0. The copied license is in `public/assets/licenses/quaternius-cc0.txt`. Only the selected self-contained glTF files are included; the original archive is not part of this project.
