import { act, cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { FIRST_MISSION } from '../mission/firstMission'
import type {
  FieldworkResult,
  MissionEvaluation,
  ObservationRecord,
} from '../mission/types'
import { FoodWebBuilder } from './FoodWebBuilder'
import { ObservationPanel, type ObservationDraft } from './ObservationPanel'
import { ResultsPanel } from './ResultsPanel'
import { CLOSE_VOCABULARY_EVENT, VocabularyHelp } from './VocabularyHelp'

const meadow = FIRST_MISSION.zones[0]
const deerEvidence = FIRST_MISSION.evidence[0]

afterEach(cleanup)

const completeEvaluation: MissionEvaluation = {
  status: 'mission-complete',
  teacherReviewRequired: true,
  summary: 'Mission requirements complete.',
  criteria: [
    { id: 'reasoning', label: 'Reasoning', state: 'complete', message: 'Required structure is present.' },
  ],
}

const result: FieldworkResult = {
  schemaVersion: 2,
  sessionId: 'anonymous-test',
  missionId: FIRST_MISSION.id,
  status: 'mission-complete',
  observations: [],
  foodWebEdges: [],
  roleAssignments: FIRST_MISSION.expectedRoles,
  selectedClaimPathwayId: FIRST_MISSION.claimPathways[0].id,
  cer: {
    claim: 'Energy moves from meadow plants to deer and then to wolves.',
    evidenceObservationIds: [],
    reasoning: 'Feeding transfers stored energy from meadow plants to deer and then wolves.',
  },
  revisionCount: 1,
  teacherReviewRequired: true,
}

function JournalHarness({ inspected = false }: { inspected?: boolean }) {
  const [open, setOpen] = useState(false)
  const [drafts, setDrafts] = useState<Record<string, ObservationDraft>>({})
  return (
    <div className="fieldwork-app">
      <button type="button" onClick={() => setOpen(true)}>Open journal</button>
      {open && (
        <ObservationPanel
          zone={meadow}
          evidence={[deerEvidence]}
          observations={[]}
          inspectedVignetteIds={inspected ? [deerEvidence.vignetteId] : []}
          drafts={drafts}
          canContinue={false}
          gateMessage="Record this station's evidence."
          continueLabel="Next: Forest-Edge"
          onDraftChange={(id, draft) => setDrafts((current) => ({ ...current, [id]: draft }))}
          onRecord={vi.fn()}
          onReplay={vi.fn()}
          onClose={() => setOpen(false)}
          onContinue={vi.fn()}
        />
      )}
    </div>
  )
}

describe('curriculum-tightened student UI', () => {
  it('hides evidence tokens until inspection and restores focus after Escape', async () => {
    const user = userEvent.setup()
    render(<JournalHarness />)
    const trigger = screen.getByRole('button', { name: 'Open journal' })
    await user.click(trigger)

    const dialog = screen.getByRole('dialog', { name: 'Field journal' })
    expect(within(dialog).getByText('Evidence choices are hidden.')).toBeInTheDocument()
    expect(within(dialog).getByRole('heading', { name: 'Meadow Station behavior' })).toBeInTheDocument()
    expect(within(dialog).queryByRole('heading', { name: deerEvidence.title })).not.toBeInTheDocument()
    expect(within(dialog).queryByLabelText(deerEvidence.tokenSlots[0].options[0].label)).not.toBeInTheDocument()
    expect(trigger).toHaveAttribute('aria-hidden', 'true')

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: 'Field journal' })).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
    expect(trigger).not.toHaveAttribute('aria-hidden')
  })

  it('shows raw evidence tokens after inspection but withholds the inference until saved', async () => {
    const user = userEvent.setup()
    render(<JournalHarness inspected />)
    await user.click(screen.getByRole('button', { name: 'Open journal' }))
    const dialog = screen.getByRole('dialog', { name: 'Field journal' })

    expect(within(dialog).getByLabelText(deerEvidence.tokenSlots[0].options[0].label)).toBeInTheDocument()
    expect(within(dialog).getByRole('heading', { name: deerEvidence.title })).toBeInTheDocument()
    expect(within(dialog).queryByText(deerEvidence.inferenceText)).not.toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Next: Forest-Edge' })).toBeDisabled()

    const observedBehavior = within(dialog).getByLabelText(
      deerEvidence.tokenSlots[0].options[0].label,
    )
    await user.click(observedBehavior)
    expect(observedBehavior).toHaveFocus()

    const note = within(dialog).getByLabelText('Optional field note')
    await user.click(note)
    await user.type(note, 'Visible chewing')
    expect(note).toHaveFocus()
    expect(note).toHaveValue('Visible chewing')
  })

  it('does not reveal a correct inference after mismatched evidence tokens are saved', () => {
    const wrongObservation: ObservationRecord = {
      id: 'wrong-deer-record',
      vignetteId: deerEvidence.vignetteId,
      subjectId: deerEvidence.subjectId,
      zoneId: deerEvidence.zoneId,
      kind: deerEvidence.kind,
      resourceId: deerEvidence.resourceId,
      selectedTokenIds: ['deer-alert', 'deer-near-water'],
      recordedAtMs: 1,
    }

    render(
      <div className="fieldwork-app">
        <ObservationPanel
          zone={meadow}
          evidence={[deerEvidence]}
          observations={[wrongObservation]}
          inspectedVignetteIds={[deerEvidence.vignetteId]}
          drafts={{}}
          canContinue
          gateMessage="Continue when ready."
          continueLabel="Next: Forest-Edge"
          onDraftChange={vi.fn()}
          onRecord={vi.fn()}
          onReplay={vi.fn()}
          onClose={vi.fn()}
          onContinue={vi.fn()}
        />
      </div>,
    )

    expect(screen.getByText('Revise this observation')).toBeInTheDocument()
    expect(screen.getByText(/do not yet match the visible evidence/i)).toBeInTheDocument()
    expect(screen.queryByText(deerEvidence.inferenceText)).not.toBeInTheDocument()
  })

  it('places the energy mechanism before arrow-building and uses paired role labels', () => {
    render(
      <FoodWebBuilder
        organisms={FIRST_MISSION.organisms}
        energyPrimer={FIRST_MISSION.energyPrimer}
        edges={[]}
        roleAssignments={{}}
        selectedSourceId={null}
        gateMessage="Add arrows."
        canContinue={false}
        onNodeTap={vi.fn()}
        onCancelConnection={vi.fn()}
        onRemoveEdge={vi.fn()}
        onUndo={vi.fn()}
        onRoleChange={vi.fn()}
        onBack={vi.fn()}
        onContinue={vi.fn()}
      />,
    )

    const primer = screen.getByRole('heading', { name: 'Where the food-web energy starts' }).closest('section')
    const arrowSection = screen.getByRole('heading', { name: '1. Add energy-flow arrows' }).closest('section')
    expect(primer).not.toBeNull()
    expect(arrowSection).not.toBeNull()
    expect(primer!.compareDocumentPosition(arrowSection!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(screen.getByText('Photosynthesis in meadow plants')).toBeInTheDocument()
    expect(screen.getByText(/not the whole ecosystem/i)).toBeInTheDocument()
    expect(screen.getAllByRole('option', { name: 'Producer / Autotroph' })).toHaveLength(5)
    expect(screen.getAllByRole('option', { name: 'Primary consumer / Herbivore' })).toHaveLength(5)
  })

  it('uses teacher-review result language and keeps the 10% check retryable and unscored', async () => {
    const user = userEvent.setup()
    const onAttempt = vi.fn()
    render(
      <ResultsPanel
        mission={FIRST_MISSION}
        result={result}
        evaluation={completeEvaluation}
        debug={false}
        showOptionalExit
        onOptionalExitAttempt={onAttempt}
        onRevise={vi.fn()}
        onStartOver={vi.fn()}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Field report ready for teacher review' })).toBeInTheDocument()
    expect(screen.getByText((_, element) => (
      element?.tagName === 'LI' && element.textContent?.includes('Reasoning structure') === true
    ))).toBeInTheDocument()
    expect(screen.getByText(/does not change mission completion/i)).toBeInTheDocument()

    await user.type(screen.getByLabelText(/Energy available to deer/i), '1000')
    await user.type(screen.getByLabelText(/Energy available to wolf/i), '100')
    await user.click(screen.getByRole('button', { name: 'Check energy transfer' }))

    expect(onAttempt).toHaveBeenCalledWith('1000', '100')
    expect(screen.getByText(/Both transfers are supported/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Check again' })).toBeInTheDocument()
    expect(screen.queryByText(/score/i)).toBeInTheDocument()
  })

  it('closes Word Help when a journal-open event is announced', async () => {
    const user = userEvent.setup()
    render(<VocabularyHelp entries={FIRST_MISSION.vocabulary} />)
    const summary = screen.getByText('Word help')
    await user.click(summary)
    expect(summary.closest('details')).toHaveAttribute('open')
    act(() => window.dispatchEvent(new Event(CLOSE_VOCABULARY_EVENT)))
    expect(summary.closest('details')).not.toHaveAttribute('open')
  })
})
