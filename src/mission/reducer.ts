import { createFieldworkResult, evaluateMission } from './evaluation'
import { FIRST_MISSION } from './firstMission'
import { foodWebEdgeKey, sameFoodWebEdge, uniqueFoodWebEdges } from './foodWeb'
import { createAnonymousSessionId } from './session'
import { validateCerStructure } from './cerValidation'
import type {
  CerResponse,
  FoodWebEdge,
  MissionDefinition,
  MissionState,
  ObservationRecord,
  OrganismRole,
  StageGate,
} from './types'

export type MissionAction =
  | { type: 'start' }
  | { type: 'visit-zone'; zoneId: string }
  | { type: 'inspect-vignette'; vignetteId: string }
  | { type: 'record-observation'; observation: ObservationRecord }
  | { type: 'remove-observation'; observationId: string }
  | { type: 'continue' }
  | { type: 'return-to-observe' }
  | { type: 'return-to-connect' }
  | { type: 'add-edge'; edge: FoodWebEdge }
  | { type: 'remove-edge'; edge: FoodWebEdge }
  | { type: 'undo-edge' }
  | { type: 'assign-role'; organismId: string; role: OrganismRole }
  | { type: 'clear-role'; organismId: string }
  | { type: 'select-claim-pathway'; pathwayId: string }
  | { type: 'update-cer'; cer: Partial<CerResponse> }
  | {
      type: 'update-optional-exit-response'
      deerEnergyJ: string
      wolfEnergyJ: string
    }
  | { type: 'submit' }
  | { type: 'reset'; sessionId?: string }

export type CreateInitialMissionStateOptions = {
  mission?: MissionDefinition
  sessionId?: string
}

export const createInitialMissionState = (
  options: CreateInitialMissionStateOptions = {},
): MissionState => {
  const mission = options.mission ?? FIRST_MISSION

  return {
    schemaVersion: 2,
    sessionId: options.sessionId ?? createAnonymousSessionId(),
    missionId: mission.id,
    stage: 'briefing',
    activeZoneId: null,
    visitedZoneIds: [],
    inspectedVignetteIds: [],
    observations: [],
    foodWebEdges: [],
    roleAssignments: {},
    selectedClaimPathwayId: null,
    cer: {
      claim: '',
      evidenceObservationIds: [],
      reasoning: '',
    },
    optionalExitResponse: null,
    submissionCount: 0,
    revisionCount: 0,
    lastEvaluation: null,
    result: null,
  }
}

export const getObservationGate = (
  state: MissionState,
  mission: MissionDefinition = FIRST_MISSION,
): StageGate => {
  const recordedVignettes = new Set(
    state.observations.map((observation) => observation.vignetteId),
  )
  const remainingCount = mission.evidence.filter(
    (evidence) => !recordedVignettes.has(evidence.vignetteId),
  ).length

  return {
    canContinue: remainingCount === 0,
    remainingCount,
    message:
      remainingCount === 0
        ? 'All evidence stops are recorded. Continue to the food web.'
        : `Record ${remainingCount} more evidence ${remainingCount === 1 ? 'stop' : 'stops'}.`,
  }
}

export const getConnectGate = (
  state: MissionState,
  mission: MissionDefinition = FIRST_MISSION,
): StageGate => {
  const attemptedEdges = uniqueFoodWebEdges(state.foodWebEdges).length
  const edgeRemaining = Math.max(
    0,
    mission.expectedFoodWebEdges.length - attemptedEdges,
  )
  const roleRemaining = mission.organisms.filter(
    (organism) => !state.roleAssignments[organism.id],
  ).length
  const remainingCount = edgeRemaining + roleRemaining

  return {
    canContinue: remainingCount === 0,
    remainingCount,
    message:
      remainingCount === 0
        ? 'All arrows and role labels have an answer. Continue to your explanation.'
        : `Complete ${edgeRemaining} more ${edgeRemaining === 1 ? 'arrow' : 'arrows'} and ${roleRemaining} more role ${roleRemaining === 1 ? 'label' : 'labels'}.`,
  }
}

export const getExplainGate = (
  state: MissionState,
  mission: MissionDefinition = FIRST_MISSION,
): StageGate => {
  const pathway = mission.claimPathways.find(
    (item) => item.id === state.selectedClaimPathwayId,
  )
  let remainingCount = 0

  if (!pathway) {
    remainingCount += 1
  }
  const structure = pathway
    ? validateCerStructure(state.cer, pathway, mission)
    : null
  if (!structure?.claim.valid) {
    remainingCount += 1
  }
  if (new Set(state.cer.evidenceObservationIds).size !== 2) {
    remainingCount += 1
  }
  if (!structure?.reasoning.valid) {
    remainingCount += 1
  }

  return {
    canContinue: remainingCount === 0,
    remainingCount,
    message:
      remainingCount === 0
        ? 'Your CER has all required parts and is ready for feedback.'
        : `Complete ${remainingCount} more CER ${remainingCount === 1 ? 'part' : 'parts'}.`,
  }
}

