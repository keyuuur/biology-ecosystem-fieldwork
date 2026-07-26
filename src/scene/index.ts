export { SceneController, createSceneController } from './SceneController'
export {
  ANIMALS,
  ANIMAL_IDS,
  REQUIRED_ANIMATION_NAMES,
  VIGNETTES,
  VIGNETTE_IDS,
  ZONES,
  ZONE_IDS,
  getAnimalConfig,
  getVignetteConfig,
  getZoneConfig,
  inspectRequiredAnimationNames,
} from './sceneConfig'
export type {
  AnimalConfig,
  VignetteConfig,
  ZoneConfig,
} from './sceneConfig'
export type {
  AnimalAnimationKey,
  AnimalId,
  AnimalVignetteId,
  EvidenceInspectionSource,
  FieldSignVignetteId,
  RequiredAnimationInspection,
  SceneControllerOptions,
  SceneEvent,
  SceneEventListener,
  VignetteId,
  ZoneId,
} from './types'
