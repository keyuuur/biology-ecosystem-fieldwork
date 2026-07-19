import { describe, expect, it } from 'vitest'
import { FIRST_MISSION } from './firstMission'
import {
  createInitialMissionState,
  getConnectGate,
  getObservationGate,
  reduceMissionState,
} from './reducer'
import type { MissionAction } from './reducer'
import type { MissionState, ObservationRecord } from './types'

const dispatchAll = (
  state: MissionState,
  actions: MissionAction[],
): MissionState =>
  actions.reduce(
    (currentState, action) => reduceMissionState(currentState, action),
    state,
  )

const observationFor = (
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
    vignetteId,
    subjectId: evidence.subjectId,
    zoneId: evidence.zoneId,
    kind: evidence.kind,
    selectedTokenIds: [...evidence.expectedTokenIds],
    recordedAtMs: index,
    ...(evidence.resourceId ? { resourceId: evidence.resourceId } : {}),
  }
}

const withObservationStageComplete = (): MissionState => {
  const initial = reduceMissionState(
    createInitialMissionState({ sessionId: 'fieldwork-reducer' }),
    { type: 'start' },
  )
  return FIRST_MISSION.evidence.reduce(
    (state, evidence, index) => {
      const inspected = reduceMissionState(state, {
        type: 'inspect-vignette',
        vignetteId: evidence.vignetteId,
      })
      return reduceMissionState(inspected, {
          type: 'record-observation',
          observation: observationFor(evidence.vignetteId, index),
        })
    },
    initial,
  )
}

