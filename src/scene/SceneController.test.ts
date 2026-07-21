import { describe, expect, it, vi } from 'vitest'
import * as THREE from 'three'

import { SceneController } from './SceneController'
import {
  buildHabitat,
  disposeObjectResources,
  type HabitatEvidenceTarget,
} from './habitat'
import type {
  AnimalAnimationKey,
  AnimalId,
  AnimalVignetteId,
  SceneEvent,
  VignetteId,
  ZoneId,
} from './types'

type TestAnimal = {
  id: AnimalId
  zoneId: ZoneId
  root: THREE.Group
  mixer: null
  actions: null
  activeAction: null
  activeActionKey: AnimalAnimationKey | null
  groundOffsetY: number
  placeholder: boolean
}

type TestActiveVignette = {
  id: AnimalVignetteId
  animalId: AnimalId
  startedAtMs: number
  phase: AnimalAnimationKey
  inspectionEmitted: boolean
}

type SceneControllerHarness = {
  animals: Map<AnimalId, TestAnimal>
  activeVignettes: Map<AnimalId, TestActiveVignette>
  pendingVignettes: Map<AnimalId, AnimalVignetteId[]>
  evidenceTargets: Map<VignetteId, HabitatEvidenceTarget>
  onEvent: (event: SceneEvent) => void
  reducedMotion: boolean
  disposed: boolean
  renderer: object
  goToZone: ReturnType<typeof vi.fn>
  moveCamera: ReturnType<typeof vi.fn>
  focusEvidence(vignetteId: string): void
  replayVignette(vignetteId: string): void
  updateVignettes(nowMs: number): void
  startNextQueuedVignette(animalId: AnimalId): void
}

function makeAnimal(
  animalId: AnimalId,
  zoneId: ZoneId,
  placeholder = false,
): TestAnimal {
  return {
    id: animalId,
    zoneId,
    root: new THREE.Group(),
    mixer: null,
    actions: null,
    activeAction: null,
    activeActionKey: null,
    groundOffsetY: 0,
    placeholder,
  }
}

function makeHarness(events: SceneEvent[]): SceneControllerHarness {
  const controller = Object.create(
    SceneController.prototype,
  ) as unknown as SceneControllerHarness
  Object.assign(controller, {
    animals: new Map<AnimalId, TestAnimal>(),
    activeVignettes: new Map<AnimalId, TestActiveVignette>(),
    pendingVignettes: new Map<AnimalId, AnimalVignetteId[]>(),
    evidenceTargets: new Map<VignetteId, HabitatEvidenceTarget>(),
    onEvent: (event: SceneEvent) => events.push(event),
    reducedMotion: false,
    disposed: false,
    renderer: {},
    goToZone: vi.fn(),
    moveCamera: vi.fn(),
  })
  return controller
}

describe('SceneController evidence playback', () => {
  it('emits exactly once when an animal reaches its Eating phase', () => {
    const events: SceneEvent[] = []
    const controller = makeHarness(events)
    controller.animals.set('deer', makeAnimal('deer', 'meadow'))
    controller.activeVignettes.set('deer', {
      id: 'deer-grazing',
      animalId: 'deer',
      startedAtMs: 0,
      phase: 'walk',
      inspectionEmitted: false,
    })

    controller.updateVignettes(2_201)
    controller.updateVignettes(2_800)
    controller.updateVignettes(5_300)

    expect(events.filter((event) => event.type === 'evidence-inspected')).toEqual([
      {
        type: 'evidence-inspected',
        vignetteId: 'deer-grazing',
        zoneId: 'meadow',
        source: 'animal-animation',
      },
    ])
  })

  it('queues a replay requested before its animal finishes loading', () => {
    const events: SceneEvent[] = []
    const controller = makeHarness(events)

    controller.replayVignette('fox-feeding')

    expect(controller.pendingVignettes.get('fox')).toEqual(['fox-feeding'])
    expect(controller.activeVignettes.has('fox')).toBe(false)

    controller.animals.set('fox', makeAnimal('fox', 'forest-edge'))
    controller.startNextQueuedVignette('fox')

    expect(controller.pendingVignettes.has('fox')).toBe(false)
    expect(controller.activeVignettes.get('fox')?.id).toBe('fox-feeding')
    expect(controller.goToZone).toHaveBeenCalledWith('forest-edge')
  })

  it('uses the same inspection event for reduced motion and placeholders', () => {
    const reducedMotionEvents: SceneEvent[] = []
    const reducedMotionController = makeHarness(reducedMotionEvents)
    reducedMotionController.reducedMotion = true
    reducedMotionController.animals.set(
      'wolf',
      makeAnimal('wolf', 'water-edge'),
    )

    reducedMotionController.replayVignette('wolf-feeding')

    expect(reducedMotionEvents).toContainEqual({
      type: 'evidence-inspected',
      vignetteId: 'wolf-feeding',
      zoneId: 'water-edge',
      source: 'reduced-motion',
    })

    const placeholderEvents: SceneEvent[] = []
    const placeholderController = makeHarness(placeholderEvents)
    placeholderController.animals.set(
      'fox',
      makeAnimal('fox', 'forest-edge', true),
    )

    placeholderController.replayVignette('fox-feeding')

    expect(placeholderEvents).toContainEqual({
      type: 'evidence-inspected',
      vignetteId: 'fox-feeding',
      zoneId: 'forest-edge',
      source: 'model-placeholder',
    })
  })

  it('focuses a field-sign target without emitting an inspection event', () => {
    const events: SceneEvent[] = []
    const controller = makeHarness(events)
    const scene = new THREE.Scene()
    const habitat = buildHabitat(scene)
    const target = habitat.selectableEvidenceTargets[0]
    controller.evidenceTargets.set(target.vignetteId, target)

    controller.focusEvidence('mouse-seed-signs')

    expect(controller.moveCamera).toHaveBeenCalledOnce()
    expect(events).toEqual([])
    expect(
      target.root.getObjectByName('mouse-sign-inspection-ring')?.scale.x,
    ).toBeCloseTo(1.14)

    disposeObjectResources(scene)
  })
})
