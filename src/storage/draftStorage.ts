import { createFieldworkResult, evaluateMission } from '../mission/evaluation'
import { FIRST_MISSION } from '../mission/firstMission'
import { createInitialMissionState } from '../mission/reducer'
import {
  MISSION_STAGES,
  ORGANISM_ROLES,
  type CerResponse,
  type FoodWebEdge,
  type MissionDefinition,
  type MissionStage,
  type MissionState,
  type ObservationRecord,
  type OptionalExitResponse,
  type OrganismRole,
} from '../mission/types'

export const DRAFT_SCHEMA_VERSION = 2 as const
export const DEFAULT_DRAFT_STORAGE_KEY = 'ecosystem-fieldwork:draft:v2'
export const LEGACY_DRAFT_STORAGE_KEY = 'ecosystem-fieldwork:draft:v1'
export const LEGACY_MISSION_ID = 'temperate-meadow-field-site-v1'

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export type DraftPersistence = 'local-storage' | 'memory'
export type DraftSaveResult = { persistence: DraftPersistence; warning: string | null }
export type DraftLoadResult = {
  state: MissionState | null
  persistence: DraftPersistence
  warning: string | null
  recoveredFromCorruption: boolean
  migratedFromLegacy: boolean
}
export type DraftClearResult = { cleared: boolean; warning: string | null }

export type MissionDraftData = {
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
  optionalExitResponse?: OptionalExitResponse
  submissionCount: number
  revisionCount: number
}

export type MissionDraftEnvelope = {
  schemaVersion: typeof DRAFT_SCHEMA_VERSION
  savedAtMs: number
  draft: MissionDraftData
}

export type DraftDecodeResult =
  | { ok: true; state: MissionState; savedAtMs: number }
  | { ok: false; error: string }

export type MissionDraftStore = {
  save(state: MissionState): DraftSaveResult
  load(): DraftLoadResult
  clear(): DraftClearResult
}

export type MissionDraftStoreOptions = {
  primaryStorage?: StorageLike | null
  memoryStorage?: StorageLike
  mission?: MissionDefinition
  key?: string
  legacyKey?: string | null
  now?: () => number
}

const MEMORY_ONLY_WARNING =
  'Browser storage is unavailable. This draft is stored only in memory and cannot be recovered after a refresh.'
const CORRUPT_DRAFT_WARNING =
  'The saved draft was unreadable and was ignored. You can continue with a new anonymous draft.'
export const LEGACY_MIGRATION_WARNING =
  'The evidence activity changed. Your food web and writing were recovered, but you need to inspect and record the field evidence again.'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string')
const isNonNegativeInteger = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0
const isMissionStage = (value: unknown): value is MissionStage =>
  typeof value === 'string' && (MISSION_STAGES as readonly string[]).includes(value)
const isOrganismRole = (value: unknown): value is OrganismRole =>
  typeof value === 'string' && (ORGANISM_ROLES as readonly string[]).includes(value)

const isObservationRecord = (value: unknown): value is ObservationRecord =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  typeof value.vignetteId === 'string' &&
  typeof value.subjectId === 'string' &&
  typeof value.zoneId === 'string' &&
  (value.kind === 'behavior' || value.kind === 'field-sign') &&
  (value.resourceId === undefined || typeof value.resourceId === 'string') &&
  isStringArray(value.selectedTokenIds) &&
  (value.studentNote === undefined || typeof value.studentNote === 'string') &&
  typeof value.recordedAtMs === 'number' &&
  Number.isFinite(value.recordedAtMs)

const isFoodWebEdge = (value: unknown): value is FoodWebEdge =>
  isRecord(value) && typeof value.fromId === 'string' && typeof value.toId === 'string'
const isCerResponse = (value: unknown): value is CerResponse =>
  isRecord(value) &&
  typeof value.claim === 'string' &&
  isStringArray(value.evidenceObservationIds) &&
  typeof value.reasoning === 'string'
const isRoleAssignments = (
  value: unknown,
): value is Partial<Record<string, OrganismRole>> =>
  isRecord(value) && Object.values(value).every(isOrganismRole)