describe('mission reducer and stage gates', () => {
  it('requires inspection and a valid token from every slot before recording', () => {
    const state = reduceMissionState(createInitialMissionState(), { type: 'start' })
    const evidence = FIRST_MISSION.evidence[0]
    const observation = observationFor(evidence.vignetteId, 0)

    expect(
      reduceMissionState(state, { type: 'record-observation', observation })
        .observations,
    ).toHaveLength(0)

    const inspected = reduceMissionState(state, {
      type: 'inspect-vignette',
      vignetteId: evidence.vignetteId,
    })
    const inspectedAgain = reduceMissionState(inspected, {
      type: 'inspect-vignette',
      vignetteId: evidence.vignetteId,
    })
    expect(inspectedAgain.inspectedVignetteIds).toEqual([evidence.vignetteId])

    const invalid = {
      ...observation,
      selectedTokenIds: ['not-a-real-token', observation.selectedTokenIds[1]],
    }
    expect(
      reduceMissionState(inspected, {
        type: 'record-observation',
        observation: invalid,
      }).observations,
    ).toHaveLength(0)
    expect(
      reduceMissionState(inspected, { type: 'record-observation', observation })
        .observations,
    ).toHaveLength(1)

    const reversedSelection = {
      ...observation,
      selectedTokenIds: [...observation.selectedTokenIds].reverse(),
    }
    expect(
      reduceMissionState(inspected, {
        type: 'record-observation',
        observation: reversedSelection,
      }).observations[0].selectedTokenIds,
    ).toEqual(evidence.expectedTokenIds)
  })

  it('blocks Observe → Connect until all four evidence stops are recorded', () => {
    const initial = reduceMissionState(createInitialMissionState(), {
      type: 'start',
    })

    expect(getObservationGate(initial)).toMatchObject({
      canContinue: false,
      remainingCount: 4,
    })
    expect(reduceMissionState(initial, { type: 'continue' }).stage).toBe(
      'observe',
    )

    const complete = withObservationStageComplete()
    expect(getObservationGate(complete)).toMatchObject({
      canContinue: true,
      remainingCount: 0,
    })
    expect(reduceMissionState(complete, { type: 'continue' }).stage).toBe(
      'connect',
    )
  })

  it('prevents duplicate edges and supports undo', () => {
    const state = withObservationStageComplete()
    const edge = FIRST_MISSION.expectedFoodWebEdges[0]
    const withEdge = reduceMissionState(state, { type: 'add-edge', edge })
    const duplicateAttempt = reduceMissionState(withEdge, {
      type: 'add-edge',
      edge,
    })

    expect(duplicateAttempt.foodWebEdges).toHaveLength(1)
    expect(reduceMissionState(duplicateAttempt, { type: 'undo-edge' }).foodWebEdges).toHaveLength(
      0,
    )
  })

  it('blocks Connect → Explain until four arrows and five labels are attempted', () => {
    let state = reduceMissionState(withObservationStageComplete(), {
      type: 'continue',
    })
    state = dispatchAll(state, [
      ...FIRST_MISSION.expectedFoodWebEdges.map(
        (edge): MissionAction => ({ type: 'add-edge', edge }),
      ),
      ...Object.entries(FIRST_MISSION.expectedRoles).map(
        ([organismId, role]): MissionAction => ({
          type: 'assign-role',
          organismId,
          role,
        }),
      ),
    ])

    expect(getConnectGate(state)).toMatchObject({
      canContinue: true,
      remainingCount: 0,
    })
    expect(reduceMissionState(state, { type: 'continue' }).stage).toBe(
      'explain',
    )
  })

  it('keeps the first failed submission editable and counts a successful revision', () => {
    let state = reduceMissionState(withObservationStageComplete(), {
      type: 'continue',
    })
    state = dispatchAll(state, [
      ...FIRST_MISSION.expectedFoodWebEdges.map(
        (edge): MissionAction => ({ type: 'add-edge', edge }),
      ),
      ...Object.entries(FIRST_MISSION.expectedRoles).map(
        ([organismId, role]): MissionAction => ({
          type: 'assign-role',
          organismId,
          role,
        }),
      ),
      { type: 'continue' },
      { type: 'select-claim-pathway', pathwayId: 'plants-deer-wolf' },
      {
        type: 'update-cer',
        cer: {
          claim:
            'Energy moves from meadow plants to deer and then to wolves. Feeding links this pathway.',
          evidenceObservationIds: [
            'observation-1',
            'observation-2',
          ],
          reasoning:
            'The deer eats meadow plants, and energy reaches the wolf when it eats deer.',
        },
      },
      { type: 'submit' },
    ])

    expect(state.stage).toBe('explain')
    expect(state.result?.status).toBe('needs-revision')
    expect(state.revisionCount).toBe(0)

    state = dispatchAll(state, [
      {
        type: 'update-cer',
        cer: {
          evidenceObservationIds: [
            'observation-0',
            'observation-3',
          ],
        },
      },
      { type: 'submit' },
    ])

    expect(state.stage).toBe('results')
    expect(state.result?.status).toBe('mission-complete')
    expect(state.revisionCount).toBe(1)
    expect(state.result?.revisionCount).toBe(1)
    expect(state.result?.teacherReviewRequired).toBe(true)
  })

  it('stores an optional exit attempt without changing core status or revision count', () => {
    const state = {
      ...createInitialMissionState(),
      stage: 'results' as const,
      revisionCount: 2,
      result: {
        schemaVersion: 2 as const,
        sessionId: 'result-session',
        missionId: FIRST_MISSION.id,
        status: 'mission-complete' as const,
        observations: [],
        foodWebEdges: [],
        roleAssignments: {},
        selectedClaimPathwayId: null,
        cer: { claim: '', evidenceObservationIds: [], reasoning: '' },
        revisionCount: 2,
        teacherReviewRequired: true as const,
      },
    }
    const updated = reduceMissionState(state, {
      type: 'update-optional-exit-response',
      deerEnergyJ: '1,000',
      wolfEnergyJ: '100',
    })

    expect(updated.stage).toBe('results')
    expect(updated.revisionCount).toBe(2)
    expect(updated.result?.status).toBe('mission-complete')
    expect(updated.result?.optionalExitResponse).toEqual({
      deerEnergyJ: '1,000',
      wolfEnergyJ: '100',
      attempted: true,
    })
  })
})
