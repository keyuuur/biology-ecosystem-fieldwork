import type { MissionDefinition } from '../mission/types'

interface MissionBriefingProps {
  mission: MissionDefinition
  hasSavedDraft: boolean
  onBegin: () => void
  onResume: () => void
  onStartOver: () => void
}

export function MissionBriefing({
  mission,
  hasSavedDraft,
  onBegin,
  onResume,
  onStartOver,
}: MissionBriefingProps) {
  return (
    <main className="briefing-screen">
      <section className="briefing-card" aria-labelledby="mission-title">
        <p className="eyebrow">Field assignment · {mission.durationMinutes[0]}–{mission.durationMinutes[1]} minutes</p>
        <h1 id="mission-title">{mission.title}</h1>
        <p className="mission-prompt">“{mission.missionPrompt}”</p>
        <p className="temporal-note">{mission.temporalContext}</p>

        <div className="briefing-grid">
          <section aria-labelledby="field-plan-title">
            <h2 id="field-plan-title">Your field plan</h2>
            <ol className="briefing-steps">
              {mission.directions.map((direction) => (
                <li key={direction}>{direction}</li>
              ))}
            </ol>
          </section>

          <aside className="arrow-key" aria-labelledby="arrow-key-title">
            <span className="arrow-key-icon" aria-hidden="true">food → consumer</span>
            <h2 id="arrow-key-title">Read every arrow the same way</h2>
            <p>Energy moves from the food or source toward the organism that consumes it.</p>
          </aside>
        </div>

        {hasSavedDraft ? (
          <div className="briefing-actions">
            <button className="primary-button" type="button" onClick={onResume}>
              Resume saved fieldwork
            </button>
            <button className="secondary-button" type="button" onClick={onStartOver}>
              Start over
            </button>
          </div>
        ) : (
          <button className="primary-button briefing-start" type="button" onClick={onBegin}>
            Begin fieldwork
          </button>
        )}

        <p className="privacy-note">Anonymous practice · no login, name, score, or network submission</p>
      </section>
    </main>
  )
}
