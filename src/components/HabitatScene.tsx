import { useEffect, useRef } from 'react'

import { createSceneController, type SceneController } from '../scene/SceneController'
import type { SceneControllerOptions, SceneEvent } from '../scene/types'

type SceneControllerHandle = Pick<
  SceneController,
  'dispose' | 'focusEvidence' | 'goToZone' | 'replayVignette'
>

export interface HabitatSceneProps {
  activeZoneId: string
  replayRequest: { id: string; sequence: number } | null
  fieldSignFocusRequest: { id: string; sequence: number } | null
  onEvent: (event: SceneEvent) => void
  controllerFactory?: (options: SceneControllerOptions) => SceneControllerHandle
}

export function HabitatScene({
  activeZoneId,
  replayRequest,
  fieldSignFocusRequest,
  onEvent,
  controllerFactory = createSceneController,
}: HabitatSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const controllerRef = useRef<SceneControllerHandle | null>(null)
  const eventHandlerRef = useRef(onEvent)

  useEffect(() => {
    eventHandlerRef.current = onEvent
  }, [onEvent])

  useEffect(() => {
    const container = containerRef.current
    if (!container) {
      return
    }

    const controller = controllerFactory({
      container,
      onEvent: (event) => eventHandlerRef.current(event),
    })
    controllerRef.current = controller

    return () => {
      controllerRef.current = null
      controller.dispose()
    }
  }, [controllerFactory])

  useEffect(() => {
    controllerRef.current?.goToZone(activeZoneId)
  }, [activeZoneId])

  useEffect(() => {
    if (replayRequest) {
      controllerRef.current?.replayVignette(replayRequest.id)
    }
  }, [replayRequest])

  useEffect(() => {
    if (fieldSignFocusRequest) {
      controllerRef.current?.focusEvidence(fieldSignFocusRequest.id)
    }
  }, [fieldSignFocusRequest])

  return <div className="scene-canvas-host" ref={containerRef} data-testid="scene-host" />
}
