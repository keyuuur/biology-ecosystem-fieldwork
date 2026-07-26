import {
  lazy,
  Suspense,
  useEffect,
  useReducer,
  useRef,
  useState,
} from 'react'

import { CerWorkspace } from './components/CerWorkspace'
import { FeedbackPanel } from './components/FeedbackPanel'
import { FoodWebBuilder } from './components/FoodWebBuilder'
import { HabitatHud } from './components/HabitatHud'
import { MissionBriefing } from './components/MissionBriefing'
import { ObservationPanel, type ObservationDraft } from './components/ObservationPanel'
import { ProgressSteps } from './components/ProgressSteps'
import { ResultsPanel } from './components/ResultsPanel'
import { SceneFallback } from './components/SceneFallback'
import { VocabularyHelp } from './components/VocabularyHelp'
import { FIRST_MISSION } from './mission/firstMission'
import {
  createInitialMissionState,
  getStageGate,
  missionReducer,
  type MissionAction,
} from './mission/reducer'
import type {
  FoodWebEdge,
  MissionState,
  OrganismRole,
} from './mission/types'
import type { SceneEvent } from './scene/types'
import { createMissionDraftStore } from './storage/draftStorage'
import './App.css'

type HydrateAction = { type: 'hydrate'; state: MissionState }
type AppAction = MissionAction | HydrateAction

type ReplayRequest = {
  id: string
  sequence: number
}

type FieldSignFocusRequest = {
  id: string
  sequence: number
}

type SceneState = {
  ready: boolean
  progress: number
  fatalReason: string | null
  failedAnimalIds: string[]
}

const initialSceneState: SceneState = {
  ready: false,
  progress: 0,
  fatalReason: null,
  failedAnimalIds: [],
}

const LazyHabitatScene = lazy(() =>
  import('./components/HabitatScene').then((module) => ({
    default: module.HabitatScene,
  })),
)

function appReducer(state: MissionState, action: AppAction): MissionState {
  if (action.type === 'hydrate') {
    return action.state
  }
  return missionReducer(state, action)
}

function observationDraftFor(
  evidenceId: string,
  state: MissionState,
  drafts: Record<string, ObservationDraft>,
): ObservationDraft {
  const explicitDraft = drafts[evidenceId]
  if (explicitDraft) {
    return explicitDraft
  }

  const definition = FIRST_MISSION.evidence.find((item) => item.id === evidenceId)
  const saved = state.observations.find(
    (observation) => observation.vignetteId === definition?.vignetteId,
  )
  return {
    selectedTokenIds: saved?.selectedTokenIds ?? [],
    note: saved?.studentNote ?? '',
  }
}

