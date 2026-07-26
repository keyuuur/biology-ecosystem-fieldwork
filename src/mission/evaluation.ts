import { FIRST_MISSION } from './firstMission'
import { foodWebEdgeKey } from './foodWeb'
import { validateCerStructure } from './cerValidation'
import type {
  EvaluationCriterion,
  EvaluationCriterionState,
  FieldworkResult,
  FieldworkStatus,
  MissionDefinition,
  MissionEvaluation,
  MissionState,
  ObservationRecord,
  OrganismRole,
} from './types'

const criterion = (
  id: EvaluationCriterion['id'],
  label: string,
  state: EvaluationCriterionState,
  message: string,
): EvaluationCriterion => ({ id, label, state, message })

const observationMatchesDefinition = (
  observation: ObservationRecord,
  mission: MissionDefinition,
): boolean => {
  const definition = mission.evidence.find(
    (item) => item.vignetteId === observation.vignetteId,
  )
  if (!definition) {
    return false
  }

  return (
    observation.subjectId === definition.subjectId &&
    observation.zoneId === definition.zoneId &&
    observation.kind === definition.kind &&
    observation.resourceId === definition.resourceId &&
    observation.selectedTokenIds.length === definition.expectedTokenIds.length &&
    definition.expectedTokenIds.every((tokenId) =>
      observation.selectedTokenIds.includes(tokenId),
    )
  )
}

const evaluateObservations = (
  state: MissionState,
  mission: MissionDefinition,
): EvaluationCriterion => {
  const vignetteCounts = new Map<string, number>()
  state.observations.forEach((observation) => {
    vignetteCounts.set(
      observation.vignetteId,
      (vignetteCounts.get(observation.vignetteId) ?? 0) + 1,
    )
  })

  const hasDuplicate = [...vignetteCounts.values()].some((count) => count > 1)
  const invalidRecords = state.observations.filter(
    (observation) =>
      !state.inspectedVignetteIds.includes(observation.vignetteId) ||
      !observationMatchesDefinition(observation, mission),
  )
  const missingCount = mission.evidence.filter(
    (definition) => !vignetteCounts.has(definition.vignetteId),
  ).length

  if (hasDuplicate || invalidRecords.length > 0) {
    const invalidDefinition = mission.evidence.find((definition) =>
      invalidRecords.some(
        (observation) => observation.vignetteId === definition.vignetteId,
      ),
    )
    const invalidZone = invalidDefinition
      ? mission.zones.find((zone) => zone.id === invalidDefinition.zoneId)
      : undefined
    return criterion(
      'observations',
      'Field observations',
      'revise',
      invalidDefinition
        ? `Revise ${invalidDefinition.title} at ${invalidZone?.displayName ?? 'its station'}. Reinspect the scene and update the recorded details.`
        : mission.feedback.observationsRevise,
    )
  }
  if (missingCount > 0) {
    return criterion(
      'observations',
      'Field observations',
      'incomplete',
      `${mission.feedback.observationsIncomplete} ${missingCount} remaining.`,
    )
  }
  return criterion(
    'observations',
    'Field observations',
    'complete',
    'All four field observations are recorded.',
  )
}

const evaluateFoodWeb = (
  state: MissionState,
  mission: MissionDefinition,
): EvaluationCriterion => {
  const expectedKeys = new Set(mission.expectedFoodWebEdges.map(foodWebEdgeKey))
  const submittedKeys = state.foodWebEdges.map(foodWebEdgeKey)
  const uniqueSubmittedKeys = new Set(submittedKeys)
  const hasDuplicate = uniqueSubmittedKeys.size !== submittedKeys.length
  const unexpectedKeys = [...uniqueSubmittedKeys].filter(
    (edgeKey) => !expectedKeys.has(edgeKey),
  )
  const missingKeys = [...expectedKeys].filter(
    (edgeKey) => !uniqueSubmittedKeys.has(edgeKey),
  )

  if (hasDuplicate || unexpectedKeys.length > 0) {
    return criterion(
      'food-web',
      'Food-web arrows',
      'revise',
      mission.feedback.foodWebRevise,
    )
  }
  if (missingKeys.length > 0) {
    return criterion(
      'food-web',
      'Food-web arrows',
      'incomplete',
      `${mission.feedback.foodWebIncomplete} ${missingKeys.length} remaining.`,
    )
  }
  return criterion(
    'food-web',
    'Food-web arrows',
    'complete',
    'All arrows point from a food source to its consumer.',
  )
}

const evaluateRoles = (
  state: MissionState,
  mission: MissionDefinition,
): EvaluationCriterion => {
  const expectedEntries = Object.entries(mission.expectedRoles)
  const missingCount = expectedEntries.filter(
    ([organismId]) => !state.roleAssignments[organismId],
  ).length
  const wrongCount = expectedEntries.filter(
    ([organismId, role]) =>
      state.roleAssignments[organismId] !== undefined &&
      state.roleAssignments[organismId] !== role,
  ).length

  if (wrongCount > 0) {
    return criterion(
      'roles',
      'Roles in this mission',
      'revise',
      mission.feedback.rolesRevise,
    )
  }
  if (missingCount > 0) {
    return criterion(
      'roles',
      'Roles in this mission',
      'incomplete',
      `${mission.feedback.rolesIncomplete} ${missingCount} remaining.`,
    )
  }
  return criterion(
    'roles',
    'Roles in this mission',
    'complete',
    'All five role-in-this-mission labels are complete.',
  )
}

