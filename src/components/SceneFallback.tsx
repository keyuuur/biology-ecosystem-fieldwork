import type { EvidenceDefinition, ZoneDefinition } from '../mission/types'

interface SceneFallbackProps {
  zone: ZoneDefinition
  evidence: EvidenceDefinition[]
  reason: string
  onInspect: (vignetteId: string) => void
  onOpenJournal: () => void
}

export function SceneFallback({ zone, evidence, reason, onInspect, onOpenJournal }: SceneFallbackProps) {
  return (
    <section className="scene-fallback" aria-labelledby="fallback-title">
      <p className="eyebrow">Accessible field view</p>
      <h2 id="fallback-title">{zone.displayName}</h2>
      <p>{zone.shortDescription}</p>
      <p className="fallback-reason">The 3D view is unavailable: {reason}. You can still complete every learning step.</p>
      <div className="fallback-evidence-list">
        {evidence.map((item) => (
          <article key={item.id}>
            <span className="fallback-icon" aria-hidden="true">{item.kind === 'behavior' ? '◉' : '⌁'}</span>
            <div><h3>{item.title}</h3><p>{item.fallbackText}</p></div>
            <button className="secondary-button" type="button" onClick={() => onInspect(item.vignetteId)}>Inspect evidence</button>
          </article>
        ))}
      </div>
      <button className="primary-button" type="button" onClick={onOpenJournal}>Open field journal</button>
    </section>
  )
}
