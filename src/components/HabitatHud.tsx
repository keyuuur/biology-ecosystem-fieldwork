import type { ZoneDefinition } from '../mission/types'

interface HabitatHudProps {
  zones: ZoneDefinition[]
  activeZoneId: string | null
  visitedZoneIds: string[]
  observationCount: number
  totalObservations: number
  sceneMessage: string
  onZoneSelect: (zoneId: string) => void
  onOpenJournal: () => void
  onStartOver: () => void
}

export function HabitatHud({
  zones,
  activeZoneId,
  visitedZoneIds,
  observationCount,
  totalObservations,
  sceneMessage,
  onZoneSelect,
  onOpenJournal,
  onStartOver,
}: HabitatHudProps) {
  return (
    <div className="habitat-hud">
      <header className="field-header">
        <div>
          <p className="eyebrow">Temperate Meadow Field Site</p>
          <p className="scene-message" role="status">{sceneMessage}</p>
        </div>
        <div className="field-header-actions">
          <span className="evidence-count" aria-label={`${observationCount} of ${totalObservations} evidence records logged`}>
            Evidence {observationCount}/{totalObservations}
          </span>
          <button className="quiet-button" type="button" onClick={onStartOver}>Start over</button>
        </div>
      </header>

      <nav className="zone-nav" aria-label="Habitat stations">
        {zones.map((zone) => {
          const isActive = zone.id === activeZoneId
          const isVisited = visitedZoneIds.includes(zone.id)
          return (
            <button
              className={`zone-button${isActive ? ' zone-button--active' : ''}`}
              type="button"
              key={zone.id}
              onClick={() => onZoneSelect(zone.id)}
              aria-pressed={isActive}
            >
              <span>{zone.displayName.replace(' Station', '')}</span>
              <span className="zone-state">{isActive ? 'Viewing' : isVisited ? 'Visited ✓' : 'Visit'}</span>
            </button>
          )
        })}
      </nav>

      <button className="journal-button" type="button" onClick={onOpenJournal}>
        Open field journal
        <span aria-hidden="true">{observationCount}/{totalObservations}</span>
      </button>
    </div>
  )
}
