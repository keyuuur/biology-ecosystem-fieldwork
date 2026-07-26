import type {
  ClaimPathwayDefinition,
  EvidenceDefinition,
  ObservationRecord,
} from '../mission/types'

interface CerWorkspaceProps {
  pathways: ClaimPathwayDefinition[]
  evidenceDefinitions: EvidenceDefinition[]
  observations: ObservationRecord[]
  selectedPathwayId: string | null
  claim: string
  selectedEvidenceIds: string[]
  reasoning: string
  onPathwayChange: (pathwayId: string) => void
  onClaimChange: (claim: string) => void
  onEvidenceToggle: (observationId: string) => void
  onReasoningChange: (reasoning: string) => void
  onBack: () => void
  onSubmit: () => void
}

export function CerWorkspace({
  pathways,
  evidenceDefinitions,
  observations,
  selectedPathwayId,
  claim,
  selectedEvidenceIds,
  reasoning,
  onPathwayChange,
  onClaimChange,
  onEvidenceToggle,
  onReasoningChange,
  onBack,
  onSubmit,
}: CerWorkspaceProps) {
  return (
    <main className="workspace-screen">
      <section className="workspace-card cer-workspace" aria-labelledby="cer-title">
        <header className="workspace-header">
          <div>
            <p className="eyebrow">Explain your model</p>
            <h1 id="cer-title">Claim · Evidence · Reasoning</h1>
            <p>Use one pathway and the field evidence you recorded. Your writing remains available for teacher review.</p>
          </div>
        </header>

        <section className="cer-section" aria-labelledby="claim-title">
          <span className="cer-letter" aria-hidden="true">C</span>
          <div>
            <h2 id="claim-title">Claim</h2>
            <label>
              Pathway to explain
              <select value={selectedPathwayId ?? ''} onChange={(event) => onPathwayChange(event.target.value)}>
                <option value="" disabled>Choose one pathway</option>
                {pathways.map((pathway) => <option key={pathway.id} value={pathway.id}>{pathway.title}</option>)}
              </select>
            </label>
            <label>
              Editable claim
              <textarea value={claim} onChange={(event) => onClaimChange(event.target.value)} rows={3} maxLength={360} placeholder="Choose a pathway to begin your claim." />
            </label>
          </div>
        </section>

        <section className="cer-section" aria-labelledby="evidence-title">
          <span className="cer-letter" aria-hidden="true">E</span>
          <div>
            <h2 id="evidence-title">Evidence</h2>
            <p>Select two observations that directly support the pathway in your claim.</p>
            <div className="evidence-choice-grid">
              {observations.map((observation) => {
                const definition = evidenceDefinitions.find((item) => item.vignetteId === observation.vignetteId)
                const selectedTokens = definition?.tokenSlots
                  .flatMap((slot) => slot.options)
                  .filter((option) => observation.selectedTokenIds.includes(option.id))
                  .map((option) => option.label)
                return (
                  <label className={`evidence-choice${selectedEvidenceIds.includes(observation.id) ? ' evidence-choice--selected' : ''}`} key={observation.id}>
                    <input
                      type="checkbox"
                      checked={selectedEvidenceIds.includes(observation.id)}
                      onChange={() => onEvidenceToggle(observation.id)}
                    />
                    <span>
                      <strong>{definition?.title ?? observation.vignetteId}</strong>
                      <small>{selectedTokens?.join(' · ') || 'Recorded field evidence'}</small>
                    </span>
                  </label>
                )
              })}
            </div>
          </div>
        </section>

        <section className="cer-section" aria-labelledby="reasoning-title">
          <span className="cer-letter" aria-hidden="true">R</span>
          <div>
            <h2 id="reasoning-title">Reasoning</h2>
            <label>
              Explain why the observations support your claim
              <textarea
                value={reasoning}
                onChange={(event) => onReasoningChange(event.target.value)}
                rows={5}
                maxLength={700}
                placeholder="This evidence supports my claim because eating transfers energy from..."
              />
            </label>
            <p className="supporting-text">Automatic feedback checks the structure and evidence match. Your teacher may review the scientific quality of this writing.</p>
          </div>
        </section>

        <footer className="workspace-footer">
          <button className="secondary-button" type="button" onClick={onBack}>Back to food web</button>
          <button className="primary-button" type="button" onClick={onSubmit}>Check my explanation</button>
        </footer>
      </section>
    </main>
  )
}
