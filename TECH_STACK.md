# Ecosystem Fieldwork Tech Stack

## Purpose

This repo should become a browser-based 3D biology fieldwork game where students explore a habitat, observe animated animals, classify ecosystem roles, build a food web, and justify energy-flow claims with evidence.

This document is stack and implementation context for Codex. Do not treat it as a finished game design; use it as the baseline for the next planning phase.

## Stack

- Runtime: `Vite + React + TypeScript`
- 3D rendering: direct `three` usage, not React Three Fiber for the first version
- UI layer: React DOM HUD over a Three.js canvas
- Asset format: `glTF` first for runtime animal models
- Data storage in v1: local TypeScript objects plus browser local storage for draft saves if needed
- Classroom logging: schema-now, fake-saver-first, Apps Script endpoint later
- Deployment target: GitHub repo plus Vercel after the first playable slice works locally

Use direct Three.js because the core experience is a simple 3D habitat with controlled animation, camera, raycasting, and selectable animals. Keep React responsible for menus, evidence panels, food-web building UI, prompts, and results.

## Source Assets

Primary animal pack:

- Source zip: `Ultimate Animated Animals - July 2021-20260708T004836Z-3-001.zip`
- License: CC0 1.0 Universal
- Creator credit: Quaternius
- Runtime format to use first: files under `glTF/`
- Animals available: `Alpaca`, `Bull`, `Cow`, `Deer`, `Donkey`, `Fox`, `Horse`, `Horse_White`, `Husky`, `ShibaInu`, `Stag`, `Wolf`

Common animations:

- `Idle`
- `Idle_2`
- `Walk`
- `Gallop`
- `Gallop_Jump`
- `Eating`
- hit reaction animations
- death animation
- animal-specific attack animations

For this game, start with these animals:

- `Deer`
- `Wolf`
- `Fox`
- `Cow`
- `Stag`

Use only a small first set so the food-web and observation loop can be tested before broadening the habitat.

Do not use OBJ assets for gameplay runtime unless there is a specific debugging reason. OBJ is useful for static inspection but does not preserve the animated workflow as cleanly as glTF.

Do not commit the entire original zip into the repo. Copy only the selected runtime assets into the project, and include the license text or a short attribution note in the repo.

## Expected Project Shape

Use this shape unless the next planning phase chooses a more specific layout:

```text
/
  public/
    assets/
      animals/
        fox/
        deer/
        wolf/
      licenses/
  src/
    App.tsx
    components/
      HabitatScene.tsx
      ObservationPanel.tsx
      FoodWebBuilder.tsx
      ResultsPanel.tsx
    mission/
      firstMission.ts
      reducer.ts
      evaluation.ts
      validation.ts
    scene/
      SceneController.ts
      habitat.ts
      sceneConfig.ts
    storage/
      draftStorage.ts
    test/
      setup.ts
```

## Runtime Responsibilities

Three.js owns:

- renderer, scene, camera, lighting, and resize handling
- loading glTF animal assets
- animation mixers and per-animal animation state
- raycasting/selecting animals and habitat objects
- habitat placement and basic movement loops

React owns:

- active mission prompt
- selected animal details
- observation/evidence log
- food-web builder
- feedback and result summary
- teacher-facing export preview

Keep the boundary clear: Three.js emits gameplay events; React stores lesson state and displays student-facing UI.

## Data Conventions

Define organisms with stable IDs and ecology metadata. Animated animals should be consumer nodes; producers can be simple static habitat objects or DOM-only food-web nodes in the first version.

```ts
type OrganismRole = "producer" | "primary-consumer" | "secondary-consumer" | "tertiary-consumer" | "decomposer";

type OrganismDefinition = {
  id: string;
  displayName: string;
  modelPath?: string;
  habitatZones: string[];
  dietTags: string[];
  predators: string[];
  prey: string[];
  role: OrganismRole;
  animations?: {
    idle: string;
    walk: string;
    eat: string;
    fastMove?: string;
  };
};
```

Use simple data first. Do not overbuild a full ecology simulation in the first slice.

Student progress should be recordable as structured data:

```ts
type ObservationRecord = {
  id: string;
  vignetteId: string;
  subjectId: string;
  zoneId: string;
  kind: "behavior" | "field-sign";
  resourceId?: string;
  studentNote?: string;
  recordedAtMs: number;
};

type FieldworkResult = {
  schemaVersion: 1;
  sessionId: string;
  missionId: string;
  status: "incomplete" | "needs-revision" | "mission-complete";
  observations: ObservationRecord[];
  foodWebEdges: Array<{ fromId: string; toId: string }>;
  roleAssignments: Record<string, string>;
  cer: {
    claim: string;
    evidenceObservationIds: string[];
    reasoning: string;
  };
  revisionCount: number;
  teacherReviewRequired: true;
};
```

Every food-web arrow has one meaning: energy moves from `fromId` to the consumer at `toId`. V1 stores no student identity and performs no network writes.

## First Playable Milestones

The technical vertical slice proves one deer can load, play `Idle`, `Walk`, and `Eating`, respond to a tap, and create one journal observation.

The classroom MVP then expands that proven path to:

- One small habitat scene with meadow, forest edge, and water edge stations
- Three animated animals: deer, wolf, and fox
- Four evidence records: three animal observations plus one field-sign observation
- Four energy-transfer arrows: plants → deer, deer → wolf, plants → mouse, and mouse → fox
- Five role-in-this-pathway labels
- One CER response that cites two unlocked observations and can be revised
- One anonymous, versioned result object with a teacher-review flag

The classroom slice is successful when the 3D exploration causally unlocks the evidence used in the food web and CER. The HUD alone must not be able to complete the mission.

## Browser Verification

Every implementation pass should verify:

- App starts locally with Vite
- Page returns HTTP 200
- Three.js canvas renders nonblank
- At least one animal glTF model loads
- `Idle`, `Walk`, and `Eating` animations can play for at least one animal
- Animal selection works by click or tap
- HUD text does not overlap the 3D scene controls
- Observation panel remains readable on laptop and small tablet widths
- Food-web builder is touch, keyboard, and mouse usable without precise dragging
- Portrait and landscape layouts respect iPad safe areas
- Asset or WebGL failure leaves an accessible evidence path

## Out Of Scope For First Build

- Physical science content
- Lab safety content
- Human-body or homeostasis content
- Multiplayer
- Full open-world movement
- Real Google Sheets writes
- Complex predator AI
- Real-time population modeling
