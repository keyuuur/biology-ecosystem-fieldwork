import { describe, expect, it } from 'vitest'
import { FIRST_MISSION } from './firstMission'
import { foodWebEdgeKey } from './foodWeb'
import { validateMissionDefinition } from './validation'

describe('FIRST_MISSION', () => {
  it('contains the exact classroom MVP learning map', () => {
    expect(FIRST_MISSION.schemaVersion).toBe(2)
    expect(FIRST_MISSION.id).toBe('temperate-meadow-field-site-v2')
    expect(FIRST_MISSION.zones.map((zone) => zone.id)).toEqual([
      'meadow',
      'forest-edge',
      'water-edge',
    ])
    expect(FIRST_MISSION.organisms).toHaveLength(5)
    expect(FIRST_MISSION.evidence).toHaveLength(4)
    expect(FIRST_MISSION.expectedFoodWebEdges.map(foodWebEdgeKey)).toEqual([
      'meadow-plants->deer',
      'meadow-plants->field-mouse',
      'field-mouse->fox',
      'deer->wolf',
    ])
    expect(FIRST_MISSION.expectedRoles).toEqual({
      'meadow-plants': 'producer',
      deer: 'primary-consumer',
      'field-mouse': 'primary-consumer',
      fox: 'secondary-consumer',
      wolf: 'secondary-consumer',
    })
    expect(FIRST_MISSION.claimPathways).toHaveLength(2)
    expect(FIRST_MISSION.privacyNotice).toContain('anonymous')
    expect(
      FIRST_MISSION.claimPathways.every(
        (pathway) => pathway.evidenceVignetteIds.length === 2,
      ),
    ).toBe(true)
  })

  it('uses raw evidence token slots and keeps inference copy separate', () => {
    FIRST_MISSION.evidence.forEach((evidence) => {
      expect(evidence.tokenSlots).toHaveLength(2)
      expect(evidence.expectedTokenIds).toHaveLength(2)
      expect(evidence.inferenceText.length).toBeGreaterThan(0)
      expect(evidence).not.toHaveProperty('choices')
      expect(evidence).not.toHaveProperty('expectedChoiceId')
    })
  })

  it('includes the energy mechanism, paired vocabulary, and optional exit item', () => {
    expect(FIRST_MISSION.energyPrimer.steps).toEqual([
      'Sunlight',
      'Photosynthesis in meadow plants',
      'Glucose and plant biomass',
      'Consumers through feeding',
    ])
    expect(FIRST_MISSION.energyPrimer.abioticContext).toContain('not the whole ecosystem')
    expect(FIRST_MISSION.vocabulary.map((entry) => entry.term)).toEqual(
      expect.arrayContaining([
        'Producer / Autotroph',
        'Consumer / Heterotroph',
        'Primary Consumer / Herbivore',
        'Biomass',
        'Abiotic Factor',
      ]),
    )
    expect(
      FIRST_MISSION.vocabulary.find((entry) => entry.term === 'Biomass')
        ?.studentFriendlyDefinition,
    ).toBe(
      'The amount of living material at a trophic level. Biomass contains stored chemical energy.',
    )
    expect(FIRST_MISSION.energyPrimer.explanation).toContain(
      'chemical energy in glucose',
    )
    expect(FIRST_MISSION.energyPrimer.explanation).toContain(
      'build biomass',
    )
    expect(FIRST_MISSION.optionalExitItem).toMatchObject({
      queryParameter: 'exit',
      deerExpectedEnergyJ: 1000,
      wolfExpectedEnergyJ: 100,
    })
  })

  it('uses only the approved animal animation names', () => {
    const animatedAnimals = FIRST_MISSION.organisms.filter(
      (organism) => organism.animations,
    )

    expect(animatedAnimals.map((animal) => animal.id)).toEqual([
      'deer',
      'fox',
      'wolf',
    ])
    animatedAnimals.forEach((animal) => {
      expect(animal.animations).toEqual({
        idle: 'Idle',
        walk: 'Walk',
        eat: 'Eating',
      })
    })
  })

  it('passes mission-reference and direction validation', () => {
    expect(validateMissionDefinition(FIRST_MISSION)).toEqual({
      valid: true,
      issues: [],
    })
  })

  it('rejects a source-consumer edge that points backward', () => {
    const invalidMission = structuredClone(FIRST_MISSION)
    invalidMission.expectedFoodWebEdges[0] = {
      fromId: 'deer',
      toId: 'meadow-plants',
    }

    const result = validateMissionDefinition(invalidMission)

    expect(result.valid).toBe(false)
    expect(result.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: 'expectedFoodWebEdges[0]',
          message: expect.stringContaining('food source to its consumer'),
        }),
      ]),
    )
  })

  it('reports broken zone and pathway references', () => {
    const invalidMission = structuredClone(FIRST_MISSION)
    invalidMission.evidence[0].zoneId = 'missing-zone'
    invalidMission.claimPathways[0].evidenceVignetteIds[0] =
      'missing-vignette'

    const result = validateMissionDefinition(invalidMission)

    expect(result.valid).toBe(false)
    expect(result.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: 'evidence[0].zoneId',
          message: 'Unknown zone: missing-zone',
        }),
        expect.objectContaining({
          path: 'claimPathways[0].evidenceVignetteIds',
          message: 'Unknown evidence vignette: missing-vignette',
        }),
      ]),
    )
  })

  it('reports broken evidence-token, primer-order, and vocabulary data', () => {
    const invalidMission = structuredClone(FIRST_MISSION)
    invalidMission.evidence[0].expectedTokenIds[0] = 'wrong-slot-token'
    invalidMission.energyPrimer.steps[0] = 'Consumers'
    invalidMission.vocabulary = invalidMission.vocabulary.filter(
      (entry) => entry.term !== 'Biomass',
    )

    const result = validateMissionDefinition(invalidMission)

    expect(result.valid).toBe(false)
    expect(result.issues).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          path: 'evidence[0].expectedTokenIds[0]',
        }),
        expect.objectContaining({ path: 'energyPrimer.steps[0]' }),
        expect.objectContaining({
          path: 'vocabulary',
          message: 'Missing curriculum vocabulary: biomass',
        }),
      ]),
    )
  })
})
