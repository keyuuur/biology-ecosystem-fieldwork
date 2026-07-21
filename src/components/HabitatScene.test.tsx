import { StrictMode } from 'react'
import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { HabitatScene, type HabitatSceneProps } from './HabitatScene'

describe('HabitatScene lifecycle', () => {
  afterEach(() => {
    cleanup()
  })

  it('disposes superseded controllers during a React Strict Mode mount cycle', () => {
    const controllers: Array<{
      dispose: ReturnType<typeof vi.fn>
      focusEvidence: ReturnType<typeof vi.fn>
      goToZone: ReturnType<typeof vi.fn>
      replayVignette: ReturnType<typeof vi.fn>
    }> = []
    const controllerFactory: NonNullable<
      HabitatSceneProps['controllerFactory']
    > = () => {
      const controller = {
        dispose: vi.fn(),
        focusEvidence: vi.fn(),
        goToZone: vi.fn(),
        replayVignette: vi.fn(),
      }
      controllers.push(controller)
      return controller
    }

    const { unmount } = render(
      <StrictMode>
        <HabitatScene
          activeZoneId="meadow"
          replayRequest={null}
          fieldSignFocusRequest={null}
          onEvent={vi.fn()}
          controllerFactory={controllerFactory}
        />
      </StrictMode>,
    )

    expect(controllers).toHaveLength(2)
    expect(controllers[0].dispose).toHaveBeenCalledOnce()
    expect(controllers[1].dispose).not.toHaveBeenCalled()
    expect(controllers[1].goToZone).toHaveBeenCalledWith('meadow')

    unmount()

    expect(controllers[1].dispose).toHaveBeenCalledOnce()
  })
})
