import { describe, expect, it } from 'vitest'
import { FIRST_MISSION } from './firstMission'
import { validateCerStructure } from './cerValidation'

const pathway = FIRST_MISSION.claimPathways.find(
  (item) => item.id === 'plants-deer-wolf',
)!

describe('CER structure validation', () => {
  it('accepts a bounded complete claim and pathway-specific reasoning', () => {
    const result = validateCerStructure(
      {
        claim:
          'Energy moves from meadow plants to deer and then to wolves. Feeding connects the whole observed pathway.',
        evidenceObservationIds: [],
        reasoning:
          'When deer eat meadow plants, stored energy transfers to deer and then to wolves through feeding.',
      },
      pathway,
      FIRST_MISSION,
    )

    expect(result.claim).toMatchObject({ valid: true, issues: [] })
    expect(result.reasoning).toMatchObject({ valid: true, issues: [] })
  })

  it('rejects the known keyword-compliant nonsense response', () => {
    const result = validateCerStructure(
      {
        claim:
          'Energy moves from meadow plants to deer and then to wolves. Feeding connects the whole observed pathway.',
        evidenceObservationIds: [],
        reasoning: 'Energy transfers from meadow plants to deer then to eating.',
      },
      pathway,
      FIRST_MISSION,
    )

    expect(result.reasoning.valid).toBe(false)
    expect(result.reasoning.issues).toEqual(
      expect.arrayContaining([
        'Use at least 12 words in the reasoning.',
        'Connect all three organisms in the selected pathway.',
      ]),
    )
    expect(result.reasoning.missingOrganismIds).toContain('wolf')
  })

  it('requires a claim expansion, sentence ending, and all pathway organisms', () => {
    expect(
      validateCerStructure(
        {
          claim: pathway.claimStarter,
          evidenceObservationIds: [],
          reasoning: '',
        },
        pathway,
        FIRST_MISSION,
      ).claim,
    ).toMatchObject({ valid: false })

    const incomplete = validateCerStructure(
      {
        claim: 'Energy moves from meadow plants to deer with feeding words',
        evidenceObservationIds: [],
        reasoning: '',
      },
      pathway,
      FIRST_MISSION,
    ).claim
    expect(incomplete.valid).toBe(false)
    expect(incomplete.missingOrganismIds).toContain('wolf')
    expect(incomplete.issues).toContain('End the claim as a complete sentence.')
  })

  it('recognizes the curriculum plurals field mice and foxes', () => {
    const mousePathway = FIRST_MISSION.claimPathways.find(
      (item) => item.id === 'plants-mouse-fox',
    )!
    const result = validateCerStructure(
      {
        claim:
          'Energy moves from meadow plants to field mice and then to foxes. Feeding connects this observed pathway.',
        evidenceObservationIds: [],
        reasoning:
          'Field mice eat meadow plants, and energy transfers again when foxes feed on field mice.',
      },
      mousePathway,
      FIRST_MISSION,
    )

    expect(result.claim.valid).toBe(true)
    expect(result.reasoning.valid).toBe(true)
  })
})
