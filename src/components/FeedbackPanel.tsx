import { useCallback, useRef } from 'react'

import type { MissionEvaluation } from '../mission/types'
import { useModalDialog } from './useModalDialog'

interface FeedbackPanelProps {
  evaluation: MissionEvaluation
  onRevise: () => void
  onFinish: () => void
}

export function FeedbackPanel({ evaluation, onRevise, onFinish }: FeedbackPanelProps) {
  const complete = evaluation.status === 'mission-complete'
  const panelRef = useRef<HTMLElement>(null)
  const escape = useCallback(() => {
    if (complete) onFinish()
    else onRevise()
  }, [complete, onFinish, onRevise])
  useModalDialog(panelRef, escape)

  return (
    <div className="modal-backdrop" role="presentation">
      <section ref={panelRef} className="feedback-panel" role="dialog" aria-modal="true" aria-labelledby="feedback-title" tabIndex={-1}>
        <p className={`status-chip status-chip--${evaluation.status}`}>
          {complete ? 'Mission requirements complete' : 'Needs revision'}
        </p>
        <h2 id="feedback-title">{complete ? 'Evidence trail ready for teacher review' : 'Your next revision'}</h2>
        <p className="feedback-summary">{evaluation.summary}</p>
        <ul className="criteria-list">
          {evaluation.criteria.map((criterion) => (
            <li className={`criterion criterion--${criterion.state}`} key={criterion.id}>
              <span className="criterion-icon" aria-hidden="true">{criterion.state === 'complete' ? '✓' : criterion.state === 'revise' ? '↻' : '○'}</span>
              <span>
                <strong>{criterion.id === 'reasoning' ? 'Reasoning structure' : criterion.label}</strong>
                <small>{criterion.message}</small>
              </span>
            </li>
          ))}
        </ul>
        <p className="teacher-review-note">Automatic checks confirm required structure and evidence alignment, not scientific accuracy. Your teacher may review the science in your writing.</p>
        <div className="feedback-actions">
          {!complete && <button className="primary-button" type="button" onClick={onRevise}>Revise my work</button>}
          {complete && <button className="primary-button" type="button" onClick={onFinish}>View field report</button>}
        </div>
      </section>
    </div>
  )
}
