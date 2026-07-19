import { describe, expect, it } from 'vitest'
import { createFieldworkResult, evaluateMission } from './evaluation'
import { FIRST_MISSION } from './firstMission'
import { createInitialMissionState } from './reducer'
import type { MissionState, ObservationRecord } from './types'

const expectedObservation = (
  vignetteId: string,
  index: number,
): ObservationRecord => {
  const evidence = FIRST_MISSION.evidence.find(
    (item) => item.vignetteId === vignetteId,
  )
  if (!evidence) {
    throw new Error(`Missing test evidence: ${vignetteId}`)
  }
  return {
    id: `observation-${index}`,
    vignetteId: evidence.vignetteId,
    subjectId: evidence.subjectId,
    zoneId: evidence.zoneId,
    kind: evidence.kind,
    selectedTokenIds: [...evidence.expectedTokenIds],
    recordedAtMs: 1000 + index,
    ...(evidence.resourceId ? { resourceId: evidence.resourceId } : {}),
  }
}

const completeState = (): MissionState => {
  const observations = FIRST_MISSION.evidence.map((evidence, index) =>
    expectedObservation(evidence.vignetteId, index),
  )
  return {
    ...createInitialMissionState({ sessionId: 'fieldwork-test-session' }),
    stage: 'explain',
    inspectedVignetteIds: FIRST_MISSION.evidence.map(
      (evidence) => evidence.vignetteId,
    ),
    observations,
    foodWebEdges: FIRST_MISSION.expectedFoodWebEdges.map((edge) => ({ ...edge })),
    roleAssignments: { ...FIRST_MISSION.expectedRoles },
    selectedClaimPathwayId: 'plants-deer-wolf',
    cer: {
      claim:
        'Energy moves from meadow plants to deer and then to wolves. Feeding connects this observed pathway.',
      evidenceObservationIds: [observations[0].id, observations[3].id],
      reasoning:
        'When the deer eats meadow plants and the wolf eats the deer, energy from food transfers to each consumer.',
    },
  }
}

describe('evaluateMission', () => {
  it('returns incomplete when required mission parts have not been attempted', () => {
    const evaluation = evaluateMission(
      createInitialMissionState({ sessionId: 'fieldwork-empty' }),
    )

    expect(evaluation.status).toBe('incomplete')
    expect(evaluation.criteria.every((item) => item.state === 'incomplete')).toBe(
      true,
    )
    expect(evaluation.teacherReviewRequired).toBe(true)
  })

  it('accepts the exact source-to-consumer web and aligned CER structure', () => {
    const state = completeState()
    const evaluation = evaluateMission(state)
    const result = createFieldworkResult(state, evaluation)

    expect(evaluation.status).toBe('mission-complete')
    expect(evaluation.criteria.every((item) => item.state === 'complete')).toBe(
      true,
    )
    expect(evaluation.summary).toContain('not the scientific accuracy')
    expect(result.teacherReviewRequired).toBe(true)
    expect(result.status).toBe('mission-complete')
  })

  it('accepts correct evidence tokens regardless of the order they were selected', () => {
    const state = completeState()
    state.observations[0].selectedTokenIds.reverse()

    const evaluation = evaluateMission(state)

    expect(
      evaluation.criteria.find((item) => item.id === 'observations'),
    ).toMatchObject({ state: 'complete' })
  })

  it('names the exact station evidence that needs observation revision', () => {
    const state = completeState()
    state.observations[0].selectedTokenIds = ['deer-alert', 'deer-near-water']

    const evaluation = evaluateMission(state)
    const observationCriterion = evaluation.criteria.find(
      (item) => item.id === 'observations',
    )

    expect(observationCriterion).toMatchObject({ state: 'revise' })
    expect(observationCriterion?.message).toContain('Deer Grazing')
    expect(observationCriterion?.message).toContain('Meadow Station')
  })

  it('flags a reversed arrow for revision', () => {
    const state = completeState()
    state.foodWebEdges[0] = { fromId: 'deer', toId: 'meadow-plants' }

    const evaluation = evaluateMission(state)
    const foodWebCriterion = evaluation.criteria.find(
      (item) => item.id === 'food-web',
    )

    expect(evaluation.status).toBe('needs-revision')
    expect(foodWebCriterion?.state).toBe('revise')
    expect(foodWebCriterion?.message).toContain('food source to the consumer')
  })

  it('flags duplicate arrows even when every expected arrow is also present', () => {
    const state = completeState()
    state.foodWebEdges.push({ ...state.foodWebEdges[0] })

    const evaluation = evaluateMission(state)

    expect(evaluation.status).toBe('needs-revision')
    expect(
      evaluation.criteria.find((item) => item.id === 'food-web')?.state,
    ).toBe('revise')
  })

  it('requires both selected evidence cards to belong to the chosen pathway', () => {
    const state = completeState()
    state.cer.evidenceObservationIds = [
      state.observations[1].id,
      state.observations[2].id,
    ]

    const evaluation = evaluateMission(state)

    expect(evaluation.status).toBe('needs-revision')
    expect(
      evaluation.criteria.find((item) => item.id === 'evidence')?.message,
    ).toContain('selected pathway')
  })

  it('checks every role-in-this-mission assignment', () => {
    const state = completeState()
    state.roleAssignments.wolf = 'primary-consumer'

    const evaluation = evaluateMission(state)

    expect(evaluation.status).toBe('needs-revision')
    expect(
      evaluation.criteria.find((item) => item.id === 'roles')?.state,
    ).toBe('revise')
  })

  it('checks for an energy-through-feeding explanation without grading prose correctness', () => {
    const state = completeState()
    state.cer.reasoning = 'These organisms are connected in the habitat.'

    const evaluation = evaluateMission(state)
    const reasoningCriterion = evaluation.criteria.find(
      (item) => item.id === 'reasoning',
    )

    expect(reasoningCriterion?.state).toBe('revise')
    expect(reasoningCriterion?.message).toContain('feeding')
    expect(evaluation.teacherReviewRequired).toBe(true)
  })

  it('rejects the previously accepted keyword-compliant nonsense response', () => {
    const state = completeState()
    state.cer.reasoning =
      'Energy transfers from meadow plants to deer then to eating.'

    const evaluation = evaluateMission(state)

    expect(evaluation.status).toBe('needs-revision')
    expect(
      evaluation.criteria.find((item) => item.id === 'reasoning'),
    ).toMatchObject({ state: 'revise', label: 'Reasoning structure' })
    expect(evaluation.teacherReviewRequired).toBe(true)
  })

  it('does not use the optional 10% response to determine mission status', () => {
    const state = completeState()
    const before = evaluateMission(state)
    state.optionalExitResponse = {
      deerEnergyJ: 'wrong',
      wolfEnergyJ: '-1',
      attempted: true,
    }
    const after = evaluateMission(state)

    expect(after).toEqual(before)
    expect(createFieldworkResult(state, after).optionalExitResponse).toEqual(
      state.optionalExitResponse,
    )
  })
})
