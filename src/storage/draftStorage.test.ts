import { describe, expect, it } from 'vitest'
import { createInitialMissionState } from '../mission/reducer'
import {
  DEFAULT_DRAFT_STORAGE_KEY,
  LEGACY_DRAFT_STORAGE_KEY,
  LEGACY_MIGRATION_WARNING,
  createMemoryStorage,
  createMissionDraftStore,
  decodeMissionDraft,
  serializeMissionDraft,
  type StorageLike,
} from './draftStorage'

describe('anonymous versioned draft storage', () => {
  it('serializes only the allow-listed anonymous mission state', () => {
    const stateWithUnexpectedIdentity = {
      ...createInitialMissionState({ sessionId: 'fieldwork-anonymous' }),
      studentName: 'This runtime-only field must not be persisted',
    }

    const serialized = serializeMissionDraft(stateWithUnexpectedIdentity, 1234)
    const parsed = JSON.parse(serialized) as Record<string, unknown>

    expect(parsed.schemaVersion).toBe(2)
    expect(parsed.savedAtMs).toBe(1234)
    expect(serialized).not.toContain('studentName')
    expect(serialized).not.toContain('runtime-only')
    expect(serialized).not.toContain('optionalExitResponse')
    expect(decodeMissionDraft(serialized).ok).toBe(true)
  })

  it('saves and restores through browser storage', () => {
    const primaryStorage = createMemoryStorage()
    const store = createMissionDraftStore({
      primaryStorage,
      memoryStorage: createMemoryStorage(),
      now: () => 99,
    })
    const state = {
      ...createInitialMissionState({ sessionId: 'fieldwork-persisted' }),
      stage: 'observe' as const,
      activeZoneId: 'meadow',
      visitedZoneIds: ['meadow'],
    }

    expect(store.save(state)).toEqual({
      persistence: 'local-storage',
      warning: null,
    })
    expect(store.load()).toMatchObject({
      state: {
        sessionId: 'fieldwork-persisted',
        stage: 'observe',
        activeZoneId: 'meadow',
      },
      persistence: 'local-storage',
      warning: null,
      recoveredFromCorruption: false,
    })
  })

  it('falls back to memory when browser storage throws', () => {
    const throwingStorage: StorageLike = {
      getItem: () => {
        throw new Error('blocked')
      },
      setItem: () => {
        throw new Error('blocked')
      },
      removeItem: () => {
        throw new Error('blocked')
      },
    }
    const store = createMissionDraftStore({
      primaryStorage: throwingStorage,
      memoryStorage: createMemoryStorage(),
    })
    const state = createInitialMissionState({ sessionId: 'fieldwork-memory' })

    expect(store.save(state)).toMatchObject({
      persistence: 'memory',
      warning: expect.stringContaining('cannot be recovered after a refresh'),
    })
    expect(store.load()).toMatchObject({
      state: { sessionId: 'fieldwork-memory' },
      persistence: 'memory',
      warning: expect.stringContaining('Browser storage is unavailable'),
    })
  })

  it('ignores corrupt data and reports recovery instead of throwing', () => {
    const primaryStorage = createMemoryStorage({
      [DEFAULT_DRAFT_STORAGE_KEY]: '{not-json',
    })
    const store = createMissionDraftStore({
      primaryStorage,
      memoryStorage: createMemoryStorage(),
    })

    expect(store.load()).toMatchObject({
      state: null,
      persistence: 'memory',
      warning: expect.stringContaining('unreadable'),
      recoveredFromCorruption: true,
    })
    expect(primaryStorage.getItem(DEFAULT_DRAFT_STORAGE_KEY)).toBeNull()
  })

  it('recovers the last valid in-memory copy when the browser copy becomes corrupt', () => {
    const primaryStorage = createMemoryStorage()
    const memoryStorage = createMemoryStorage()
    const store = createMissionDraftStore({ primaryStorage, memoryStorage })
    const state = createInitialMissionState({ sessionId: 'fieldwork-recovered' })
    store.save(state)
    primaryStorage.setItem(DEFAULT_DRAFT_STORAGE_KEY, '{broken')

    expect(store.load()).toMatchObject({
      state: { sessionId: 'fieldwork-recovered' },
      persistence: 'memory',
      warning: expect.stringContaining('unreadable'),
      recoveredFromCorruption: true,
    })
  })

  it('rejects unsupported draft versions', () => {
    const serialized = serializeMissionDraft(createInitialMissionState(), 10)
    const parsed = JSON.parse(serialized) as { schemaVersion: number }
    parsed.schemaVersion = 3

    expect(decodeMissionDraft(JSON.stringify(parsed))).toEqual({
      ok: false,
      error: 'Draft schema is missing or unsupported.',
    })
  })

  it('migrates a safe v1 draft while resetting evidence and evaluation progress', () => {
    const legacyEnvelope = JSON.stringify({
      schemaVersion: 1,
      savedAtMs: 44,
      draft: {
        sessionId: 'legacy-anonymous-session',
        missionId: 'temperate-meadow-field-site-v1',
        stage: 'results',
        activeZoneId: 'forest-edge',
        visitedZoneIds: ['meadow', 'forest-edge'],
        observations: [
          {
            id: 'legacy-observation',
            vignetteId: 'deer-grazing',
            subjectId: 'deer',
            zoneId: 'meadow',
            kind: 'behavior',
            resourceId: 'meadow-plants',
            choiceId: 'deer-eats-plants',
            recordedAtMs: 5,
          },
        ],
        foodWebEdges: [{ fromId: 'meadow-plants', toId: 'deer' }],
        roleAssignments: { deer: 'primary-consumer' },
        selectedClaimPathwayId: 'plants-deer-wolf',
        cer: {
          claim: 'My saved claim text remains.',
          evidenceObservationIds: ['legacy-observation'],
          reasoning: 'My saved reasoning text remains too.',
        },
        submissionCount: 4,
        revisionCount: 3,
      },
    })
    const primaryStorage = createMemoryStorage({
      [LEGACY_DRAFT_STORAGE_KEY]: legacyEnvelope,
    })
    const store = createMissionDraftStore({
      primaryStorage,
      memoryStorage: createMemoryStorage(),
      now: () => 55,
    })

    const loaded = store.load()

    expect(loaded).toMatchObject({
      persistence: 'local-storage',
      warning: LEGACY_MIGRATION_WARNING,
      migratedFromLegacy: true,
      recoveredFromCorruption: false,
      state: {
        schemaVersion: 2,
        sessionId: 'legacy-anonymous-session',
        stage: 'observe',
        activeZoneId: 'forest-edge',
        visitedZoneIds: ['meadow', 'forest-edge'],
        inspectedVignetteIds: [],
        observations: [],
        foodWebEdges: [{ fromId: 'meadow-plants', toId: 'deer' }],
        roleAssignments: { deer: 'primary-consumer' },
        selectedClaimPathwayId: 'plants-deer-wolf',
        cer: {
          claim: 'My saved claim text remains.',
          evidenceObservationIds: [],
          reasoning: 'My saved reasoning text remains too.',
        },
        submissionCount: 0,
        revisionCount: 0,
        lastEvaluation: null,
        result: null,
      },
    })
    expect(primaryStorage.getItem(LEGACY_DRAFT_STORAGE_KEY)).toBeNull()
    expect(primaryStorage.getItem(DEFAULT_DRAFT_STORAGE_KEY)).not.toBeNull()

    const secondLoad = store.load()
    expect(secondLoad.migratedFromLegacy).toBe(false)
    expect(secondLoad.warning).toBeNull()
  })

  it('clears both v1 and v2 browser keys', () => {
    const primaryStorage = createMemoryStorage({
      [DEFAULT_DRAFT_STORAGE_KEY]: 'v2-value',
      [LEGACY_DRAFT_STORAGE_KEY]: 'v1-value',
    })
    const memoryStorage = createMemoryStorage({
      [DEFAULT_DRAFT_STORAGE_KEY]: 'v2-memory',
      [LEGACY_DRAFT_STORAGE_KEY]: 'v1-memory',
    })
    const store = createMissionDraftStore({ primaryStorage, memoryStorage })

    expect(store.clear()).toEqual({ cleared: true, warning: null })
    expect(primaryStorage.getItem(DEFAULT_DRAFT_STORAGE_KEY)).toBeNull()
    expect(primaryStorage.getItem(LEGACY_DRAFT_STORAGE_KEY)).toBeNull()
    expect(memoryStorage.getItem(DEFAULT_DRAFT_STORAGE_KEY)).toBeNull()
    expect(memoryStorage.getItem(LEGACY_DRAFT_STORAGE_KEY)).toBeNull()
  })

  it('round-trips an attempted optional exit response without identity fields', () => {
    const state = {
      ...createInitialMissionState({ sessionId: 'optional-exit-session' }),
      optionalExitResponse: {
        deerEnergyJ: '1,000',
        wolfEnergyJ: '100',
        attempted: true as const,
      },
    }
    const decoded = decodeMissionDraft(serializeMissionDraft(state, 77))

    expect(decoded).toMatchObject({
      ok: true,
      state: { optionalExitResponse: state.optionalExitResponse },
    })
  })
})