const isOptionalExitResponse = (value: unknown): value is OptionalExitResponse =>
  isRecord(value) &&
  typeof value.deerEnergyJ === 'string' &&
  typeof value.wolfEnergyJ === 'string' &&
  value.attempted === true

const parseDraftData = (value: unknown): MissionDraftData | null => {
  if (
    !isRecord(value) ||
    typeof value.sessionId !== 'string' ||
    value.sessionId.length === 0 ||
    typeof value.missionId !== 'string' ||
    !isMissionStage(value.stage) ||
    (value.activeZoneId !== null && typeof value.activeZoneId !== 'string') ||
    !isStringArray(value.visitedZoneIds) ||
    !isStringArray(value.inspectedVignetteIds) ||
    !Array.isArray(value.observations) ||
    !value.observations.every(isObservationRecord) ||
    !Array.isArray(value.foodWebEdges) ||
    !value.foodWebEdges.every(isFoodWebEdge) ||
    !isRoleAssignments(value.roleAssignments) ||
    (value.selectedClaimPathwayId !== null &&
      typeof value.selectedClaimPathwayId !== 'string') ||
    !isCerResponse(value.cer) ||
    (value.optionalExitResponse !== undefined &&
      value.optionalExitResponse !== null &&
      !isOptionalExitResponse(value.optionalExitResponse)) ||
    !isNonNegativeInteger(value.submissionCount) ||
    !isNonNegativeInteger(value.revisionCount)
  ) {
    return null
  }

  return {
    sessionId: value.sessionId,
    missionId: value.missionId,
    stage: value.stage,
    activeZoneId: value.activeZoneId,
    visitedZoneIds: [...value.visitedZoneIds],
    inspectedVignetteIds: [...value.inspectedVignetteIds],
    observations: value.observations.map((item) => ({
      ...item,
      selectedTokenIds: [...item.selectedTokenIds],
    })),
    foodWebEdges: value.foodWebEdges.map((item) => ({ ...item })),
    roleAssignments: { ...value.roleAssignments },
    selectedClaimPathwayId: value.selectedClaimPathwayId,
    cer: { ...value.cer, evidenceObservationIds: [...value.cer.evidenceObservationIds] },
    ...(isOptionalExitResponse(value.optionalExitResponse)
      ? { optionalExitResponse: { ...value.optionalExitResponse } }
      : {}),
    submissionCount: value.submissionCount,
    revisionCount: value.revisionCount,
  }
}

const validateDraftReferences = (
  draft: MissionDraftData,
  mission: MissionDefinition,
): boolean => {
  const zoneIds = new Set(mission.zones.map((zone) => zone.id))
  const organismIds = new Set(mission.organisms.map((organism) => organism.id))
  const pathwayIds = new Set(mission.claimPathways.map((pathway) => pathway.id))
  const evidenceByVignette = new Map(
    mission.evidence.map((evidence) => [evidence.vignetteId, evidence]),
  )
  if (
    draft.missionId !== mission.id ||
    (draft.activeZoneId !== null && !zoneIds.has(draft.activeZoneId)) ||
    draft.visitedZoneIds.some((id) => !zoneIds.has(id)) ||
    draft.inspectedVignetteIds.some((id) => !evidenceByVignette.has(id)) ||
    (draft.selectedClaimPathwayId !== null &&
      !pathwayIds.has(draft.selectedClaimPathwayId))
  ) {
    return false
  }
  const observationsKnown = draft.observations.every((observation) => {
    const evidence = evidenceByVignette.get(observation.vignetteId)
    return (
      evidence !== undefined &&
      draft.inspectedVignetteIds.includes(observation.vignetteId) &&
      evidence.subjectId === observation.subjectId &&
      evidence.zoneId === observation.zoneId &&
      evidence.kind === observation.kind &&
      evidence.resourceId === observation.resourceId &&
      observation.selectedTokenIds.length === evidence.tokenSlots.length &&
      observation.selectedTokenIds.every((tokenId, index) =>
        evidence.tokenSlots[index]?.options.some((option) => option.id === tokenId),
      )
    )
  })
  const edgesKnown = draft.foodWebEdges.every(
    (edge) =>
      edge.fromId !== edge.toId &&
      organismIds.has(edge.fromId) &&
      organismIds.has(edge.toId),
  )
  const rolesKnown = Object.keys(draft.roleAssignments).every((id) =>
    organismIds.has(id),
  )
  const observationIds = new Set(draft.observations.map((item) => item.id))
  return (
    observationsKnown &&
    edgesKnown &&
    rolesKnown &&
    draft.cer.evidenceObservationIds.every((id) => observationIds.has(id))
  )
}