export function App() {
  const [draftStore] = useState(() => createMissionDraftStore())
  const [initialDraftLoad] = useState(() => draftStore.load())
  const [savedDraft, setSavedDraft] = useState<MissionState | null>(
    initialDraftLoad.state,
  )
  const [state, dispatch] = useReducer(
    appReducer,
    undefined,
    createInitialMissionState,
  )
  const [storageWarning, setStorageWarning] = useState<string | null>(
    initialDraftLoad.warning,
  )
  const storageWarningRef = useRef(initialDraftLoad.warning)
  const fieldSignInspectButtonRef = useRef<HTMLButtonElement>(null)
  const [journalOpen, setJournalOpen] = useState(false)
  const [observationDrafts, setObservationDrafts] = useState<
    Record<string, ObservationDraft>
  >({})
  const [selectedSourceId, setSelectedSourceId] = useState<string | null>(null)
  const [interactionNotice, setInteractionNotice] = useState<string | null>(null)
  const noticeTimerRef = useRef<number | null>(null)
  const [showFeedback, setShowFeedback] = useState(false)
  const [sceneState, setSceneState] = useState<SceneState>(initialSceneState)
  const [sceneMessage, setSceneMessage] = useState('Loading the habitat and animal models…')
  const [replayRequest, setReplayRequest] = useState<ReplayRequest | null>(null)
  const [fieldSignFocusRequest, setFieldSignFocusRequest] =
    useState<FieldSignFocusRequest | null>(null)
  const [focusedFieldSignVignetteId, setFocusedFieldSignVignetteId] =
    useState<string | null>(null)
  const debugMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('debug') === '1'
  const showOptionalExit =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get(
      FIRST_MISSION.optionalExitItem.queryParameter,
    ) === '1'

  const activeZone =
    FIRST_MISSION.zones.find((zone) => zone.id === state.activeZoneId) ??
    FIRST_MISSION.zones[0]
  const activeEvidence = FIRST_MISSION.evidence.filter(
    (evidence) => evidence.zoneId === activeZone.id,
  )
  const activeFieldSign = activeEvidence.find(
    (evidence) => evidence.kind === 'field-sign',
  )
  const stageGate = getStageGate(state)
  const activeZoneIndex = FIRST_MISSION.zones.findIndex(
    (zone) => zone.id === activeZone.id,
  )
  const nextZone = FIRST_MISSION.zones[activeZoneIndex + 1] ?? null
  const activeZoneComplete = activeEvidence.every((evidence) =>
    state.observations.some(
      (observation) => observation.vignetteId === evidence.vignetteId,
    ),
  )
  const returningToFoodWeb =
    state.foodWebEdges.length > 0 ||
    Object.keys(state.roleAssignments).length > 0 ||
    state.submissionCount > 0
  const journalContinueLabel = nextZone
    ? `Next: ${nextZone.displayName.replace(' Station', '')}`
    : returningToFoodWeb
      ? 'Return to food web'
      : 'Build the food web'
  const canUseJournalContinue = nextZone
    ? activeZoneComplete
    : stageGate.canContinue

  const clearInteractionNotice = () => {
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current)
      noticeTimerRef.current = null
    }
    setInteractionNotice(null)
  }

  const showInteractionNotice = (message: string) => {
    clearInteractionNotice()
    setInteractionNotice(message)
    noticeTimerRef.current = window.setTimeout(() => {
      setInteractionNotice(null)
      noticeTimerRef.current = null
    }, 3200)
  }

  useEffect(() => {
    if (state.stage === 'briefing') {
      return
    }
    const saveResult = draftStore.save(state)
    if (
      saveResult.warning &&
      saveResult.warning !== storageWarningRef.current
    ) {
      storageWarningRef.current = saveResult.warning
      const warningTimer = window.setTimeout(
        () => setStorageWarning(saveResult.warning),
        0,
      )
      return () => window.clearTimeout(warningTimer)
    }
  }, [draftStore, state])

  useEffect(() => {
    document.documentElement.scrollTop = 0
    document.body.scrollTop = 0
  }, [state.stage])

  useEffect(
    () => () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current)
      }
    },
    [],
  )

  const startFreshMission = () => {
    const clearResult = draftStore.clear()
    const freshState = missionReducer(createInitialMissionState(), { type: 'start' })
    dispatch({ type: 'hydrate', state: freshState })
    setSavedDraft(null)
    setStorageWarning(clearResult.warning)
    setObservationDrafts({})
    setJournalOpen(false)
    setShowFeedback(false)
    setSelectedSourceId(null)
    clearInteractionNotice()
    setSceneState(initialSceneState)
    setSceneMessage('Loading the habitat and animal models…')
    setFieldSignFocusRequest(null)
    setFocusedFieldSignVignetteId(null)
  }

  const returnToBriefing = () => {
    const shouldReset =
      typeof window === 'undefined' ||
      window.confirm('Clear this anonymous fieldwork draft and start again?')
    if (!shouldReset) {
      return
    }

    const clearResult = draftStore.clear()
    dispatch({ type: 'hydrate', state: createInitialMissionState() })
    setSavedDraft(null)
    setStorageWarning(clearResult.warning)
    setObservationDrafts({})
    setJournalOpen(false)
    setShowFeedback(false)
    setSelectedSourceId(null)
    clearInteractionNotice()
    setSceneState(initialSceneState)
    setSceneMessage('Loading the habitat and animal models…')
    setFieldSignFocusRequest(null)
    setFocusedFieldSignVignetteId(null)
  }

  const resumeMission = () => {
    if (!savedDraft) {
      startFreshMission()
      return
    }
    const resumableState =
      savedDraft.stage === 'briefing'
        ? missionReducer(savedDraft, { type: 'start' })
        : savedDraft
    dispatch({ type: 'hydrate', state: resumableState })
    setShowFeedback(false)
  }

  const requestReplay = (vignetteId: string) => {
    const evidence = FIRST_MISSION.evidence.find(
      (item) => item.vignetteId === vignetteId,
    )
    if (!evidence) {
      return
    }

    if (evidence.kind === 'field-sign') {
      setSceneMessage(
        'Field signs are highlighted in the habitat. Use the field-site inspection control to examine them.',
      )
      setJournalOpen(false)
      requestAnimationFrame(() => fieldSignInspectButtonRef.current?.focus())
      return
    }

    setReplayRequest((current) => ({
      id: evidence.vignetteId,
      sequence: (current?.sequence ?? 0) + 1,
    }))
    setSceneMessage(
      `Replay in progress: watch the ${evidence.subjectId.replaceAll('-', ' ')} posture and nearby clues.`,
    )
    setJournalOpen(false)
  }

  const visitZone = (zoneId: string) => {
    dispatch({ type: 'visit-zone', zoneId })
    setJournalOpen(false)
    if (zoneId !== activeZone.id) {
      setFocusedFieldSignVignetteId(null)
    }
    const zone = FIRST_MISSION.zones.find((item) => item.id === zoneId)
    const behavior = FIRST_MISSION.evidence.find(
      (item) => item.zoneId === zoneId && item.kind === 'behavior',
    )
    setSceneMessage(zone?.fieldNote ?? 'Observe the habitat evidence.')
    if (behavior) {
      requestReplay(behavior.vignetteId)
    }
  }

  const handleSceneEvent = (event: SceneEvent) => {
    if (event.type === 'load-progress') {
      setSceneState((current) => ({
        ...current,
        progress: Math.round(event.overallFraction * 100),
      }))
      return
    }
    if (event.type === 'ready') {
      setSceneState((current) => ({
        ...current,
        ready: true,
        progress: 100,
        failedAnimalIds: event.failedAnimalIds,
      }))
      setSceneMessage(
        event.failedAnimalIds.length === 0
          ? 'Habitat ready. Tap an animal or open the field journal.'
          : 'Habitat ready with labeled model placeholders. All evidence remains available.',
      )
      return
    }
    if (event.type === 'animal-selected') {
      dispatch({ type: 'visit-zone', zoneId: event.zoneId })
      const evidence = FIRST_MISSION.evidence.find(
        (item) => item.subjectId === event.animalId && item.kind === 'behavior',
      )
      if (evidence) {
        requestReplay(evidence.vignetteId)
      }
      return
    }
    if (event.type === 'evidence-inspected') {
      if (event.source === 'field-sign') {
        setFocusedFieldSignVignetteId(event.vignetteId)
      }
      dispatch({ type: 'inspect-vignette', vignetteId: event.vignetteId })
      const evidence = FIRST_MISSION.evidence.find(
        (item) => item.vignetteId === event.vignetteId,
      )
      setSceneMessage(
        evidence
          ? `Evidence inspected: ${evidence.title}. Open the journal to record the raw clues.`
          : 'Evidence inspected. Open the journal to record the raw clues.',
      )
      return
    }
    if (event.type === 'asset-failed') {
      setSceneState((current) => ({
        ...current,
        failedAnimalIds: current.failedAnimalIds.includes(event.animalId)
          ? current.failedAnimalIds
          : [...current.failedAnimalIds, event.animalId],
      }))
      setSceneMessage(
        `${event.animalId} is using a labeled placeholder. Its evidence card still works.`,
      )
      return
    }
    setSceneState((current) => ({
      ...current,
      ready: true,
      fatalReason: event.message,
    }))
    setSceneMessage('The accessible field view is active.')
  }

  const activateAccessibleFieldView = () => {
    setSceneState((current) => ({
      ...current,
      ready: true,
      fatalReason: 'you selected the accessible field view',
    }))
    setSceneMessage('The accessible field view is active.')
  }

  const recordObservation = (evidenceId: string) => {
    const evidence = FIRST_MISSION.evidence.find((item) => item.id === evidenceId)
    if (!evidence) {
      return
    }
    const draft = observationDraftFor(evidenceId, state, observationDrafts)
    const canonicalSelectedTokenIds = evidence.tokenSlots.flatMap((slot) => {
      const selectedOption = slot.options.find((option) =>
        draft.selectedTokenIds.includes(option.id),
      )
      return selectedOption ? [selectedOption.id] : []
    })
    if (
      draft.selectedTokenIds.length !== evidence.tokenSlots.length ||
      canonicalSelectedTokenIds.length !== evidence.tokenSlots.length ||
      !state.inspectedVignetteIds.includes(evidence.vignetteId)
    ) {
      return
    }
    const existing = state.observations.find(
      (observation) => observation.vignetteId === evidence.vignetteId,
    )

    dispatch({
      type: 'record-observation',
      observation: {
        id: existing?.id ?? `observation-${evidence.vignetteId}`,
        vignetteId: evidence.vignetteId,
        subjectId: evidence.subjectId,
        zoneId: evidence.zoneId,
        kind: evidence.kind,
        selectedTokenIds: canonicalSelectedTokenIds,
        recordedAtMs: Date.now(),
        ...(evidence.resourceId ? { resourceId: evidence.resourceId } : {}),
        ...(draft.note.trim() ? { studentNote: draft.note.trim() } : {}),
      },
    })

    setSceneMessage(`Observation recorded: ${evidence.title}.`)
  }

  const addFoodWebNode = (organismId: string) => {
    clearInteractionNotice()
    if (!selectedSourceId) {
      setSelectedSourceId(organismId)
      return
    }
    if (selectedSourceId === organismId) {
      showInteractionNotice('Choose a different organism as the consumer.')
      return
    }
    const edge = { fromId: selectedSourceId, toId: organismId }
    const alreadyExists = state.foodWebEdges.some(
      (current) =>
        current.fromId === edge.fromId && current.toId === edge.toId,
    )
    if (alreadyExists) {
      showInteractionNotice('That energy-flow arrow is already in your web.')
      setSelectedSourceId(null)
      return
    }

    dispatch({ type: 'add-edge', edge })
    setSelectedSourceId(null)
    showInteractionNotice('Arrow added. Remember: food or source → consumer.')
  }

  const removeFoodWebEdge = (edge: FoodWebEdge) => {
    dispatch({ type: 'remove-edge', edge })
    showInteractionNotice('Arrow removed.')
  }

  const assignRole = (organismId: string, role: OrganismRole) => {
    dispatch({ type: 'assign-role', organismId, role })
  }

  const choosePathway = (pathwayId: string) => {
    if (!pathwayId) {
      return
    }
    dispatch({ type: 'select-claim-pathway', pathwayId })
  }

  const toggleCerEvidence = (observationId: string) => {
    const selected = state.cer.evidenceObservationIds
    const next = selected.includes(observationId)
      ? selected.filter((id) => id !== observationId)
      : [...selected, observationId]
    if (next.length > 2) {
      showInteractionNotice('Choose exactly two evidence cards for this CER.')
      return
    }
    clearInteractionNotice()
    dispatch({ type: 'update-cer', cer: { evidenceObservationIds: next } })
  }

  const submitCer = () => {
    clearInteractionNotice()
    dispatch({ type: 'submit' })
    setShowFeedback(true)
  }

  const reviseFromFeedback = () => {
    const criteria = state.lastEvaluation?.criteria ?? []
    if (criteria.find((item) => item.id === 'observations')?.state !== 'complete') {
      dispatch({ type: 'return-to-observe' })
      const revisionTarget = FIRST_MISSION.evidence.find((definition) => {
        const observation = state.observations.find(
          (item) => item.vignetteId === definition.vignetteId,
        )
        return !observation ||
          observation.selectedTokenIds.length !== definition.expectedTokenIds.length ||
          definition.expectedTokenIds.some(
            (tokenId) => !observation.selectedTokenIds.includes(tokenId),
          )
      })
      if (revisionTarget) {
        dispatch({ type: 'visit-zone', zoneId: revisionTarget.zoneId })
        setSceneMessage(
          `Revision target: reopen ${revisionTarget.title} and compare your recorded details with the station evidence.`,
        )
        setJournalOpen(true)
      }
    } else if (
      criteria.some(
        (item) =>
          (item.id === 'food-web' || item.id === 'roles') &&
          item.state !== 'complete',
      )
    ) {
      dispatch({ type: 'return-to-connect' })
    }
    setShowFeedback(false)
  }

  if (state.stage === 'briefing') {
    return (
      <div className="fieldwork-app">
        <MissionBriefing
          mission={FIRST_MISSION}
          hasSavedDraft={savedDraft !== null}
          onBegin={startFreshMission}
          onResume={resumeMission}
          onStartOver={startFreshMission}
        />
        {storageWarning && <p className="storage-warning" role="status">{storageWarning}</p>}
      </div>
    )
  }

  return (
    <div className="fieldwork-app">
      {!showFeedback && (
        <>
          <div className="app-progress">
            <ProgressSteps stage={state.stage} />
          </div>
          {state.stage !== 'results' && (
            <VocabularyHelp entries={FIRST_MISSION.vocabulary} />
          )}

          {state.stage === 'observe' && (
        <main className="habitat-screen">
          <div className="scene-container">
            {!sceneState.fatalReason && (
              <Suspense fallback={null}>
                <LazyHabitatScene
                  activeZoneId={activeZone.id}
                  replayRequest={replayRequest}
                  fieldSignFocusRequest={fieldSignFocusRequest}
                  onEvent={handleSceneEvent}
                />
              </Suspense>
            )}
            {!sceneState.ready && !sceneState.fatalReason && (
              <div className="scene-loading" aria-live="polite">
                <div className="scene-loading-card">
                  <p className="eyebrow">Preparing field site</p>
                  <p>Loading animal models… {sceneState.progress}%</p>
                  <progress value={sceneState.progress} max="100">{sceneState.progress}%</progress>
                  <button
                    className="secondary-button"
                    type="button"
                    onClick={activateAccessibleFieldView}
                  >
                    Use accessible field view
                  </button>
                </div>
              </div>
            )}
            {sceneState.fatalReason && (
              <SceneFallback
                zone={activeZone}
                evidence={activeEvidence}
                reason={sceneState.fatalReason}
                onInspect={(vignetteId) => {
                  dispatch({ type: 'inspect-vignette', vignetteId })
                  const evidence = FIRST_MISSION.evidence.find(
                    (item) => item.vignetteId === vignetteId,
                  )
                  setSceneMessage(
                    evidence
                      ? `Evidence inspected: ${evidence.title}.`
                      : 'Evidence inspected.',
                  )
                  setJournalOpen(true)
                }}
                onOpenJournal={() => setJournalOpen(true)}
              />
            )}
            {!sceneState.fatalReason && activeFieldSign && (
              <button
                ref={fieldSignInspectButtonRef}
                className="field-sign-inspect-button"
                type="button"
                onClick={() => {
                  const alreadyInspected = state.inspectedVignetteIds.includes(
                    activeFieldSign.vignetteId,
                  )
                  if (
                    focusedFieldSignVignetteId !== activeFieldSign.vignetteId ||
                    alreadyInspected
                  ) {
                    setFieldSignFocusRequest((current) => ({
                      id: activeFieldSign.vignetteId,
                      sequence: (current?.sequence ?? 0) + 1,
                    }))
                    setFocusedFieldSignVignetteId(activeFieldSign.vignetteId)
                    setSceneMessage(
                      alreadyInspected
                        ? 'The field-sign area is highlighted again for review.'
                        : 'The field-sign area is highlighted. Examine it before recording.',
                    )
                    return
                  }
                  dispatch({
                    type: 'inspect-vignette',
                    vignetteId: activeFieldSign.vignetteId,
                  })
                  setSceneMessage(
                    'Field signs examined. Open the journal to record the raw clues.',
                  )
                }}
              >
                {state.inspectedVignetteIds.includes(activeFieldSign.vignetteId)
                  ? 'Review highlighted field signs'
                  : focusedFieldSignVignetteId === activeFieldSign.vignetteId
                    ? 'Examine highlighted field signs'
                    : 'Locate field signs'}
              </button>
            )}
          </div>

          <HabitatHud
            zones={FIRST_MISSION.zones}
            activeZoneId={activeZone.id}
            visitedZoneIds={state.visitedZoneIds}
            observationCount={state.observations.length}
            totalObservations={FIRST_MISSION.evidence.length}
            sceneMessage={sceneMessage}
            onZoneSelect={visitZone}
            onOpenJournal={() => setJournalOpen(true)}
            onStartOver={returnToBriefing}
          />

          {journalOpen && (
            <ObservationPanel
              zone={activeZone}
              evidence={activeEvidence}
              observations={state.observations}
              inspectedVignetteIds={state.inspectedVignetteIds}
              drafts={observationDrafts}
              canContinue={canUseJournalContinue}
              gateMessage={stageGate.message}
              continueLabel={journalContinueLabel}
              onDraftChange={(evidenceId, draft) =>
                setObservationDrafts((current) => ({
                  ...current,
                  [evidenceId]: draft,
                }))
              }
              onRecord={recordObservation}
              onReplay={requestReplay}
              onClose={() => setJournalOpen(false)}
              onContinue={() => {
                clearInteractionNotice()
                if (nextZone) {
                  visitZone(nextZone.id)
                } else {
                  dispatch({ type: 'continue' })
                  setJournalOpen(false)
                }
              }}
            />
          )}
        </main>
          )}

          {state.stage === 'connect' && (
        <FoodWebBuilder
          organisms={FIRST_MISSION.organisms}
          energyPrimer={FIRST_MISSION.energyPrimer}
          edges={state.foodWebEdges}
          roleAssignments={state.roleAssignments}
          selectedSourceId={selectedSourceId}
          gateMessage={stageGate.message}
          canContinue={stageGate.canContinue}
          onNodeTap={addFoodWebNode}
          onCancelConnection={() => setSelectedSourceId(null)}
          onRemoveEdge={removeFoodWebEdge}
          onUndo={() => dispatch({ type: 'undo-edge' })}
          onRoleChange={assignRole}
          onBack={() => {
            clearInteractionNotice()
            dispatch({ type: 'return-to-observe' })
          }}
          onContinue={() => {
            clearInteractionNotice()
            dispatch({ type: 'continue' })
          }}
        />
          )}

          {state.stage === 'explain' && (
        <CerWorkspace
          pathways={FIRST_MISSION.claimPathways}
          evidenceDefinitions={FIRST_MISSION.evidence}
          observations={state.observations}
          selectedPathwayId={state.selectedClaimPathwayId}
          claim={state.cer.claim}
          selectedEvidenceIds={state.cer.evidenceObservationIds}
          reasoning={state.cer.reasoning}
          onPathwayChange={choosePathway}
          onClaimChange={(claim) => dispatch({ type: 'update-cer', cer: { claim } })}
          onEvidenceToggle={toggleCerEvidence}
          onReasoningChange={(reasoning) => dispatch({ type: 'update-cer', cer: { reasoning } })}
          onBack={() => {
            clearInteractionNotice()
            dispatch({ type: 'return-to-connect' })
          }}
          onSubmit={submitCer}
        />
          )}

          {state.stage === 'results' && state.result && state.lastEvaluation && (
        <ResultsPanel
          mission={FIRST_MISSION}
          result={state.result}
          evaluation={state.lastEvaluation}
          debug={debugMode}
          showOptionalExit={showOptionalExit}
          optionalExitResponse={state.optionalExitResponse}
          onOptionalExitAttempt={(deerEnergyJ, wolfEnergyJ) =>
            dispatch({
              type: 'update-optional-exit-response',
              deerEnergyJ,
              wolfEnergyJ,
            })
          }
          onRevise={() => dispatch({ type: 'return-to-connect' })}
          onStartOver={returnToBriefing}
        />
          )}
        </>
      )}

      {showFeedback && state.lastEvaluation && (
        <FeedbackPanel
          evaluation={state.lastEvaluation}
          onRevise={reviseFromFeedback}
          onFinish={() => setShowFeedback(false)}
        />
      )}

      {interactionNotice && <p className="duplicate-edge-notice" role="status">{interactionNotice}</p>}
      {storageWarning && <p className="storage-warning" role="status">{storageWarning}</p>}
    </div>
  )
}
