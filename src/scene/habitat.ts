import * as THREE from 'three'

import { ZONES } from './sceneConfig'
import type { VignetteId, ZoneId } from './types'

export type HabitatEvidenceTarget = {
  root: THREE.Object3D
  vignetteId: VignetteId
  zoneId: ZoneId
}

export type HabitatBuildResult = {
  selectableEvidenceTargets: readonly HabitatEvidenceTarget[]
}

export function setHabitatEvidenceFocus(
  target: HabitatEvidenceTarget,
  focused: boolean,
): void {
  const ring = target.root.getObjectByName('mouse-sign-inspection-ring')
  if (!(ring instanceof THREE.Mesh)) {
    return
  }

  ring.scale.setScalar(focused ? 1.14 : 1)
  const materials = Array.isArray(ring.material)
    ? ring.material
    : [ring.material]
  materials.forEach((material) => {
    if (material instanceof THREE.MeshBasicMaterial) {
      material.opacity = focused ? 0.95 : 0.62
    }
  })
}

export function getHabitatEvidenceTarget(
  object: THREE.Object3D | null,
): HabitatEvidenceTarget | undefined {
  let current = object
  while (current) {
    if (
      current.userData.vignetteId === 'mouse-seed-signs' &&
      current.userData.zoneId === 'forest-edge'
    ) {
      return {
        root: current,
        vignetteId: 'mouse-seed-signs',
        zoneId: 'forest-edge',
      }
    }
    current = current.parent
  }
  return undefined
}

function makeStandardMaterial(color: number): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, flatShading: true })
}

function addGround(scene: THREE.Scene): void {
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(23, 0.24, 10),
    makeStandardMaterial(0x776f57),
  )
  base.name = 'habitat-base'
  base.position.y = -0.16
  base.receiveShadow = true
  scene.add(base)

  const zoneColors: Readonly<Record<(typeof ZONES)[number]['id'], number>> = {
    meadow: 0x88a964,
    'forest-edge': 0x667b51,
    'water-edge': 0xa79267,
  }

  ZONES.forEach((zone, index) => {
    const patch = new THREE.Mesh(
      new THREE.BoxGeometry(7.25, 0.08, 9.5),
      makeStandardMaterial(zoneColors[zone.id]),
    )
    patch.name = `${zone.id}-ground`
    patch.position.set((index - 1) * 7.5, 0, 0)
    patch.receiveShadow = true
    scene.add(patch)
  })

  const water = new THREE.Mesh(
    new THREE.BoxGeometry(7.1, 0.09, 3.4),
    new THREE.MeshStandardMaterial({
      color: 0x72a8ad,
      roughness: 0.38,
      metalness: 0.05,
      transparent: true,
      opacity: 0.88,
    }),
  )
  water.name = 'water-edge-pool'
  water.position.set(7.5, 0.08, -2.95)
  water.receiveShadow = true
  scene.add(water)
}

function createPlantClue(): THREE.Group {
  const group = new THREE.Group()
  group.name = 'meadow-plants-clue'
  group.userData.clueId = 'meadow-plants'

  const stemMaterial = makeStandardMaterial(0x4e773f)
  const leafMaterial = makeStandardMaterial(0x75994f)

  for (let index = 0; index < 5; index += 1) {
    const plant = new THREE.Group()
    const x = (index % 3) * 0.32
    const z = Math.floor(index / 3) * 0.35
    const height = 0.45 + (index % 2) * 0.12
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.035, height, 6),
      stemMaterial,
    )
    stem.position.y = height / 2
    const leaves = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.34, 6),
      leafMaterial,
    )
    leaves.position.y = height
    leaves.rotation.z = index % 2 === 0 ? 0.3 : -0.3
    plant.position.set(x, 0, z)
    plant.add(stem, leaves)
    group.add(plant)
  }

  group.position.set(-5.35, 0.06, -0.25)
  return group
}

