export const ORGANISM_ROLES = [
  'producer',
  'primary-consumer',
  'secondary-consumer',
] as const

export type OrganismRole = (typeof ORGANISM_ROLES)[number]

export const MISSION_STAGES = [
  'briefing',
  'observe',
  'connect',
  'explain',
  'results',
] as const

export type MissionStage = (typeof MISSION_STAGES)[number]

export const FIELDWORK_STATUSES = [
  'incomplete',
  'needs-revision',
  'mission-complete',
] as const

export type FieldworkStatus = (typeof FIELDWORK_STATUSES)[number]
export type ObservationKind = 'behavior' | 'field-sign'

export type ObservationRecord = {
  id: string
  vignetteId: string
  subjectId: string
  zoneId: string
  kind: ObservationKind
  resourceId?: string
  /** One raw-evidence token per definition slot, stored in slot order. */
  selectedTokenIds: string[]
  studentNote?: string
  recordedAtMs: number
}

export type FoodWebEdge = {
  fromId: string
  toId: string
}

export type CerResponse = {
  claim: string
  evidenceObservationIds: string[]
  reasoning: string
}

export type OptionalExitResponse = {
  deerEnergyJ: string
  wolfEnergyJ: string
  attempted: true
}

export type FieldworkResult = {
  schemaVersion: 2
  sessionId: string
  missionId: string
  status: FieldworkStatus
  observations: ObservationRecord[]
  foodWebEdges: FoodWebEdge[]
  roleAssignments: Record<string, OrganismRole>
  selectedClaimPathwayId: string | null
  cer: CerResponse
  revisionCount: number
  teacherReviewRequired: true
  optionalExitResponse?: OptionalExitResponse
}

export type ZoneDefinition = {
  id: string
  displayName: string
  shortDescription: string
  fieldNote: string
}

export type OrganismAnimations = {
  idle: 'Idle'
  walk: 'Walk'
  eat: 'Eating'
}

export type OrganismDefinition = {
  id: string
  displayName: string
  roleInMission: OrganismRole
  zoneIds: string[]
  modelPath?: string
  animations?: OrganismAnimations
}

export type EvidenceTokenOption = {
  id: string
  label: string
}

export type EvidenceTokenSlot = {
  id: string
  prompt: string
  options: EvidenceTokenOption[]
}

export type EvidenceDefinition = {
  id: string
  vignetteId: string
  title: string
  zoneId: string
  subjectId: string
  resourceId?: string
  kind: ObservationKind
  sceneCue: string
  fallbackText: string
  prompt: string
  tokenSlots: EvidenceTokenSlot[]
  expectedTokenIds: string[]
  /** Shown only after a complete token record has been committed. */
  inferenceText: string
}

export type ClaimPathwayDefinition = {
  id: string
  title: string
  organismIds: string[]
  edgeKeys: string[]
  evidenceVignetteIds: string[]
  claimStarter: string
}

export type VocabularyEntry = {
  term: string
  studentFriendlyDefinition: string
}

export type EnergyPrimer = {
  steps: string[]
  explanation: string
  abioticContext: string
}

export type OptionalExitItem = {
  id: string
  queryParameter: 'exit'
  prompt: string
  deerExpectedEnergyJ: number
  wolfExpectedEnergyJ: number
  explanation: string
}

export type FeedbackCopy = {
  observationsIncomplete: string
  observationsRevise: string
  foodWebIncomplete: string
  foodWebRevise: string
  rolesIncomplete: string
  rolesRevise: string
  claimIncomplete: string
  claimRevise: string
  evidenceIncomplete: string
  evidenceRevise: string
  reasoningIncomplete: string
  reasoningRevise: string
  complete: string
  teacherReview: string
}

export type MissionDefinition = {
  schemaVersion: 2
  id: string
  title: string
  siteName: string
  durationMinutes: readonly [number, number]
  missionPrompt: string
  temporalContext: string
  privacyNotice: string
  directions: string[]
  zones: ZoneDefinition[]
  organisms: OrganismDefinition[]
  evidence: EvidenceDefinition[]
  expectedFoodWebEdges: FoodWebEdge[]
  expectedRoles: Record<string, OrganismRole>
  claimPathways: ClaimPathwayDefinition[]
  energyPrimer: EnergyPrimer
  vocabulary: VocabularyEntry[]
  optionalExitItem: OptionalExitItem
  feedback: FeedbackCopy
}

export type EvaluationCriterionId =
  | 'observations'
  | 'food-web'
  | 'roles'
  | 'claim'
  | 'evidence'
  | 'reasoning'

export type EvaluationCriterionState = 'complete' | 'incomplete' | 'revise'

export type EvaluationCriterion = {
  id: EvaluationCriterionId
  label: string
  state: EvaluationCriterionState
  message: string
}

export type MissionEvaluation = {
  status: FieldworkStatus
  criteria: EvaluationCriterion[]
  teacherReviewRequired: true
  summary: string
}

export type MissionState = {
  schemaVersion: 2
  sessionId: string
  missionId: string
  stage: MissionStage
  activeZoneId: string | null
  visitedZoneIds: string[]
  inspectedVignetteIds: string[]
  observations: ObservationRecord[]
  foodWebEdges: FoodWebEdge[]
  roleAssignments: Partial<Record<string, OrganismRole>>
  selectedClaimPathwayId: string | null
  cer: CerResponse
  optionalExitResponse: OptionalExitResponse | null
  submissionCount: number
  revisionCount: number
  lastEvaluation: MissionEvaluation | null
  result: FieldworkResult | null
}

export type StageGate = {
  canContinue: boolean
  remainingCount: number
  message: string
}

export interface SceneController {
  goToZone(zoneId: string): void
  focusAnimal(animalId: string): void
  replayVignette(vignetteId: string): void
  dispose(): void
}