export const getStageGate = (
  state: MissionState,
  mission: MissionDefinition = FIRST_MISSION,
): StageGate => {
  if (state.stage === 'briefing') {
    return {
      canContinue: true,
      remainingCount: 0,
      message: 'Begin at the meadow field station.',
    }
  }
  if (state.stage === 'observe') {
    return getObservationGate(state, mission)
  }
  if (state.stage === 'connect') {
    return getConnectGate(state, mission)
  }
  if (state.stage === 'explain') {
    return getExplainGate(state, mission)
  }
  return {
    canContinue: false,
    remainingCount: 0,
    message: 'Mission complete.',
  }
}

const withNoCurrentResult = (state: MissionState): MissionState => ({
  ...state,
  result: null,
})

const recordObservation = (
  state: MissionState,
  observation: ObservationRecord,
  mission: MissionDefinition,
): MissionState => {
  const definition = mission.evidence.find(
    (item) => item.vignetteId === observation.vignetteId,
  )
  const canonicalSelectedTokenIds = definition?.tokenSlots.flatMap((slot) => {
    const selectedOption = slot.options.find((option) =>
      observation.selectedTokenIds.includes(option.id),
    )
    return selectedOption ? [selectedOption.id] : []
  }) ?? []
  if (
    !definition ||
    observation.id.trim().length === 0 ||
    !state.inspectedVignetteIds.includes(definition.vignetteId) ||
    observation.selectedTokenIds.length !== definition.tokenSlots.length ||
    canonicalSelectedTokenIds.length !== definition.tokenSlots.length
  ) {
    return state
  }

  const existing = state.observations.find(
    (item) => item.vignetteId === definition.vignetteId,
  )
  const normalizedObservation: ObservationRecord = {
    id: existing?.id ?? observation.id,
    vignetteId: definition.vignetteId,
    subjectId: definition.subjectId,
    zoneId: definition.zoneId,
    kind: definition.kind,
    selectedTokenIds: canonicalSelectedTokenIds,
    recordedAtMs: observation.recordedAtMs,
    ...(definition.resourceId ? { resourceId: definition.resourceId } : {}),
    ...(observation.studentNote?.trim()
      ? { studentNote: observation.studentNote.trim() }
      : {}),
  }
  const observations = existing
    ? state.observations.map((item) =>
        item.vignetteId === definition.vignetteId
          ? normalizedObservation
          : item,
      )
    : [...state.observations, normalizedObservation]

  return withNoCurrentResult({
    ...state,
    observations,
    visitedZoneIds: state.visitedZoneIds.includes(definition.zoneId)
      ? state.visitedZoneIds
      : [...state.visitedZoneIds, definition.zoneId],
  })
}