const toDraftData = (state: MissionState): MissionDraftData => ({
  sessionId: state.sessionId,
  missionId: state.missionId,
  stage: state.stage,
  activeZoneId: state.activeZoneId,
  visitedZoneIds: [...state.visitedZoneIds],
  inspectedVignetteIds: [...state.inspectedVignetteIds],
  observations: state.observations.map((item) => ({
    ...item,
    selectedTokenIds: [...item.selectedTokenIds],
  })),
  foodWebEdges: state.foodWebEdges.map((item) => ({ ...item })),
  roleAssignments: { ...state.roleAssignments },
  selectedClaimPathwayId: state.selectedClaimPathwayId,
  cer: { ...state.cer, evidenceObservationIds: [...state.cer.evidenceObservationIds] },
  ...(state.optionalExitResponse
    ? { optionalExitResponse: { ...state.optionalExitResponse } }
    : {}),
  submissionCount: state.submissionCount,
  revisionCount: state.revisionCount,
})

export const serializeMissionDraft = (
  state: MissionState,
  savedAtMs: number = Date.now(),
): string =>
  JSON.stringify({
    schemaVersion: DRAFT_SCHEMA_VERSION,
    savedAtMs,
    draft: toDraftData(state),
  } satisfies MissionDraftEnvelope)

export const decodeMissionDraft = (
  serializedDraft: string,
  mission: MissionDefinition = FIRST_MISSION,
): DraftDecodeResult => {
  let parsed: unknown
  try {
    parsed = JSON.parse(serializedDraft)
  } catch {
    return { ok: false, error: 'Draft is not valid JSON.' }
  }
  if (
    !isRecord(parsed) ||
    parsed.schemaVersion !== DRAFT_SCHEMA_VERSION ||
    typeof parsed.savedAtMs !== 'number' ||
    !Number.isFinite(parsed.savedAtMs)
  ) {
    return { ok: false, error: 'Draft schema is missing or unsupported.' }
  }
  const draft = parseDraftData(parsed.draft)
  if (!draft || !validateDraftReferences(draft, mission)) {
    return { ok: false, error: 'Draft data is incomplete or does not match this mission.' }
  }
  const state: MissionState = {
    ...createInitialMissionState({ mission, sessionId: draft.sessionId }),
    ...draft,
    lastEvaluation: null,
    result: null,
  }
  if (state.submissionCount > 0) {
    const lastEvaluation = evaluateMission(state, mission)
    state.lastEvaluation = lastEvaluation
    state.result = createFieldworkResult(state, lastEvaluation)
    if (state.stage === 'results' && lastEvaluation.status !== 'mission-complete') {
      state.stage = 'explain'
    }
  } else if (state.stage === 'results') {
    state.stage = 'explain'
  }
  return { ok: true, state, savedAtMs: parsed.savedAtMs }
}

type LegacyDraftData = {
  sessionId: string
  missionId: string
  activeZoneId: string | null
  visitedZoneIds: string[]
  foodWebEdges: FoodWebEdge[]
  roleAssignments: Partial<Record<string, OrganismRole>>
  selectedClaimPathwayId: string | null
  cer: CerResponse
}