function createBurrowClue(): THREE.Group {
  const group = new THREE.Group()
  group.name = 'mouse-burrow-clue'
  group.userData.clueId = 'mouse-burrow'
  group.userData.vignetteId = 'mouse-seed-signs' satisfies VignetteId
  group.userData.zoneId = 'forest-edge' satisfies ZoneId

  const soil = new THREE.Mesh(
    new THREE.CylinderGeometry(0.7, 0.82, 0.16, 12),
    makeStandardMaterial(0x6f5437),
  )
  soil.position.y = 0.1

  const opening = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 16),
    makeStandardMaterial(0x2f2920),
  )
  opening.rotation.x = -Math.PI / 2
  opening.position.set(0, 0.19, -0.05)
  group.add(soil, opening)

  const seedMaterial = makeStandardMaterial(0xe1bb54)
  const seedInteriorMaterial = makeStandardMaterial(0xf3df9b)
  const seedPositions = [
    [-0.68, 0.13, 0.28],
    [-0.5, 0.13, 0.48],
    [0.55, 0.13, 0.32],
  ] as const
  seedPositions.forEach(([x, y, z], index) => {
    const seedPair = new THREE.Group()
    seedPair.name = 'chewed-seed'
    for (const side of [-1, 1] as const) {
      const seedHalf = new THREE.Mesh(
        new THREE.SphereGeometry(0.09, 7, 5),
        side === -1 ? seedMaterial : seedInteriorMaterial,
      )
      seedHalf.name = 'chewed-seed-half'
      seedHalf.scale.set(1.55, 0.55, 0.72)
      seedHalf.position.x = side * 0.09
      seedHalf.rotation.y = side * 0.28
      seedPair.add(seedHalf)
    }
    seedPair.position.set(x, y, z)
    seedPair.rotation.y = index * 0.55
    group.add(seedPair)
  })

  const mouseTrackMaterial = makeStandardMaterial(0x3f3428)
  const mouseTrackPositions = [
    [-1.05, 0.14, 0.82],
    [-0.72, 0.14, 0.67],
    [-0.38, 0.14, 0.48],
    [-0.05, 0.14, 0.3],
  ] as const
  mouseTrackPositions.forEach(([x, y, z], index) => {
    const track = new THREE.Group()
    track.name = 'mouse-track'
    for (const side of [-1, 1] as const) {
      const print = new THREE.Mesh(
        new THREE.CircleGeometry(0.075, 8),
        mouseTrackMaterial,
      )
      print.name = 'mouse-track-print'
      print.scale.set(0.65, 1, 1.1)
      print.rotation.x = -Math.PI / 2
      print.position.x = side * 0.075
      track.add(print)
    }
    track.position.set(x, y, z)
    track.rotation.y = -0.35 + index * 0.05
    group.add(track)
  })

  // A subtle ring makes the field sign discoverable without explaining it.
  const inspectionRing = new THREE.Mesh(
    new THREE.RingGeometry(0.88, 0.96, 24),
    new THREE.MeshBasicMaterial({
      color: 0xf0d56d,
      transparent: true,
      opacity: 0.62,
      side: THREE.DoubleSide,
    }),
  )
  inspectionRing.name = 'mouse-sign-inspection-ring'
  inspectionRing.rotation.x = -Math.PI / 2
  inspectionRing.position.y = 0.105
  group.add(inspectionRing)

  group.traverse((object) => {
    object.userData.clueId = 'mouse-burrow'
    object.userData.vignetteId = 'mouse-seed-signs' satisfies VignetteId
    object.userData.zoneId = 'forest-edge' satisfies ZoneId
  })

  group.position.set(1.05, 0.06, -0.35)
  return group
}

function createTrackClue(): THREE.Group {
  const group = new THREE.Group()
  group.name = 'deer-tracks-and-fur-clue'
  group.userData.clueId = 'deer-tracks-and-fur'
  const trackMaterial = makeStandardMaterial(0x574936)

  const trackPositions = [
    [-0.32, 0.12, 0],
    [0.3, 0.12, 0.36],
    [-0.22, 0.12, 0.75],
  ] as const
  trackPositions.forEach(([x, y, z], index) => {
    const track = new THREE.Mesh(
      new THREE.CircleGeometry(0.16, 8),
      trackMaterial,
    )
    track.scale.set(0.55, 1, 1.25)
    track.rotation.x = -Math.PI / 2
    track.rotation.z = index % 2 === 0 ? 0.22 : -0.18
    track.position.set(x, y, z)
    group.add(track)
  })

  const furMaterial = makeStandardMaterial(0xd8c7aa)
  for (let index = 0; index < 4; index += 1) {
    const fur = new THREE.Mesh(
      new THREE.ConeGeometry(0.035, 0.32, 4),
      furMaterial,
    )
    fur.rotation.z = Math.PI / 2 + index * 0.16
    fur.position.set(0.62 + index * 0.06, 0.2, 0.65 + index * 0.04)
    group.add(fur)
  }

  group.position.set(8.15, 0, 0.25)
  return group
}