export const reduceMissionState = (
  state: MissionState,
  action: MissionAction,
  mission: MissionDefinition = FIRST_MISSION,
): MissionState => {
  if (state.missionId !== mission.id && action.type !== 'reset') {
    return state
  }

  switch (action.type) {
    case 'start': {
      if (state.stage !== 'briefing') {
        return state
      }
      const firstZoneId = mission.zones[0]?.id ?? null
      return {
        ...state,
        stage: 'observe',
        activeZoneId: firstZoneId,
        visitedZoneIds: firstZoneId ? [firstZoneId] : [],
      }
    }
    case 'visit-zone': {
      if (!mission.zones.some((zone) => zone.id === action.zoneId)) {
        return state
      }
      return {
        ...state,
        activeZoneId: action.zoneId,
        visitedZoneIds: state.visitedZoneIds.includes(action.zoneId)
          ? state.visitedZoneIds
          : [...state.visitedZoneIds, action.zoneId],
      }
    }
    case 'inspect-vignette': {
      if (
        !mission.evidence.some(
          (evidence) => evidence.vignetteId === action.vignetteId,
        ) ||
        state.inspectedVignetteIds.includes(action.vignetteId)
      ) {
        return state
      }
      return {
        ...state,
        inspectedVignetteIds: [
          ...state.inspectedVignetteIds,
          action.vignetteId,
        ],
      }
    }
    case 'record-observation':
      return recordObservation(state, action.observation, mission)
    case 'remove-observation': {
      if (!state.observations.some((item) => item.id === action.observationId)) {
        return state
      }
      return withNoCurrentResult({
        ...state,
        observations: state.observations.filter(
          (item) => item.id !== action.observationId,
        ),
        cer: {
          ...state.cer,
          evidenceObservationIds: state.cer.evidenceObservationIds.filter(
            (id) => id !== action.observationId,
          ),
        },
      })
    }
    case 'continue': {
      if (state.stage === 'briefing') {
        return reduceMissionState(state, { type: 'start' }, mission)
      }
      if (state.stage === 'observe' && getObservationGate(state, mission).canContinue) {
        return { ...state, stage: 'connect' }
      }
      if (state.stage === 'connect' && getConnectGate(state, mission).canContinue) {
        return { ...state, stage: 'explain' }
      }
      return state
    }
    case 'return-to-observe':
      return { ...state, stage: 'observe', result: null }
    case 'return-to-connect':
      return { ...state, stage: 'connect', result: null }
    case 'add-edge': {
      const organismIds = new Set(mission.organisms.map((organism) => organism.id))
      if (
        action.edge.fromId === action.edge.toId ||
        !organismIds.has(action.edge.fromId) ||
        !organismIds.has(action.edge.toId) ||
        state.foodWebEdges.some((edge) => sameFoodWebEdge(edge, action.edge))
      ) {
        return state
      }
      return withNoCurrentResult({
        ...state,
        foodWebEdges: [...state.foodWebEdges, { ...action.edge }],
      })
    }
    case 'remove-edge':
      return withNoCurrentResult({
        ...state,
        foodWebEdges: state.foodWebEdges.filter(
          (edge) => !sameFoodWebEdge(edge, action.edge),
        ),
      })
    case 'undo-edge':
      return withNoCurrentResult({
        ...state,
        foodWebEdges: state.foodWebEdges.slice(0, -1),
      })
    case 'assign-role': {
      if (
        !mission.organisms.some((organism) => organism.id === action.organismId)
      ) {
        return state
      }
      return withNoCurrentResult({
        ...state,
        roleAssignments: {
          ...state.roleAssignments,
          [action.organismId]: action.role,
        },
      })
    }
    case 'clear-role': {
      const roleAssignments = { ...state.roleAssignments }
      delete roleAssignments[action.organismId]
      return withNoCurrentResult({ ...state, roleAssignments })
    }
    case 'select-claim-pathway': {
      const pathway = mission.claimPathways.find(
        (item) => item.id === action.pathwayId,
      )
      if (!pathway) {
        return state
      }
      const previousPathway = mission.claimPathways.find(
        (item) => item.id === state.selectedClaimPathwayId,
      )
      const shouldUseStarter =
        state.cer.claim.trim().length === 0 ||
        state.cer.claim === previousPathway?.claimStarter

      return withNoCurrentResult({
        ...state,
        selectedClaimPathwayId: pathway.id,
        cer: {
          ...state.cer,
          claim: shouldUseStarter ? pathway.claimStarter : state.cer.claim,
          evidenceObservationIds: [],
        },
      })
    }
    case 'update-cer': {
      const evidenceObservationIds = action.cer.evidenceObservationIds
        ? [...new Set(action.cer.evidenceObservationIds)].slice(0, 2)
        : state.cer.evidenceObservationIds
      return withNoCurrentResult({
        ...state,
        cer: {
          claim: action.cer.claim ?? state.cer.claim,
          evidenceObservationIds,
          reasoning: action.cer.reasoning ?? state.cer.reasoning,
        },
      })
    }
    case 'update-optional-exit-response':
      {
        const optionalExitResponse = {
          deerEnergyJ: action.deerEnergyJ,
          wolfEnergyJ: action.wolfEnergyJ,
          attempted: true as const,
        }
        return {
        ...state,
          optionalExitResponse,
          result: state.result
            ? { ...state.result, optionalExitResponse }
            : null,
        }
      }
    case 'submit': {
      const revisionCount =
        state.submissionCount > 0
          ? state.revisionCount + 1
          : state.revisionCount
      const submittedState: MissionState = {
        ...state,
        submissionCount: state.submissionCount + 1,
        revisionCount,
      }
      const lastEvaluation = evaluateMission(submittedState, mission)
      const result = createFieldworkResult(submittedState, lastEvaluation)

      return {
        ...submittedState,
        stage:
          lastEvaluation.status === 'mission-complete'
            ? 'results'
            : 'explain',
        lastEvaluation,
        result,
      }
    }
    case 'reset':
      return createInitialMissionState({
        mission,
        sessionId: action.sessionId ?? createAnonymousSessionId(),
      })
  }
}

export const missionReducer = (
  state: MissionState,
  action: MissionAction,
): MissionState => reduceMissionState(state, action, FIRST_MISSION)

export const hasFoodWebEdge = (
  state: MissionState,
  edge: FoodWebEdge,
): boolean =>
  state.foodWebEdges.some(
    (candidate) => foodWebEdgeKey(candidate) === foodWebEdgeKey(edge),
  )
