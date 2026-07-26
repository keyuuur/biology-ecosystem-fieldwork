import type {
  AnimalAnimationKey,
  AnimalId,
  AnimalVignetteId,
  RequiredAnimationInspection,
  ZoneId,
} from './types'

type Vector3Tuple = readonly [number, number, number]

export type ZoneConfig = {
  id: ZoneId
  label: string
  cameraPosition: Vector3Tuple
  cameraTarget: Vector3Tuple
}

export type AnimalConfig = {
  id: AnimalId
  label: string
  zoneId: ZoneId
  modelPath: string
  position: Vector3Tuple
  rotationY: number
  scale: number
  placeholderColor: number
}

export type VignetteConfig = {
  id: AnimalVignetteId
  animalId: AnimalId
  zoneId: ZoneId
  walkFrom: Vector3Tuple
  eatAt: Vector3Tuple
  walkSeconds: number
  eatSeconds: number
}

export const ZONE_IDS = [
  'meadow',
  'forest-edge',
  'water-edge',
] as const satisfies readonly ZoneId[]

export const ANIMAL_IDS = [
  'deer',
  'fox',
  'wolf',
] as const satisfies readonly AnimalId[]

export const VIGNETTE_IDS = [
  'deer-grazing',
  'fox-feeding',
  'wolf-feeding',
] as const satisfies readonly AnimalVignetteId[]

export const REQUIRED_ANIMATION_NAMES = {
  idle: 'Idle',
  walk: 'Walk',
  eat: 'Eating',
} as const satisfies Readonly<Record<AnimalAnimationKey, string>>

export const ZONES: readonly ZoneConfig[] = [
  {
    id: 'meadow',
    label: 'Meadow',
    cameraPosition: [-7, 4.8, 8],
    cameraTarget: [-7, 1, 0],
  },
  {
    id: 'forest-edge',
    label: 'Forest Edge',
    cameraPosition: [0, 4.8, 8],
    cameraTarget: [0, 1, 0],
  },
  {
    id: 'water-edge',
    label: 'Water Edge',
    cameraPosition: [7, 4.8, 8],
    cameraTarget: [7, 1, 0],
  },
] as const

export const ANIMALS: readonly AnimalConfig[] = [
  {
    id: 'deer',
    label: 'Deer',
    zoneId: 'meadow',
    modelPath: '/assets/animals/deer/deer.gltf',
    position: [-6.2, 0, -0.2],
    rotationY: Math.PI / 2,
    scale: 0.62,
    placeholderColor: 0x9a6f45,
  },
  {
    id: 'fox',
    label: 'Fox',
    zoneId: 'forest-edge',
    modelPath: '/assets/animals/fox/fox.gltf',
    position: [0.3, 0, -0.25],
    rotationY: Math.PI / 2,
    scale: 0.64,
    placeholderColor: 0xb96035,
  },
  {
    id: 'wolf',
    label: 'Wolf',
    zoneId: 'water-edge',
    modelPath: '/assets/animals/wolf/wolf.gltf',
    position: [7.2, 0, -0.25],
    rotationY: Math.PI / 2,
    scale: 0.64,
    placeholderColor: 0x77828a,
  },
] as const

export const VIGNETTES: readonly VignetteConfig[] = [
  {
    id: 'deer-grazing',
    animalId: 'deer',
    zoneId: 'meadow',
    walkFrom: [-8.2, 0, -0.2],
    eatAt: [-6.2, 0, -0.2],
    walkSeconds: 2.2,
    eatSeconds: 3,
  },
  {
    id: 'fox-feeding',
    animalId: 'fox',
    zoneId: 'forest-edge',
    walkFrom: [-1.7, 0, -0.25],
    eatAt: [0.3, 0, -0.25],
    walkSeconds: 2.2,
    eatSeconds: 3,
  },
  {
    id: 'wolf-feeding',
    animalId: 'wolf',
    zoneId: 'water-edge',
    walkFrom: [5.2, 0, -0.25],
    eatAt: [7.2, 0, -0.25],
    walkSeconds: 2.2,
    eatSeconds: 3,
  },
] as const

export function inspectRequiredAnimationNames(
  availableNames: readonly string[],
): RequiredAnimationInspection {
  const available = new Set(availableNames)
  const missing = Object.values(REQUIRED_ANIMATION_NAMES).filter(
    (name) => !available.has(name),
  )

  return {
    valid: missing.length === 0,
    missing,
    resolved: REQUIRED_ANIMATION_NAMES,
  }
}

export function getZoneConfig(zoneId: string): ZoneConfig | undefined {
  return ZONES.find((zone) => zone.id === zoneId)
}

export function getAnimalConfig(
  animalId: string,
): AnimalConfig | undefined {
  return ANIMALS.find((animal) => animal.id === animalId)
}

export function getVignetteConfig(
  vignetteId: string,
): VignetteConfig | undefined {
  return VIGNETTES.find(
    (vignette) =>
      vignette.id === vignetteId || vignette.animalId === vignetteId,
  )
}
