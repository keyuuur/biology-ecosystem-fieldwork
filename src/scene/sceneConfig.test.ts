import { describe, expect, it } from 'vitest'

import {
  ANIMALS,
  REQUIRED_ANIMATION_NAMES,
  VIGNETTES,
  ZONE_IDS,
  inspectRequiredAnimationNames,
} from './sceneConfig'

describe('scene configuration', () => {
  it('requires exact, case-sensitive classroom animation names', () => {
    const exact = inspectRequiredAnimationNames([
      REQUIRED_ANIMATION_NAMES.idle,
      REQUIRED_ANIMATION_NAMES.walk,
      REQUIRED_ANIMATION_NAMES.eat,
      'Extra',
    ])
    const wrongCase = inspectRequiredAnimationNames(['idle', 'walk', 'eating'])

    expect(exact.valid).toBe(true)
    expect(exact.missing).toEqual([])
    expect(wrongCase.valid).toBe(false)
    expect(wrongCase.missing).toEqual([
      REQUIRED_ANIMATION_NAMES.idle,
      REQUIRED_ANIMATION_NAMES.walk,
      REQUIRED_ANIMATION_NAMES.eat,
    ])
  })

  it('uses stable lowercase asset paths inside the expected public folders', () => {
    expect(ANIMALS.map((animal) => animal.modelPath)).toEqual([
      '/assets/animals/deer/deer.gltf',
      '/assets/animals/fox/fox.gltf',
      '/assets/animals/wolf/wolf.gltf',
    ])
  })

  it('gives every animal one replay in its own habitat zone', () => {
    expect(VIGNETTES).toHaveLength(ANIMALS.length)
    ANIMALS.forEach((animal) => {
      const replay = VIGNETTES.find(
        (vignette) => vignette.animalId === animal.id,
      )
      expect(replay?.zoneId).toBe(animal.zoneId)
      expect(replay?.eatAt).toEqual(animal.position)
      expect(ZONE_IDS).toContain(animal.zoneId)
    })
  })
})