function addForestEdge(scene: THREE.Scene): void {
  const trunkMaterial = makeStandardMaterial(0x66503b)
  const canopyMaterial = makeStandardMaterial(0x486844)
  const treePositions = [-2.8, -1.35, 0.1, 1.55, 2.85]

  treePositions.forEach((x, index) => {
    const tree = new THREE.Group()
    tree.name = 'forest-edge-tree'
    const trunkHeight = 1.8 + (index % 2) * 0.35
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.17, 0.24, trunkHeight, 7),
      trunkMaterial,
    )
    trunk.position.y = trunkHeight / 2
    trunk.castShadow = true
    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(0.9, 2.15, 7),
      canopyMaterial,
    )
    canopy.position.y = trunkHeight + 0.7
    canopy.castShadow = true
    tree.position.set(x, 0.07, -3.65 + (index % 2) * 0.25)
    tree.add(trunk, canopy)
    scene.add(tree)
  })
}

function addWaterEdgeReeds(scene: THREE.Scene): void {
  const reedMaterial = makeStandardMaterial(0x657946)
  for (let index = 0; index < 9; index += 1) {
    const reed = new THREE.Mesh(
      new THREE.CylinderGeometry(0.025, 0.035, 0.7 + (index % 3) * 0.12, 5),
      reedMaterial,
    )
    reed.name = 'water-edge-reed'
    reed.position.set(
      4.7 + (index % 5) * 1.2,
      0.42,
      -1.4 + Math.floor(index / 5) * 0.32,
    )
    scene.add(reed)
  }
}

export function buildHabitat(scene: THREE.Scene): HabitatBuildResult {
  scene.background = new THREE.Color(0xd9e7df)
  scene.fog = new THREE.Fog(0xd9e7df, 19, 35)

  const hemisphere = new THREE.HemisphereLight(0xf4fbf6, 0x4d543e, 2.1)
  hemisphere.name = 'habitat-hemisphere-light'
  scene.add(hemisphere)

  const sunlight = new THREE.DirectionalLight(0xfff1cf, 2.3)
  sunlight.name = 'habitat-sunlight'
  sunlight.position.set(-7, 12, 8)
  sunlight.castShadow = true
  sunlight.shadow.mapSize.set(1024, 1024)
  sunlight.shadow.camera.left = -14
  sunlight.shadow.camera.right = 14
  sunlight.shadow.camera.top = 10
  sunlight.shadow.camera.bottom = -10
  scene.add(sunlight)

  addGround(scene)
  addForestEdge(scene)
  addWaterEdgeReeds(scene)
  const mouseBurrowClue = createBurrowClue()
  scene.add(createPlantClue(), mouseBurrowClue, createTrackClue())

  return {
    selectableEvidenceTargets: [
      {
        root: mouseBurrowClue,
        vignetteId: 'mouse-seed-signs',
        zoneId: 'forest-edge',
      },
    ],
  }
}

export function createAnimalPlaceholder(
  label: string,
  color: number,
): THREE.Group {
  const group = new THREE.Group()
  group.name = `${label.toLowerCase()}-placeholder`

  const bodyMaterial = makeStandardMaterial(color)
  const darkMaterial = makeStandardMaterial(0x3d3932)
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.78, 10, 7),
    bodyMaterial,
  )
  body.name = 'placeholder-body'
  body.scale.set(1.35, 0.72, 0.68)
  body.position.y = 0.92
  body.castShadow = true
  group.add(body)

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 9, 6),
    bodyMaterial,
  )
  head.name = 'placeholder-head'
  head.position.set(1.05, 1.1, 0)
  head.castShadow = true
  group.add(head)

  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 7, 5),
    darkMaterial,
  )
  nose.position.set(1.38, 1.04, 0)
  group.add(nose)

  const legGeometry = new THREE.CylinderGeometry(0.09, 0.11, 0.7, 6)
  const legPositions = [
    [-0.62, 0.4, -0.35],
    [-0.62, 0.4, 0.35],
    [0.55, 0.4, -0.35],
    [0.55, 0.4, 0.35],
  ] as const
  legPositions.forEach(([x, y, z]) => {
    const leg = new THREE.Mesh(legGeometry, bodyMaterial)
    leg.position.set(x, y, z)
    leg.castShadow = true
    group.add(leg)
  })

  return group
}

export function disposeObjectResources(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>()
  const materials = new Set<THREE.Material>()
  const textures = new Set<THREE.Texture>()

  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) {
      return
    }

    geometries.add(object.geometry)
    const objectMaterials = Array.isArray(object.material)
      ? object.material
      : [object.material]
    objectMaterials.forEach((material) => {
      materials.add(material)
      Object.values(material).forEach((value) => {
        if (value instanceof THREE.Texture) {
          textures.add(value)
        }
      })
    })
  })

  textures.forEach((texture) => texture.dispose())
  materials.forEach((material) => material.dispose())
  geometries.forEach((geometry) => geometry.dispose())
}
