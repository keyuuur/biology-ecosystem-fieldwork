import type { MissionStage } from '../mission/types'

interface ProgressStepsProps {
  stage: MissionStage
}

const STEPS = [
  { stage: 'observe', label: 'Observe' },
  { stage: 'connect', label: 'Connect' },
  { stage: 'explain', label: 'Explain' },
] as const

const STAGE_INDEX: Record<MissionStage, number> = {
  briefing: -1,
  observe: 0,
  connect: 1,
  explain: 2,
  results: 3,
}

export function ProgressSteps({ stage }: ProgressStepsProps) {
  const activeIndex = STAGE_INDEX[stage]

  return (
    <ol className="progress-steps" aria-label="Mission progress">
      {STEPS.map((step, index) => {
        const state = index < activeIndex ? 'complete' : index === activeIndex ? 'current' : 'upcoming'
        return (
          <li
            className={`progress-step progress-step--${state}`}
            key={step.stage}
            aria-current={state === 'current' ? 'step' : undefined}
          >
            <span className="progress-number" aria-hidden="true">
              {state === 'complete' ? '✓' : index + 1}
            </span>
            <span>{step.label}</span>
          </li>
        )
      })}
    </ol>
  )
}
