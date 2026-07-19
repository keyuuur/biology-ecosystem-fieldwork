export type ZoneId = 'meadow' | 'forest-edge' | 'water-edge'

export type AnimalId = 'deer' | 'fox' | 'wolf'

export type AnimalVignetteId =
  | 'deer-grazing'
  | 'fox-feeding'
  | 'wolf-feeding'

export type FieldSignVignetteId = 'mouse-seed-signs'

export type VignetteId = AnimalVignetteId | FieldSignVignetteId

export type EvidenceInspectionSource =
  | 'animal-animation'
  | 'field-sign'
  | 'model-placeholder'
  | 'reduced-motion'
  | 'accessible-fallback'

export type AnimalAnimationKey = 'idle' | 'walk' | 'eat'

export type SceneEvent =
  | {
      type: 'ready'
      loadedAnimalIds: AnimalId[]
      failedAnimalIds: AnimalId[]
    }
  | {
      type: 'load-progress'
      animalId: AnimalId
      loadedAssets: number
      totalAssets: number
      assetFraction: number
      overallFraction: number
    }
  | {
      type: 'animal-selected'
      animalId: AnimalId
      zoneId: ZoneId
    }
  | {
      type: 'evidence-inspected'
      vignetteId: VignetteId
      zoneId: ZoneId
      source: EvidenceInspectionSource
    }
  | {
      type: 'asset-failed'
      animalId: AnimalId
      message: string
    }
  | {
      type: 'fatal-error'
      message: string
    }

export type SceneEventListener = (event: SceneEvent) => void

export type SceneControllerOptions = {
  container: HTMLElement
  onEvent?: SceneEventListener
  reducedMotion?: boolean
}

export type RequiredAnimationInspection = {
  valid: boolean
  missing: readonly string[]
  resolved: Readonly<Record<AnimalAnimationKey, string>>
}
