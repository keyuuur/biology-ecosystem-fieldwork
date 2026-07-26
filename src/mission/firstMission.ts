import type { MissionDefinition } from './types'

export const FIRST_MISSION: MissionDefinition = {
  schemaVersion: 2,
  id: 'temperate-meadow-field-site-v2',
  title: 'Trace Energy Through the Field Site',
  siteName: 'Temperate Meadow Field Site',
  durationMinutes: [10, 15],
  missionPrompt: 'Explain how energy moves through this habitat.',
  temporalContext:
    'This small field site combines evidence gathered at different times. The animals were not all feeding in the same place at the same moment.',
  privacyNotice:
    'This mission is anonymous. Do not enter your name or other identifying information in your field notes.',
  directions: [
    'Inspect each camera station and record the visible evidence tokens.',
    'Connect each food source to its consumer and label each role in this mission.',
    'Choose one pathway and explain how feeding transfers energy along it.',
  ],
  zones: [
    {
      id: 'meadow',
      displayName: 'Meadow Station',
      shortDescription: 'Grasses and low plants grow in an open, sunny area.',
      fieldNote: 'Look for an organism feeding directly on a producer.',
    },
    {
      id: 'forest-edge',
      displayName: 'Forest-Edge Station',
      shortDescription: 'Meadow plants meet shrubs, trees, and a small burrow.',
      fieldNote: 'Tracks, chewed seeds, and feeding behavior can reveal a pathway.',
    },
    {
      id: 'water-edge',
      displayName: 'Water-Edge Station',
      shortDescription: 'A shallow bank holds tracks and other non-graphic signs.',
      fieldNote: 'Use nearby field signs to identify the feeding relationship.',
    },
  ],
  organisms: [
    {
      id: 'meadow-plants',
      displayName: 'Meadow Plants',
      roleInMission: 'producer',
      zoneIds: ['meadow', 'forest-edge'],
    },
    {
      id: 'deer',
      displayName: 'Deer',
      roleInMission: 'primary-consumer',
      zoneIds: ['meadow', 'water-edge'],
      modelPath: '/assets/animals/deer/deer.gltf',
      animations: { idle: 'Idle', walk: 'Walk', eat: 'Eating' },
    },
    {
      id: 'field-mouse',
      displayName: 'Field Mouse',
      roleInMission: 'primary-consumer',
      zoneIds: ['forest-edge'],
    },
    {
      id: 'fox',
      displayName: 'Fox',
      roleInMission: 'secondary-consumer',
      zoneIds: ['forest-edge'],
      modelPath: '/assets/animals/fox/fox.gltf',
      animations: { idle: 'Idle', walk: 'Walk', eat: 'Eating' },
    },
    {
      id: 'wolf',
      displayName: 'Wolf',
      roleInMission: 'secondary-consumer',
      zoneIds: ['water-edge'],
      modelPath: '/assets/animals/wolf/wolf.gltf',
      animations: { idle: 'Idle', walk: 'Walk', eat: 'Eating' },
    },
  ],
  evidence: [
    {
      id: 'evidence-deer-grazing',
      vignetteId: 'deer-grazing',
      title: 'Deer Grazing',
      zoneId: 'meadow',
      subjectId: 'deer',
      resourceId: 'meadow-plants',
      kind: 'behavior',
      sceneCue: 'A deer lowers its head and chews meadow plants.',
      fallbackText: 'A deer lowers its head, takes meadow plants into its mouth, and chews.',
      prompt: 'Record two details you inspected in the scene.',
      tokenSlots: [
        {
          id: 'behavior',
          prompt: 'Deer behavior',
          options: [
            { id: 'deer-chewing', label: 'Head lowered; chewing' },
            { id: 'deer-alert', label: 'Head raised; standing alert' },
          ],
        },
        {
          id: 'contact',
          prompt: 'Visible contact',
          options: [
            { id: 'deer-mouth-plants', label: 'Mouth touching meadow plants' },
            { id: 'deer-near-water', label: 'Hooves beside the water' },
          ],
        },
      ],
      expectedTokenIds: ['deer-chewing', 'deer-mouth-plants'],
      inferenceText:
        'Together, these details show the deer feeding on meadow plants, supporting meadow plants → deer.',
    },
    {
      id: 'evidence-mouse-seeds',
      vignetteId: 'mouse-seed-signs',
      title: 'Mouse Tracks and Seeds',
      zoneId: 'forest-edge',
      subjectId: 'field-mouse',
      resourceId: 'meadow-plants',
      kind: 'field-sign',
      sceneCue: 'Small tracks lead to a burrow beside chewed plant seeds.',
      fallbackText: 'Small tracks end at a burrow beside plant seeds with tooth marks.',
      prompt: 'Record two field signs you inspected.',
      tokenSlots: [
        {
          id: 'tracks',
          prompt: 'Track pattern',
          options: [
            { id: 'small-tracks-burrow', label: 'Small tracks ending at a burrow' },
            { id: 'large-tracks-water', label: 'Large tracks ending at the water' },
          ],
        },
        {
          id: 'food-sign',
          prompt: 'Food sign',
          options: [
            { id: 'chewed-plant-seeds', label: 'Plant seeds with tooth marks' },
            { id: 'untouched-stone', label: 'A smooth, untouched stone' },
          ],
        },
      ],
      expectedTokenIds: ['small-tracks-burrow', 'chewed-plant-seeds'],
      inferenceText:
        'The tracks and chewed seeds support the inference that a field mouse fed on plant seeds: meadow plants → field mouse.',
    },
    {
      id: 'evidence-fox-feeding',
      vignetteId: 'fox-feeding',
      title: 'Fox Feeding Near the Burrow',
      zoneId: 'forest-edge',
      subjectId: 'fox',
      resourceId: 'field-mouse',
      kind: 'behavior',
      sceneCue: 'A fox feeds near the mouse burrow and small tracks.',
      fallbackText: 'A fox shows feeding behavior beside the burrow and small tracks.',
      prompt: 'Record the behavior and nearby field sign.',
      tokenSlots: [
        {
          id: 'behavior',
          prompt: 'Fox behavior',
          options: [
            { id: 'fox-feeding', label: 'Head lowered; feeding motions' },
            { id: 'fox-walking', label: 'Walking past without stopping' },
          ],
        },
        {
          id: 'nearby-sign',
          prompt: 'Nearby sign',
          options: [
            { id: 'fox-near-mouse-signs', label: 'Mouse burrow and small tracks' },
            { id: 'fox-near-deer-signs', label: 'Large hoofprints and fur' },
          ],
        },
      ],
      expectedTokenIds: ['fox-feeding', 'fox-near-mouse-signs'],
      inferenceText:
        'The behavior and nearby signs support, but do not by themselves prove, field mouse → fox.',
    },
    {
      id: 'evidence-wolf-feeding',
      vignetteId: 'wolf-feeding',
      title: 'Wolf and Deer Signs',
      zoneId: 'water-edge',
      subjectId: 'wolf',
      resourceId: 'deer',
      kind: 'behavior',
      sceneCue: 'A wolf feeds near deer tracks and a small tuft of fur. Nothing graphic is shown.',
      fallbackText: 'A wolf shows feeding behavior near hoofprints and a small, non-graphic tuft of fur.',
      prompt: 'Record the behavior and nearby field sign.',
      tokenSlots: [
        {
          id: 'behavior',
          prompt: 'Wolf behavior',
          options: [
            { id: 'wolf-feeding', label: 'Head lowered; feeding motions' },
            { id: 'wolf-resting', label: 'Lying still; resting' },
          ],
        },
        {
          id: 'nearby-sign',
          prompt: 'Nearby sign',
          options: [
            { id: 'wolf-near-deer-signs', label: 'Hoofprints and a tuft of fur' },
            { id: 'wolf-near-seeds', label: 'Chewed plant seeds' },
          ],
        },
      ],
      expectedTokenIds: ['wolf-feeding', 'wolf-near-deer-signs'],
      inferenceText:
        'The behavior and nearby signs support, but do not by themselves prove, deer → wolf.',
    },
  ],
  expectedFoodWebEdges: [
    { fromId: 'meadow-plants', toId: 'deer' },
    { fromId: 'meadow-plants', toId: 'field-mouse' },
    { fromId: 'field-mouse', toId: 'fox' },
    { fromId: 'deer', toId: 'wolf' },
  ],
  expectedRoles: {
    'meadow-plants': 'producer',
    deer: 'primary-consumer',
    'field-mouse': 'primary-consumer',
    fox: 'secondary-consumer',
    wolf: 'secondary-consumer',
  },
  claimPathways: [
    {
      id: 'plants-deer-wolf',
      title: 'Meadow Plants → Deer → Wolf',
      organismIds: ['meadow-plants', 'deer', 'wolf'],
      edgeKeys: ['meadow-plants->deer', 'deer->wolf'],
      evidenceVignetteIds: ['deer-grazing', 'wolf-feeding'],
      claimStarter: 'In this pathway, energy moves from',
    },
    {
      id: 'plants-mouse-fox',
      title: 'Meadow Plants → Field Mouse → Fox',
      organismIds: ['meadow-plants', 'field-mouse', 'fox'],
      edgeKeys: ['meadow-plants->field-mouse', 'field-mouse->fox'],
      evidenceVignetteIds: ['mouse-seed-signs', 'fox-feeding'],
      claimStarter: 'In this pathway, energy moves from',
    },
  ],
  energyPrimer: {
    steps: [
      'Sunlight',
      'Photosynthesis in meadow plants',
      'Glucose and plant biomass',
      'Consumers through feeding',
    ],
    explanation:
      'Sunlight is the ultimate energy source for this food web. Through photosynthesis, meadow plants store light energy as chemical energy in glucose. Plants use organic molecules to build biomass, and feeding transfers some of the chemical energy stored in that biomass to consumers.',
    abioticContext:
      'Sunlight, water, soil, and temperature are abiotic parts of this ecosystem. The food web you build models feeding relationships; it is not the whole ecosystem.',
  },
  vocabulary: [
    {
      term: 'Producer / Autotroph',
      studentFriendlyDefinition:
        'An organism that makes its own food. In this mission, meadow plants use sunlight for photosynthesis.',
    },
    {
      term: 'Consumer / Heterotroph',
      studentFriendlyDefinition: 'An organism that gets energy by eating other organisms.',
    },
    {
      term: 'Primary Consumer / Herbivore',
      studentFriendlyDefinition: 'A consumer that gets energy by eating a producer in this pathway.',
    },
    {
      term: 'Secondary Consumer',
      studentFriendlyDefinition: 'A consumer that gets energy by eating a primary consumer in this pathway.',
    },
    {
      term: 'Biomass',
      studentFriendlyDefinition: 'The amount of living material at a trophic level. Biomass contains stored chemical energy.',
    },
    {
      term: 'Abiotic Factor',
      studentFriendlyDefinition: 'A nonliving part of an ecosystem, such as sunlight, water, soil, or temperature.',
    },
    {
      term: 'Energy-flow arrow',
      studentFriendlyDefinition: 'An arrow that points from a food source to the organism that eats it.',
    },
    {
      term: 'Evidence',
      studentFriendlyDefinition: 'A specific observation used to support a claim.',
    },
    {
      term: 'Reasoning',
      studentFriendlyDefinition: 'An explanation of why the evidence supports the claim.',
    },
  ],
  optionalExitItem: {
    id: 'ten-percent-energy-transfer',
    queryParameter: 'exit',
    prompt:
      'Meadow plants store 10,000 J. Using the 10% rule, about how much energy is available to deer, then to wolf?',
    deerExpectedEnergyJ: 1000,
    wolfExpectedEnergyJ: 100,
    explanation:
      "Roughly 10% of the energy stored in one trophic level's biomass is transferred into biomass at the next trophic level. Most energy is used in life processes or released as heat, and some remains in waste.",
  },
  feedback: {
    observationsIncomplete: 'Inspect and record one response from each evidence stop before continuing.',
    observationsRevise: 'Revisit the named evidence stop and record the details visible there.',
    foodWebIncomplete: 'Add all four energy-flow arrows. Each arrow starts at food and points to its consumer.',
    foodWebRevise: 'Check arrow direction: energy flows from a food source to the consumer that eats it.',
    rolesIncomplete: 'Label the role of all five organisms in this mission pathway.',
    rolesRevise: 'Use what each organism eats in this mission to revise its role label.',
    claimIncomplete: 'Choose one pathway and expand the editable claim starter.',
    claimRevise: 'Name all three organisms and write a complete pathway claim in your own words.',
    evidenceIncomplete: 'Select two observation cards from the pathway you chose.',
    evidenceRevise: 'Choose evidence cards that directly belong to your selected pathway.',
    reasoningIncomplete: 'Explain how feeding transfers energy along the selected pathway.',
    reasoningRevise: 'In a complete sentence, connect all three organisms, energy, and eating or feeding.',
    complete: 'The mission requirements are complete. Your evidence trail is ready for teacher review.',
    teacherReview: 'Automatic checks confirm structure and evidence alignment, not the scientific accuracy of your written reasoning.',
  },
}