const evaluateClaim = (
  state: MissionState,
  mission: MissionDefinition,
): EvaluationCriterion => {
  if (!state.selectedClaimPathwayId || state.cer.claim.trim().length === 0) {
    return criterion(
      'claim',
      'Claim',
      'incomplete',
      mission.feedback.claimIncomplete,
    )
  }

  const pathway = mission.claimPathways.find(
    (item) => item.id === state.selectedClaimPathwayId,
  )
  if (!pathway) {
    return criterion(
      'claim',
      'Claim',
      'revise',
      mission.feedback.claimRevise,
    )
  }

  if (state.cer.claim.trim() === pathway.claimStarter.trim()) {
    return criterion(
      'claim',
      'Claim',
      'incomplete',
      'Complete the claim starter in your own words.',
    )
  }

  const structure = validateCerStructure(state.cer, pathway, mission)
  if (!structure.claim.valid) {
    return criterion(
      'claim',
      'Claim',
      'revise',
      mission.feedback.claimRevise,
    )
  }

  return criterion(
    'claim',
    'Claim',
    'complete',
    'Your claim names a selected energy pathway.',
  )
}

const evaluateEvidence = (
  state: MissionState,
  mission: MissionDefinition,
): EvaluationCriterion => {
  if (state.cer.evidenceObservationIds.length < 2) {
    return criterion(
      'evidence',
      'Evidence',
      'incomplete',
      mission.feedback.evidenceIncomplete,
    )
  }

  const pathway = mission.claimPathways.find(
    (item) => item.id === state.selectedClaimPathwayId,
  )
  if (!pathway) {
    return criterion(
      'evidence',
      'Evidence',
      'revise',
      mission.feedback.evidenceRevise,
    )
  }

  const selectedIds = state.cer.evidenceObservationIds
  const selectedRecords = selectedIds.map((observationId) =>
    state.observations.find((observation) => observation.id === observationId),
  )
  const uniqueSelectedIds = new Set(selectedIds)
  const allRelevant = selectedRecords.every(
    (observation) =>
      observation !== undefined &&
      pathway.evidenceVignetteIds.includes(observation.vignetteId),
  )

  if (
    selectedIds.length !== 2 ||
    uniqueSelectedIds.size !== 2 ||
    !allRelevant
  ) {
    return criterion(
      'evidence',
      'Evidence',
      'revise',
      mission.feedback.evidenceRevise,
    )
  }

  return criterion(
    'evidence',
    'Evidence',
    'complete',
    'Both evidence cards belong to the selected pathway.',
  )
}

const evaluateReasoning = (
  state: MissionState,
  mission: MissionDefinition,
): EvaluationCriterion => {
  if (state.cer.reasoning.trim().length === 0) {
    return criterion(
      'reasoning',
      'Reasoning structure',
      'incomplete',
      mission.feedback.reasoningIncomplete,
    )
  }

  const pathway = mission.claimPathways.find(
    (item) => item.id === state.selectedClaimPathwayId,
  )
  if (!pathway || !validateCerStructure(state.cer, pathway, mission).reasoning.valid) {
    return criterion(
      'reasoning',
      'Reasoning structure',
      'revise',
      mission.feedback.reasoningRevise,
    )
  }

  return criterion(
    'reasoning',
    'Reasoning structure',
    'complete',
    `Your reasoning has the required pathway, energy, feeding, and sentence structure. ${mission.feedback.teacherReview}`,
  )
}

const statusFromCriteria = (
  criteria: EvaluationCriterion[],
): FieldworkStatus => {
  if (criteria.some((item) => item.state === 'revise')) {
    return 'needs-revision'
  }
  if (criteria.some((item) => item.state === 'incomplete')) {
    return 'incomplete'
  }
  return 'mission-complete'
}

export const evaluateMission = (
  state: MissionState,
  mission: MissionDefinition = FIRST_MISSION,
): MissionEvaluation => {
  const criteria = [
    evaluateObservations(state, mission),
    evaluateFoodWeb(state, mission),
    evaluateRoles(state, mission),
    evaluateClaim(state, mission),
    evaluateEvidence(state, mission),
    evaluateReasoning(state, mission),
  ]
  const status = statusFromCriteria(criteria)

  return {
    status,
    criteria,
    teacherReviewRequired: true,
    summary:
      status === 'mission-complete'
        ? `${mission.feedback.complete} ${mission.feedback.teacherReview}`
        : 'Use the criterion feedback below, revise your work, and submit again.',
  }
}

export const createFieldworkResult = (
  state: MissionState,
  evaluation: MissionEvaluation = evaluateMission(state),
): FieldworkResult => {
  const roleAssignments = Object.fromEntries(
    Object.entries(state.roleAssignments).filter(
      (entry): entry is [string, OrganismRole] => entry[1] !== undefined,
    ),
  )

  return {
    schemaVersion: 2,
    sessionId: state.sessionId,
    missionId: state.missionId,
    status: evaluation.status,
    observations: state.observations.map((observation) => ({ ...observation })),
    foodWebEdges: state.foodWebEdges.map((edge) => ({ ...edge })),
    roleAssignments,
    selectedClaimPathwayId: state.selectedClaimPathwayId,
    cer: {
      ...state.cer,
      evidenceObservationIds: [...state.cer.evidenceObservationIds],
    },
    revisionCount: state.revisionCount,
    teacherReviewRequired: true,
    ...(state.optionalExitResponse?.attempted
      ? { optionalExitResponse: { ...state.optionalExitResponse } }
      : {}),
  }
}