const parseLegacyDraft = (serialized: string): LegacyDraftData | null => {
  let parsed: unknown
  try {
    parsed = JSON.parse(serialized)
  } catch {
    return null
  }
  if (!isRecord(parsed) || parsed.schemaVersion !== 1 || !isRecord(parsed.draft)) {
    return null
  }
  const draft = parsed.draft
  if (
    typeof draft.sessionId !== 'string' ||
    draft.sessionId.length === 0 ||
    draft.missionId !== LEGACY_MISSION_ID ||
    (draft.activeZoneId !== null && typeof draft.activeZoneId !== 'string') ||
    !isStringArray(draft.visitedZoneIds) ||
    !Array.isArray(draft.foodWebEdges) ||
    !draft.foodWebEdges.every(isFoodWebEdge) ||
    !isRoleAssignments(draft.roleAssignments) ||
    (draft.selectedClaimPathwayId !== null &&
      typeof draft.selectedClaimPathwayId !== 'string') ||
    !isCerResponse(draft.cer)
  ) {
    return null
  }
  return {
    sessionId: draft.sessionId,
    missionId: draft.missionId,
    activeZoneId: draft.activeZoneId,
    visitedZoneIds: [...draft.visitedZoneIds],
    foodWebEdges: draft.foodWebEdges.map((edge) => ({ ...edge })),
    roleAssignments: { ...draft.roleAssignments },
    selectedClaimPathwayId: draft.selectedClaimPathwayId,
    cer: { ...draft.cer, evidenceObservationIds: [] },
  }
}

export const migrateLegacyMissionDraft = (
  serialized: string,
  mission: MissionDefinition = FIRST_MISSION,
): MissionState | null => {
  const legacy = parseLegacyDraft(serialized)
  if (!legacy) {
    return null
  }
  const zoneIds = new Set(mission.zones.map((zone) => zone.id))
  const organismIds = new Set(mission.organisms.map((item) => item.id))
  const pathwayIds = new Set(mission.claimPathways.map((item) => item.id))
  if (
    (legacy.activeZoneId !== null && !zoneIds.has(legacy.activeZoneId)) ||
    legacy.visitedZoneIds.some((id) => !zoneIds.has(id)) ||
    legacy.foodWebEdges.some(
      (edge) =>
        edge.fromId === edge.toId ||
        !organismIds.has(edge.fromId) ||
        !organismIds.has(edge.toId),
    ) ||
    Object.keys(legacy.roleAssignments).some((id) => !organismIds.has(id)) ||
    (legacy.selectedClaimPathwayId !== null &&
      !pathwayIds.has(legacy.selectedClaimPathwayId))
  ) {
    return null
  }
  return {
    ...createInitialMissionState({ mission, sessionId: legacy.sessionId }),
    stage: 'observe',
    activeZoneId: legacy.activeZoneId ?? mission.zones[0]?.id ?? null,
    visitedZoneIds: [...new Set(legacy.visitedZoneIds)],
    foodWebEdges: legacy.foodWebEdges,
    roleAssignments: legacy.roleAssignments,
    selectedClaimPathwayId: legacy.selectedClaimPathwayId,
    cer: legacy.cer,
  }
}

export const createMemoryStorage = (
  initialEntries: Record<string, string> = {},
): StorageLike => {
  const values = new Map(Object.entries(initialEntries))
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => void values.set(key, value),
    removeItem: (key) => void values.delete(key),
  }
}

