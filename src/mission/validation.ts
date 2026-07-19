import { foodWebEdgeKey } from './foodWeb'
import type { MissionDefinition } from './types'

export type MissionValidationIssue = {
  path: string
  message: string
}

export type MissionValidationResult = {
  valid: boolean
  issues: MissionValidationIssue[]
}

const addDuplicateIssues = (
  values: string[],
  path: string,
  issues: MissionValidationIssue[],
): void => {
  const seen = new Set<string>()
  values.forEach((value) => {
    if (seen.has(value)) {
      issues.push({ path, message: `Duplicate id: ${value}` })
    }
    seen.add(value)
  })
}

const addMissingTextIssue = (
  value: string,
  path: string,
  issues: MissionValidationIssue[],
): void => {
  if (value.trim().length === 0) {
    issues.push({ path, message: 'Text is required.' })
  }
}

export const validateMissionDefinition = (
  mission: MissionDefinition,
): MissionValidationResult => {
  const issues: MissionValidationIssue[] = []
  const zoneIds = new Set(mission.zones.map((zone) => zone.id))
  const organismIds = new Set(mission.organisms.map((organism) => organism.id))
  const evidenceIds = new Set(mission.evidence.map((evidence) => evidence.id))
  const vignetteIds = new Set(mission.evidence.map((evidence) => evidence.vignetteId))
  const expectedEdgeKeys = new Set(
    mission.expectedFoodWebEdges.map(foodWebEdgeKey),
  )

  if (mission.schemaVersion !== 2) {
    issues.push({ path: 'schemaVersion', message: 'Only mission schema version 2 is supported.' })
  }

  addMissingTextIssue(mission.id, 'id', issues)
  addMissingTextIssue(mission.title, 'title', issues)
  addMissingTextIssue(mission.missionPrompt, 'missionPrompt', issues)
  addMissingTextIssue(mission.temporalContext, 'temporalContext', issues)
  addMissingTextIssue(mission.privacyNotice, 'privacyNotice', issues)

  if (
    mission.durationMinutes[0] <= 0 ||
    mission.durationMinutes[1] < mission.durationMinutes[0]
  ) {
    issues.push({
      path: 'durationMinutes',
      message: 'Duration must be a positive minimum-to-maximum range.',
    })
  }

  addDuplicateIssues(
    mission.zones.map((zone) => zone.id),
    'zones',
    issues,
  )
  addDuplicateIssues(
    mission.organisms.map((organism) => organism.id),
    'organisms',
    issues,
  )
  addDuplicateIssues(
    mission.evidence.map((evidence) => evidence.id),
    'evidence',
    issues,
  )
  addDuplicateIssues(
    mission.evidence.map((evidence) => evidence.vignetteId),
    'evidence.vignetteId',
    issues,
  )
  addDuplicateIssues(
    mission.claimPathways.map((pathway) => pathway.id),
    'claimPathways',
    issues,
  )
  addDuplicateIssues(
    mission.vocabulary.map((entry) => entry.term.toLowerCase()),
    'vocabulary',
    issues,
  )

  mission.organisms.forEach((organism, index) => {
    if (organism.zoneIds.length === 0) {
      issues.push({
        path: `organisms[${index}].zoneIds`,
        message: 'Each organism needs at least one field-site zone.',
      })
    }
    organism.zoneIds.forEach((zoneId) => {
      if (!zoneIds.has(zoneId)) {
        issues.push({
          path: `organisms[${index}].zoneIds`,
          message: `Unknown zone: ${zoneId}`,
        })
      }
    })
    if (organism.modelPath && !organism.animations) {
      issues.push({
        path: `organisms[${index}].animations`,
        message: 'An animated model needs Idle, Walk, and Eating mappings.',
      })
    }
  })

  mission.evidence.forEach((evidence, index) => {
    if (!zoneIds.has(evidence.zoneId)) {
      issues.push({
        path: `evidence[${index}].zoneId`,
        message: `Unknown zone: ${evidence.zoneId}`,
      })
    }
    if (!organismIds.has(evidence.subjectId)) {
      issues.push({
        path: `evidence[${index}].subjectId`,
        message: `Unknown organism: ${evidence.subjectId}`,
      })
    }
    if (evidence.resourceId && !organismIds.has(evidence.resourceId)) {
      issues.push({
        path: `evidence[${index}].resourceId`,
        message: `Unknown food source: ${evidence.resourceId}`,
      })
    }
    if (evidence.resourceId) {
      const evidenceEdgeKey = foodWebEdgeKey({
        fromId: evidence.resourceId,
        toId: evidence.subjectId,
      })
      if (!expectedEdgeKeys.has(evidenceEdgeKey)) {
        issues.push({
          path: `evidence[${index}]`,
          message: `Evidence relationship is not in the expected food web: ${evidenceEdgeKey}`,
        })
      }
    }
    if (evidence.tokenSlots.length === 0) {
      issues.push({
        path: `evidence[${index}].tokenSlots`,
        message: 'Each evidence stop needs at least one token slot.',
      })
    }
    addDuplicateIssues(
      evidence.tokenSlots.map((slot) => slot.id),
      `evidence[${index}].tokenSlots`,
      issues,
    )
    const allOptionIds = evidence.tokenSlots.flatMap((slot) =>
      slot.options.map((option) => option.id),
    )
    addDuplicateIssues(
      allOptionIds,
      `evidence[${index}].tokenSlots.options`,
      issues,
    )
    evidence.tokenSlots.forEach((slot, slotIndex) => {
      if (slot.options.length < 2) {
        issues.push({
          path: `evidence[${index}].tokenSlots[${slotIndex}].options`,
          message: 'Each evidence token slot needs at least two options.',
        })
      }
      addMissingTextIssue(
        slot.prompt,
        `evidence[${index}].tokenSlots[${slotIndex}].prompt`,
        issues,
      )
    })
    if (evidence.expectedTokenIds.length !== evidence.tokenSlots.length) {
      issues.push({
        path: `evidence[${index}].expectedTokenIds`,
        message: 'Expected tokens must provide exactly one token per slot.',
      })
    }
    evidence.expectedTokenIds.forEach((tokenId, slotIndex) => {
      if (
        !evidence.tokenSlots[slotIndex]?.options.some(
          (option) => option.id === tokenId,
        )
      ) {
        issues.push({
          path: `evidence[${index}].expectedTokenIds[${slotIndex}]`,
          message: 'Expected token must belong to the matching token slot.',
        })
      }
    })
    addMissingTextIssue(
      evidence.inferenceText,
      `evidence[${index}].inferenceText`,
      issues,
    )
  })

  addDuplicateIssues(
    mission.expectedFoodWebEdges.map(foodWebEdgeKey),
    'expectedFoodWebEdges',
    issues,
  )

  const roleRank = {
    producer: 0,
    'primary-consumer': 1,
    'secondary-consumer': 2,
  } as const

  mission.expectedFoodWebEdges.forEach((edge, index) => {
    if (!organismIds.has(edge.fromId)) {
      issues.push({
        path: `expectedFoodWebEdges[${index}].fromId`,
        message: `Unknown food source: ${edge.fromId}`,
      })
    }
    if (!organismIds.has(edge.toId)) {
      issues.push({
        path: `expectedFoodWebEdges[${index}].toId`,
        message: `Unknown consumer: ${edge.toId}`,
      })
    }
    if (edge.fromId === edge.toId) {
      issues.push({
        path: `expectedFoodWebEdges[${index}]`,
        message: 'A food-web edge cannot connect an organism to itself.',
      })
    }
    const sourceRole = mission.expectedRoles[edge.fromId]
    const consumerRole = mission.expectedRoles[edge.toId]
    if (
      sourceRole &&
      consumerRole &&
      roleRank[sourceRole] >= roleRank[consumerRole]
    ) {
      issues.push({
        path: `expectedFoodWebEdges[${index}]`,
        message: 'Energy-flow edges must point from a food source to its consumer.',
      })
    }
  })

  mission.organisms.forEach((organism) => {
    const expectedRole = mission.expectedRoles[organism.id]
    if (!expectedRole) {
      issues.push({
        path: `expectedRoles.${organism.id}`,
        message: 'Every organism needs a role-in-this-mission label.',
      })
    } else if (expectedRole !== organism.roleInMission) {
      issues.push({
        path: `expectedRoles.${organism.id}`,
        message: 'Expected role must match the organism role-in-this-mission label.',
      })
    }
  })
  Object.keys(mission.expectedRoles).forEach((organismId) => {
    if (!organismIds.has(organismId)) {
      issues.push({
        path: `expectedRoles.${organismId}`,
        message: 'Role label references an unknown organism.',
      })
    }
  })

  mission.claimPathways.forEach((pathway, index) => {
    if (pathway.organismIds.length < 2) {
      issues.push({
        path: `claimPathways[${index}].organismIds`,
        message: 'A claim pathway needs at least two organisms.',
      })
    }
    pathway.organismIds.forEach((organismId) => {
      if (!organismIds.has(organismId)) {
        issues.push({
          path: `claimPathways[${index}].organismIds`,
          message: `Unknown organism: ${organismId}`,
        })
      }
    })
    pathway.edgeKeys.forEach((edgeKey) => {
      if (!expectedEdgeKeys.has(edgeKey)) {
        issues.push({
          path: `claimPathways[${index}].edgeKeys`,
          message: `Pathway references an unexpected food-web edge: ${edgeKey}`,
        })
      }
    })
    if (pathway.evidenceVignetteIds.length !== 2) {
      issues.push({
        path: `claimPathways[${index}].evidenceVignetteIds`,
        message: 'Each claim pathway needs exactly two evidence vignettes.',
      })
    }
    pathway.evidenceVignetteIds.forEach((vignetteId) => {
      if (!vignetteIds.has(vignetteId)) {
        issues.push({
          path: `claimPathways[${index}].evidenceVignetteIds`,
          message: `Unknown evidence vignette: ${vignetteId}`,
        })
      }
    })
    addMissingTextIssue(
      pathway.claimStarter,
      `claimPathways[${index}].claimStarter`,
      issues,
    )
  })

  if (evidenceIds.size === 0) {
    issues.push({ path: 'evidence', message: 'The mission needs evidence stops.' })
  }

  if (mission.energyPrimer.steps.length !== 4) {
    issues.push({
      path: 'energyPrimer.steps',
      message: 'The energy primer needs four ordered steps.',
    })
  }
  mission.energyPrimer.steps.forEach((step, index) =>
    addMissingTextIssue(step, `energyPrimer.steps[${index}]`, issues),
  )
  const expectedPrimerTerms = [
    /sunlight/i,
    /photosynthesis/i,
    /(glucose|biomass)/i,
    /(consumer|feeding)/i,
  ]
  expectedPrimerTerms.forEach((pattern, index) => {
    if (!pattern.test(mission.energyPrimer.steps[index] ?? '')) {
      issues.push({
        path: `energyPrimer.steps[${index}]`,
        message: 'Energy primer steps must stay in sunlight-to-consumer order.',
      })
    }
  })
  addMissingTextIssue(
    mission.energyPrimer.explanation,
    'energyPrimer.explanation',
    issues,
  )

  const vocabularyTerms = new Set(
    mission.vocabulary.map((entry) => entry.term.toLowerCase()),
  )
  const requiredVocabularyTerms = [
    'producer / autotroph',
    'consumer / heterotroph',
    'primary consumer / herbivore',
    'secondary consumer',
    'biomass',
    'abiotic factor',
  ]
  requiredVocabularyTerms.forEach((term) => {
    if (!vocabularyTerms.has(term)) {
      issues.push({
        path: 'vocabulary',
        message: `Missing curriculum vocabulary: ${term}`,
      })
    }
  })
  addMissingTextIssue(
    mission.energyPrimer.abioticContext,
    'energyPrimer.abioticContext',
    issues,
  )

  if (
    mission.optionalExitItem.deerExpectedEnergyJ !== 1000 ||
    mission.optionalExitItem.wolfExpectedEnergyJ !== 100
  ) {
    issues.push({
      path: 'optionalExitItem',
      message: 'The 10% transfer item must expect 1,000 J for deer and 100 J for wolf.',
    })
  }

  return { valid: issues.length === 0, issues }
}

export const assertValidMissionDefinition = (
  mission: MissionDefinition,
): void => {
  const result = validateMissionDefinition(mission)
  if (!result.valid) {
    const details = result.issues
      .map((issue) => `${issue.path}: ${issue.message}`)
      .join('\n')
    throw new Error(`Invalid mission definition:\n${details}`)
  }
}
