import { useEffect, useRef } from 'react'

import { createSceneController, type SceneController } from '../scene/SceneController'
import type { SceneEvent } from '../scene/types'

interface HabitatSceneProps {
  activeZoneId: string
  replayRequest: { id: string; sequence: number } | null
  onEvent: (event: SceneEvent) => void
}

export function HabitatScene({ activeZoneId, replayRequest, onEvent }: HabitatSceneProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const controllerRef = useRef<SceneController | null>(null)
  const eventHandlerRef = useRef(onEvent)

  useEffect(() => {
    eventHandlerRef.current = onEvent
  }, [onEvent])

  useEffect(() => {
    const container = containerRef.current
    if (!container) {
      return
    }

    const controller = createSceneController({
      container,
      onEvent: (event) => eventHandlerRef.current(event),
    })
    controllerRef.current = controller

    return () => {
      controllerRef.current = null
      controller.dispose()
    }
  }, [])

  useEffect(() => {
    controllerRef.current?.goToZone(activeZoneId)
  }, [activeZoneId])

  useEffect(() => {
    if (replayRequest) {
      controllerRef.current?.replayVignette(replayRequest.id)
    }
  }, [replayRequest])

  return <div className="scene-canvas-host" ref={containerRef} data-testid="scene-host" />
}
