import { useState, type FormEvent } from 'react'

import type {
  FieldworkResult,
  MissionDefinition,
  MissionEvaluation,
  OptionalExitResponse,
} from '../mission/types'

interface ResultsPanelProps {
  mission: MissionDefinition
  result: FieldworkResult
  evaluation: MissionEvaluation
  debug: boolean
  showOptionalExit?: boolean
  optionalExitResponse?: OptionalExitResponse | null
  onOptionalExitAttempt?: (deerEnergyJ: string, wolfEnergyJ: string) => void
  onRevise: () => void
  onStartOver: () => void
}

function parseEnergy(value: string) {
  const normalized = value.trim().replaceAll(',', '')
  if (!/^\d+(?:\.\d+)?$/.test(normalized)) return null
  const amount = Number(normalized)
  return Number.isFinite(amount) && amount >= 0 ? amount : null
}

function OptionalEnergyExit({
  mission,
  savedResponse,
  onAttempt,
}: {
  mission: MissionDefinition
  savedResponse: OptionalExitResponse | null
  onAttempt: (deerEnergyJ: string, wolfEnergyJ: string) => void
}) {
  const [deerEnergyJ, setDeerEnergyJ] = useState(savedResponse?.deerEnergyJ ?? '')
  const [wolfEnergyJ, setWolfEnergyJ] = useState(savedResponse?.wolfEnergyJ ?? '')
  const [attempted, setAttempted] = useState(savedResponse?.attempted ?? false)
  const item = mission.optionalExitItem
  const deerAmount = parseEnergy(deerEnergyJ)
  const wolfAmount = parseEnergy(wolfEnergyJ)
  const inputsValid = deerAmount !== null && wolfAmount !== null
  const correct =
    inputsValid &&
    deerAmount === item.deerExpectedEnergyJ &&
    wolfAmount === item.wolfExpectedEnergyJ

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setAttempted(true)
    onAttempt(deerEnergyJ, wolfEnergyJ)
  }

  return (
    <section className="report-section optional-energy-exit" aria-labelledby="energy-exit-title">
      <p className="optional-chip">Optional · does not change mission completion</p>
      <h2 id="energy-exit-title">10% energy-transfer check</h2>
      <p>{item.prompt}</p>
      <p className="supporting-text">Practice only. No points or score are attached to this check.</p>
      <form onSubmit={submit} noValidate>
        <div className="energy-answer-grid">
          <label>
            <span><strong>Step 1:</strong> Energy available to deer</span>
            <span className="unit-input">
              <input
                inputMode="decimal"
                aria-label="Step 1: Energy available to deer, in joules"
                value={deerEnergyJ}
                onChange={(event) => setDeerEnergyJ(event.target.value)}
                aria-describedby="energy-exit-feedback"
              />
              <span aria-hidden="true">J</span>
            </span>
          </label>
          <label>
            <span><strong>Step 2:</strong> Energy available to wolf</span>
            <span className="unit-input">
              <input
                inputMode="decimal"
                aria-label="Step 2: Energy available to wolf, in joules"
                value={wolfEnergyJ}
                onChange={(event) => setWolfEnergyJ(event.target.value)}
                aria-describedby="energy-exit-feedback"
              />
              <span aria-hidden="true">J</span>
            </span>
          </label>
        </div>
        <button className="secondary-button" type="submit">
          {attempted ? 'Check again' : 'Check energy transfer'}
        </button>
      </form>

      <div
        id="energy-exit-feedback"
        className={`energy-exit-feedback${correct ? ' energy-exit-feedback--correct' : ''}`}
        role="status"
        aria-live="polite"
      >
        {!attempted && 'Use the 10% rule once for each arrow. No score is recorded.'}
        {attempted && !inputsValid && 'Enter a non-negative number in both boxes, then try again.'}
        {attempted && inputsValid && !correct && 'Not yet. Find 10% for plants → deer, then find 10% of that amount for deer → wolf.'}
        {attempted && correct && (
          <><strong>Both transfers are supported.</strong> {item.explanation}</>
        )}
      </div>
    </section>
  )
}

export function ResultsPanel({
  mission,
  result,
  evaluation,
  debug,
  showOptionalExit = false,
  optionalExitResponse = null,
  onOptionalExitAttempt,
  onRevise,
  onStartOver,
}: ResultsPanelProps) {
  const selectedPathway = mission.claimPathways.find((pathway) => pathway.id === result.selectedClaimPathwayId)
  const debugResult = optionalExitResponse
    ? { ...result, optionalExitResponse }
    : result

  return (
    <main className="results-screen">
      <section className="results-card" aria-labelledby="results-title">
        <p className="status-chip status-chip--mission-complete">Mission requirements complete</p>
        <h1 id="results-title">Field report ready for teacher review</h1>
        <p className="results-lede">You used observations to build a food web and explain one energy pathway.</p>

        <div className="results-summary-grid">
          <article><strong>{result.observations.length}</strong><span>evidence records</span></article>
          <article><strong>{result.foodWebEdges.length}</strong><span>energy arrows</span></article>
          <article><strong>{result.revisionCount}</strong><span>revisions</span></article>
        </div>

        <section className="report-section">
          <h2>Pathway explained</h2>
          <p>{selectedPathway?.title ?? result.cer.claim}</p>
        </section>

        <section className="report-section">
          <h2>Your CER</h2>
          <dl className="cer-report">
            <div><dt>Claim</dt><dd>{result.cer.claim}</dd></div>
            <div><dt>Reasoning</dt><dd>{result.cer.reasoning}</dd></div>
          </dl>
        </section>

        <section className="report-section">
          <h2>What the app checked</h2>
          <ul className="result-checks">
            {evaluation.criteria.map((criterion) => (
              <li key={criterion.id}>✓ {criterion.id === 'reasoning' ? 'Reasoning structure' : criterion.label}</li>
            ))}
          </ul>
          <p className="teacher-review-note">Automatic checks confirm required structure and evidence alignment, not scientific accuracy. Your teacher may review the science in your writing.</p>
        </section>

        {showOptionalExit && onOptionalExitAttempt && (
          <OptionalEnergyExit
            mission={mission}
            savedResponse={optionalExitResponse}
            onAttempt={onOptionalExitAttempt}
          />
        )}

        {debug && (
          <details className="debug-result">
            <summary>Teacher/debug result JSON</summary>
            <pre>{JSON.stringify(debugResult, null, 2)}</pre>
          </details>
        )}

        <div className="results-actions">
          <button className="secondary-button" type="button" onClick={onRevise}>Review my CER</button>
          <button className="primary-button" type="button" onClick={onStartOver}>Start a new mission</button>
        </div>
      </section>
    </main>
  )
}