const sharedMemoryStorage = createMemoryStorage()
const getBrowserStorage = (): StorageLike | null => {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

export const createMissionDraftStore = (
  options: MissionDraftStoreOptions = {},
): MissionDraftStore => {
  const mission = options.mission ?? FIRST_MISSION
  const key = options.key ?? DEFAULT_DRAFT_STORAGE_KEY
  const legacyKey =
    options.legacyKey === undefined
      ? options.key === undefined
        ? LEGACY_DRAFT_STORAGE_KEY
        : null
      : options.legacyKey
  const now = options.now ?? Date.now
  const primaryStorage =
    options.primaryStorage === undefined ? getBrowserStorage() : options.primaryStorage
  const memoryStorage = options.memoryStorage ?? sharedMemoryStorage

  const emptyLoad = (
    warning: string | null,
    recoveredFromCorruption = false,
  ): DraftLoadResult => ({
    state: null,
    persistence: 'memory',
    warning,
    recoveredFromCorruption,
    migratedFromLegacy: false,
  })

  const loadMemoryDraft = (
    warning: string | null,
    recoveredFromCorruption: boolean,
  ): DraftLoadResult => {
    const serialized = memoryStorage.getItem(key)
    if (serialized === null) {
      return emptyLoad(warning, recoveredFromCorruption)
    }
    const decoded = decodeMissionDraft(serialized, mission)
    if (!decoded.ok) {
      memoryStorage.removeItem(key)
      return emptyLoad(CORRUPT_DRAFT_WARNING, true)
    }
    return {
      state: decoded.state,
      persistence: 'memory',
      warning,
      recoveredFromCorruption,
      migratedFromLegacy: false,
    }
  }

  const loadLegacy = (): DraftLoadResult | null => {
    if (!legacyKey) {
      return null
    }
    let serialized: string | null
    try {
      serialized = primaryStorage?.getItem(legacyKey) ?? memoryStorage.getItem(legacyKey)
    } catch {
      serialized = memoryStorage.getItem(legacyKey)
    }
    if (serialized === null) {
      return null
    }
    const state = migrateLegacyMissionDraft(serialized, mission)
    if (!state) {
      try {
        primaryStorage?.removeItem(legacyKey)
      } catch {
        // Invalid legacy data is ignored even if browser cleanup is denied.
      }
      memoryStorage.removeItem(legacyKey)
      return emptyLoad(CORRUPT_DRAFT_WARNING, true)
    }
    const migrated = serializeMissionDraft(state, now())
    memoryStorage.setItem(key, migrated)
    memoryStorage.removeItem(legacyKey)
    let persistence: DraftPersistence = 'memory'
    try {
      if (primaryStorage) {
        primaryStorage.setItem(key, migrated)
        primaryStorage.removeItem(legacyKey)
        persistence = 'local-storage'
      }
    } catch {
      persistence = 'memory'
    }
    return {
      state,
      persistence,
      warning: LEGACY_MIGRATION_WARNING,
      recoveredFromCorruption: false,
      migratedFromLegacy: true,
    }
  }

  return {
    save: (state) => {
      const serialized = serializeMissionDraft(state, now())
      memoryStorage.setItem(key, serialized)
      if (primaryStorage) {
        try {
          primaryStorage.setItem(key, serialized)
          return { persistence: 'local-storage', warning: null }
        } catch {
          return { persistence: 'memory', warning: MEMORY_ONLY_WARNING }
        }
      }
      return { persistence: 'memory', warning: MEMORY_ONLY_WARNING }
    },
    load: () => {
      if (!primaryStorage) {
        const memoryResult = loadMemoryDraft(MEMORY_ONLY_WARNING, false)
        if (memoryResult.state) {
          return memoryResult
        }
        return loadLegacy() ?? memoryResult
      }
      let serialized: string | null
      try {
        serialized = primaryStorage.getItem(key)
      } catch {
        return loadMemoryDraft(MEMORY_ONLY_WARNING, false)
      }
      if (serialized === null) {
        const memoryResult = loadMemoryDraft(null, false)
        return memoryResult.state ? memoryResult : (loadLegacy() ?? memoryResult)
      }
      const decoded = decodeMissionDraft(serialized, mission)
      if (!decoded.ok) {
        try {
          primaryStorage.removeItem(key)
        } catch {
          // Continue with legacy or memory recovery.
        }
        const legacyResult = loadLegacy()
        return legacyResult ?? loadMemoryDraft(CORRUPT_DRAFT_WARNING, true)
      }
      memoryStorage.setItem(key, serialized)
      return {
        state: decoded.state,
        persistence: 'local-storage',
        warning: null,
        recoveredFromCorruption: false,
        migratedFromLegacy: false,
      }
    },
    clear: () => {
      memoryStorage.removeItem(key)
      if (legacyKey) {
        memoryStorage.removeItem(legacyKey)
      }
      if (!primaryStorage) {
        return { cleared: true, warning: MEMORY_ONLY_WARNING }
      }
      let browserClearFailed = false
      for (const storageKey of [key, legacyKey].filter(
        (value): value is string => value !== null,
      )) {
        try {
          primaryStorage.removeItem(storageKey)
        } catch {
          browserClearFailed = true
        }
      }
      if (!browserClearFailed) {
        return { cleared: true, warning: null }
      }
      return {
        cleared: true,
        warning: 'The in-memory draft was cleared, but browser storage could not be updated.',
      }
    },
  }
}
