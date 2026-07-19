import { useEffect, useRef } from 'react'

import type { EvidenceDefinition, ObservationRecord, ZoneDefinition } from '../mission/types'
import { CLOSE_VOCABULARY_EVENT } from './VocabularyHelp'
import { useModalDialog } from './useModalDialog'

export type ObservationDraft = {
  selectedTokenIds: string[]
  note: string
}

interface ObservationPanelProps {
  zone: ZoneDefinition
  evidence: EvidenceDefinition[]
  observations: ObservationRecord[]
  inspectedVignetteIds: string[]
  drafts: Record<string, ObservationDraft>
  canContinue: boolean
  gateMessage: string
  continueLabel: string
  onDraftChange: (evidenceId: string, draft: ObservationDraft) => void
  onRecord: (evidenceId: string) => void
  onReplay: (vignetteId: string) => void
  onClose: () => void
  onContinue: () => void
}

export function ObservationPanel({
  zone,
  evidence,
  observations,
  inspectedVignetteIds,
  drafts,
  canContinue,
  gateMessage,
  continueLabel,
  onDraftChange,
  onRecord,
  onReplay,
  onClose,
  onContinue,
}: ObservationPanelProps) {
  const panelRef = useRef<HTMLElement>(null)
  useModalDialog(panelRef, onClose)

  useEffect(() => {
    window.dispatchEvent(new Event(CLOSE_VOCABULARY_EVENT))
  }, [])

  return (
    <aside
      className="journal-panel"
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="journal-title"
      tabIndex={-1}
    >
      <div className="panel-handle" aria-hidden="true" />
      <header className="panel-header">
        <div>
          <p className="eyebrow">{zone.displayName}</p>
          <h2 id="journal-title">Field journal</h2>
          <p>{zone.fieldNote}</p>
        </div>
        <div className="panel-header-actions">
          <button
            className="primary-button panel-next-button"
            type="button"
            onClick={onContinue}
            disabled={!canContinue}
          >
            {continueLabel}
          </button>
          <button className="close-button" type="button" onClick={onClose} aria-label="Close field journal">×</button>
        </div>
      </header>

      <div className="observation-list">
        {evidence.map((item) => {
          const saved = observations.find((observation) => observation.vignetteId === item.vignetteId)
          const inspected = inspectedVignetteIds.includes(item.vignetteId)
          const displayTitle = inspected
            ? item.title
            : `${zone.displayName} ${item.kind === 'behavior' ? 'behavior' : 'field sign'}`
          const draft = drafts[item.id] ?? {
            selectedTokenIds: saved?.selectedTokenIds ?? [],
            note: saved?.studentNote ?? '',
          }
          const hasTokenForEverySlot = item.tokenSlots.every((slot) =>
            slot.options.some((option) => draft.selectedTokenIds.includes(option.id)),
          )
          const savedMatchesExpected = saved !== undefined &&
            saved.selectedTokenIds.length === item.expectedTokenIds.length &&
            item.expectedTokenIds.every((tokenId) => saved.selectedTokenIds.includes(tokenId))

          return (
            <form
              className={`observation-card${saved ? ' observation-card--saved' : ''}`}
              key={item.id}
              onSubmit={(event) => {
                event.preventDefault()
                onRecord(item.id)
              }}
            >
              <div className="observation-card-heading">
                <div>
                  <p className="evidence-kind">{item.kind === 'behavior' ? 'Animal behavior' : 'Field sign'}</p>
                  <h3>{displayTitle}</h3>
                </div>
                {saved && <span className="saved-chip">Recorded ✓</span>}
              </div>

              <button
                className="replay-button"
                type="button"
                onClick={() => {
                  onReplay(item.vignetteId)
                  onClose()
                }}
              >
                {inspected
                  ? item.kind === 'behavior' ? 'Replay behavior' : 'Inspect signs again'
                  : item.kind === 'behavior' ? 'Inspect behavior' : 'Inspect signs'}
              </button>

              {!inspected ? (
                <div className="evidence-locked" role="status">
                  <strong>Evidence choices are hidden.</strong>
                  <span>Inspect this behavior or field sign in the habitat first.</span>
                </div>
              ) : (
                <>
                  <p className="scene-cue">What did you notice? Record the visible clues, then make your inference.</p>
                  {item.tokenSlots.map((slot) => (
                    <fieldset key={slot.id}>
                      <legend>{slot.prompt}</legend>
                      {slot.options.map((option) => (
                        <label className="choice-row" key={option.id}>
                          <input
                            type="radio"
                            name={`token-${item.id}-${slot.id}`}
                            value={option.id}
                            checked={draft.selectedTokenIds.includes(option.id)}
                            onChange={() => {
                              const slotOptionIds = new Set(slot.options.map((candidate) => candidate.id))
                              onDraftChange(item.id, {
                                ...draft,
                                selectedTokenIds: [
                                  ...draft.selectedTokenIds.filter((tokenId) => !slotOptionIds.has(tokenId)),
                                  option.id,
                                ],
                              })
                            }}
                          />
                          <span>{option.label}</span>
                        </label>
                      ))}
                    </fieldset>
                  ))}

                  <label className="note-field">
                    Optional field note
                    <textarea
                      value={draft.note}
                      onChange={(event) => onDraftChange(item.id, { ...draft, note: event.target.value })}
                      maxLength={240}
                      rows={2}
                      placeholder="What detail helped you decide?"
                    />
                  </label>

                  <button className="secondary-button record-button" type="submit" disabled={!hasTokenForEverySlot}>
                    {saved ? 'Update observation' : 'Record observation'}
                  </button>
                </>
              )}

              {saved && savedMatchesExpected && (
                <div className="evidence-inference" aria-label="Recorded evidence inference">
                  <strong>Evidence-supported relationship</strong>
                  <span>{item.inferenceText}</span>
                </div>
              )}

              {saved && !savedMatchesExpected && (
                <div className="evidence-inference evidence-inference--revise" aria-label="Recorded evidence feedback">
                  <strong>Revise this observation</strong>
                  <span>These selections do not yet match the visible evidence. Inspect the station again and update the record.</span>
                </div>
              )}
            </form>
          )
        })}
      </div>

      <footer className="panel-footer">
        <p role="status">{gateMessage}</p>
      </footer>
    </aside>
  )
}
