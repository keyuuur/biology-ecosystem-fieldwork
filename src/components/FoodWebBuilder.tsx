import { ORGANISM_ROLES } from '../mission/types'
import type { EnergyPrimer, FoodWebEdge, OrganismDefinition, OrganismRole } from '../mission/types'

const ROLE_LABELS: Record<OrganismRole, string> = {
  producer: 'Producer / Autotroph',
  'primary-consumer': 'Primary consumer / Herbivore',
  'secondary-consumer': 'Secondary consumer',
}

interface FoodWebBuilderProps {
  organisms: OrganismDefinition[]
  energyPrimer: EnergyPrimer
  edges: FoodWebEdge[]
  roleAssignments: Partial<Record<string, OrganismRole>>
  selectedSourceId: string | null
  gateMessage: string
  canContinue: boolean
  onNodeTap: (organismId: string) => void
  onCancelConnection: () => void
  onRemoveEdge: (edge: FoodWebEdge) => void
  onUndo: () => void
  onRoleChange: (organismId: string, role: OrganismRole) => void
  onBack: () => void
  onContinue: () => void
}

function displayName(organisms: OrganismDefinition[], organismId: string) {
  return organisms.find((organism) => organism.id === organismId)?.displayName ?? organismId
}

export function FoodWebBuilder({
  organisms,
  energyPrimer,
  edges,
  roleAssignments,
  selectedSourceId,
  gateMessage,
  canContinue,
  onNodeTap,
  onCancelConnection,
  onRemoveEdge,
  onUndo,
  onRoleChange,
  onBack,
  onContinue,
}: FoodWebBuilderProps) {
  return (
    <main className="workspace-screen">
      <section className="workspace-card" aria-labelledby="food-web-title">
        <header className="workspace-header">
          <div>
            <p className="eyebrow">Connect your evidence</p>
            <h1 id="food-web-title">Build the food web</h1>
            <p>Tap the food or source first, then tap the consumer. No dragging is required.</p>
          </div>
          <span className="arrow-key-icon" aria-label="Energy moves from food to consumer">food → consumer</span>
        </header>

        <section className="energy-primer" aria-labelledby="energy-primer-title">
          <div>
            <p className="eyebrow">Energy before arrows</p>
            <h2 id="energy-primer-title">Where the food-web energy starts</h2>
          </div>
          <ol className="energy-primer-chain" aria-label="Energy pathway into the food web">
            {energyPrimer.steps.map((step) => <li key={step}>{step}</li>)}
          </ol>
          <p>{energyPrimer.explanation}</p>
          <aside className="abiotic-note" aria-label="Ecosystem reminder">
            <strong>Food web ≠ whole ecosystem</strong>
            <span>{energyPrimer.abioticContext}</span>
          </aside>
        </section>

        <section aria-labelledby="organism-nodes-title">
          <div className="section-heading-row">
            <h2 id="organism-nodes-title">1. Add energy-flow arrows</h2>
            {selectedSourceId && (
              <button className="quiet-button" type="button" onClick={onCancelConnection}>
                Cancel selected source
              </button>
            )}
          </div>
          <p className="selection-instruction" role="status">
            {selectedSourceId
              ? `${displayName(organisms, selectedSourceId)} selected. Now choose the consumer.`
              : 'Choose the organism or plant that provides the energy.'}
          </p>
          <div className="organism-node-grid">
            {organisms.map((organism) => (
              <button
                className={`organism-node${selectedSourceId === organism.id ? ' organism-node--selected' : ''}`}
                type="button"
                key={organism.id}
                onClick={() => onNodeTap(organism.id)}
                aria-pressed={selectedSourceId === organism.id}
              >
                <span className={`organism-symbol organism-symbol--${organism.id}`} aria-hidden="true" />
                {organism.displayName}
              </button>
            ))}
          </div>
        </section>

        <section aria-labelledby="connections-title">
          <div className="section-heading-row">
            <h2 id="connections-title">Current arrows ({edges.length}/4)</h2>
            <button className="quiet-button" type="button" onClick={onUndo} disabled={edges.length === 0}>Undo last</button>
          </div>
          {edges.length === 0 ? (
            <p className="empty-state">No arrows yet. Begin with a food source.</p>
          ) : (
            <ul className="edge-list">
              {edges.map((edge) => (
                <li key={`${edge.fromId}->${edge.toId}`}>
                  <span>{displayName(organisms, edge.fromId)} <strong aria-label="energy flows to">→</strong> {displayName(organisms, edge.toId)}</span>
                  <button type="button" onClick={() => onRemoveEdge(edge)} aria-label={`Remove ${displayName(organisms, edge.fromId)} to ${displayName(organisms, edge.toId)} arrow`}>Remove</button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="role-title">
          <h2 id="role-title">2. Label each role in this pathway</h2>
          <p className="supporting-text">Use what each organism eats in this mission—not what it might eat in every ecosystem.</p>
          <div className="role-grid">
            {organisms.map((organism) => (
              <label className="role-field" key={organism.id}>
                <span>{organism.displayName}</span>
                <select
                  value={roleAssignments[organism.id] ?? ''}
                  onChange={(event) => onRoleChange(organism.id, event.target.value as OrganismRole)}
                >
                  <option value="" disabled>Choose a role</option>
                  {ORGANISM_ROLES.map((role) => (
                    <option value={role} key={role}>{ROLE_LABELS[role]}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </section>

        <footer className="workspace-footer">
          <button className="secondary-button" type="button" onClick={onBack}>Back to habitat</button>
          <div>
            <p role="status">{gateMessage}</p>
            <button className="primary-button" type="button" onClick={onContinue} disabled={!canContinue}>Write the CER</button>
          </div>
        </footer>
      </section>
    </main>
  )
}
