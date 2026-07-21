import { describe, expect, it } from 'vitest'
import * as THREE from 'three'

import {
  buildHabitat,
  disposeObjectResources,
  getHabitatEvidenceTarget,
  setHabitatEvidenceFocus,
} from './habitat'

describe('habitat evidence targets', () => {
  it('builds a selectable mouse sign with tracks and visibly chewed seeds', () => {
    const scene = new THREE.Scene()
    const habitat = buildHabitat(scene)
    const target = habitat.selectableEvidenceTargets[0]

    expect(habitat.selectableEvidenceTargets).toHaveLength(1)
    expect(target.vignetteId).toBe('mouse-seed-signs')
    expect(target.zoneId).toBe('forest-edge')
    expect(target.root.name).toBe('mouse-burrow-clue')
    expect(target.root.getObjectByName('mouse-track')).toBeTruthy()
    expect(target.root.getObjectByName('mouse-track-print')).toBeTruthy()
    expect(target.root.getObjectByName('chewed-seed')).toBeTruthy()
    expect(target.root.getObjectByName('chewed-seed-half')).toBeTruthy()
    expect(target.root.getObjectByName('mouse-sign-inspection-ring')).toBeTruthy()

    disposeObjectResources(scene)
  })

  it('resolves evidence metadata from a raycast child object', () => {
    const scene = new THREE.Scene()
    const habitat = buildHabitat(scene)
    const target = habitat.selectableEvidenceTargets[0]
    const raycastChild = target.root.getObjectByName('mouse-track-print')

    expect(getHabitatEvidenceTarget(raycastChild ?? null)).toMatchObject({
      vignetteId: 'mouse-seed-signs',
      zoneId: 'forest-edge',
    })

    disposeObjectResources(scene)
  })

  it('visually emphasizes a focused evidence target without changing its metadata', () => {
    const scene = new THREE.Scene()
    const habitat = buildHabitat(scene)
    const target = habitat.selectableEvidenceTargets[0]
    const ring = target.root.getObjectByName('mouse-sign-inspection-ring')

    expect(ring).toBeInstanceOf(THREE.Mesh)
    setHabitatEvidenceFocus(target, true)
    expect(ring?.scale.x).toBeCloseTo(1.14)
    expect((ring as THREE.Mesh).material).toMatchObject({ opacity: 0.95 })
    expect(getHabitatEvidenceTarget(ring ?? null)).toMatchObject({
      vignetteId: 'mouse-seed-signs',
      zoneId: 'forest-edge',
    })

    setHabitatEvidenceFocus(target, false)
    expect(ring?.scale.x).toBe(1)
    expect((ring as THREE.Mesh).material).toMatchObject({ opacity: 0.62 })

    disposeObjectResources(scene)
  })
})
