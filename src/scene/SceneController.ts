import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

import {
  ANIMALS,
  ANIMAL_IDS,
  REQUIRED_ANIMATION_NAMES,
  getAnimalConfig,
  getVignetteConfig,
  getZoneConfig,
  inspectRequiredAnimationNames,
} from './sceneConfig'
import {
  buildHabitat,
  createAnimalPlaceholder,
  disposeObjectResources,
  getHabitatEvidenceTarget,
  setHabitatEvidenceFocus,
  type HabitatEvidenceTarget,
} from './habitat'
import type {
  AnimalAnimationKey,
  AnimalId,
  AnimalVignetteId,
  EvidenceInspectionSource,
  SceneControllerOptions,
  SceneEvent,
  VignetteId,
  ZoneId,
} from './types'

type AnimalActions = Readonly<Record<AnimalAnimationKey, THREE.AnimationAction>>

type AnimalRecord = {
  id: AnimalId
  zoneId: ZoneId
  root: THREE.Group
  mixer: THREE.AnimationMixer | null
  actions: AnimalActions | null
  activeAction: THREE.AnimationAction | null
  activeActionKey: AnimalAnimationKey | null
  groundOffsetY: number
  placeholder: boolean
}

type CameraTransition = {
  startedAtMs: number
  durationMs: number
  fromPosition: THREE.Vector3
  toPosition: THREE.Vector3
  fromTarget: THREE.Vector3
  toTarget: THREE.Vector3
}

type ActiveVignette = {
  id: AnimalVignetteId
  animalId: AnimalId
  startedAtMs: number
  phase: AnimalAnimationKey
  inspectionEmitted: boolean
}

const CAMERA_TRANSITION_MS = 720
const MAX_PIXEL_RATIO = 1.75
const LANDSCAPE_CAMERA_FOV = 42
const PORTRAIT_CAMERA_FOV = 52

export type SceneControllerDiagnostics = {
  constructedControllers: number
  disposedControllers: number
  activeControllers: number
  activeRenderLoops: number
  activeCanvases: number
  activeWebglContexts: number
  activePointerListeners: number
  activeResizeListeners: number
  activeOrientationListeners: number
  activeMotionPreferenceListeners: number
  activeResizeObservers: number
}

const sceneDiagnostics: SceneControllerDiagnostics = {
  constructedControllers: 0,
  disposedControllers: 0,
  activeControllers: 0,
  activeRenderLoops: 0,
  activeCanvases: 0,
  activeWebglContexts: 0,
  activePointerListeners: 0,
  activeResizeListeners: 0,
  activeOrientationListeners: 0,
  activeMotionPreferenceListeners: 0,
  activeResizeObservers: 0,
}

export function getSceneControllerDiagnostics(): SceneControllerDiagnostics {
  return { ...sceneDiagnostics }
}

function publishSceneDiagnostics(): void {
  if (
    typeof window === 'undefined' ||
    new URLSearchParams(window.location.search).get('debug') !== '1'
  ) {
    return
  }
  const diagnosticWindow = window as Window & {
    __ecosystemFieldworkSceneDiagnostics?: SceneControllerDiagnostics
  }
  diagnosticWindow.__ecosystemFieldworkSceneDiagnostics =
    getSceneControllerDiagnostics()
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unknown scene error.'
}

function setAnimalMetadata(root: THREE.Object3D, animalId: AnimalId): void {
  root.traverse((object) => {
    object.userData.animalId = animalId
  })
}

function findAnimalId(object: THREE.Object3D | null): AnimalId | undefined {
  let current = object
  while (current) {
    const candidate: unknown = current.userData.animalId
    if (
      typeof candidate === 'string' &&
      ANIMAL_IDS.includes(candidate as AnimalId)
    ) {
      return candidate as AnimalId
    }
    current = current.parent
  }
  return undefined
}

export class SceneController {
  private readonly container: HTMLElement
  private readonly onEvent: SceneControllerOptions['onEvent']
  private readonly scene = new THREE.Scene()
  private readonly camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100)
  private readonly loader = new GLTFLoader()
  private readonly raycaster = new THREE.Raycaster()
  private readonly pointer = new THREE.Vector2()
  private readonly cameraTarget = new THREE.Vector3()
  private readonly animals = new Map<AnimalId, AnimalRecord>()
  private readonly selectableRoots = new Set<THREE.Object3D>()
  private readonly evidenceTargets = new Map<VignetteId, HabitatEvidenceTarget>()
  private readonly activeVignettes = new Map<AnimalId, ActiveVignette>()
  private readonly pendingVignettes = new Map<
    AnimalId,
    AnimalVignetteId[]
  >()
  private readonly assetFractions = new Map<AnimalId, number>()
  private readonly loadedAnimalIds = new Set<AnimalId>()
  private readonly failedAnimalIds = new Set<AnimalId>()
  private renderer: THREE.WebGLRenderer | null = null
  private resizeObserver: ResizeObserver | null = null
  private motionPreference: MediaQueryList | null = null
  private cameraTransition: CameraTransition | null = null
  private animationFrameId: number | null = null
  private lastFrameTimeMs: number | null = null
  private loadedAssets = 0
  private reducedMotion: boolean
  private disposed = false
  private diagnosticsRegistered = false
  private canvasRegistered = false
  private webglContextRegistered = false
  private pointerListenerRegistered = false
  private resizeListenerRegistered = false
  private orientationListenerRegistered = false
  private motionPreferenceListenerRegistered = false
  private resizeObserverRegistered = false

  constructor(options: SceneControllerOptions) {
    this.container = options.container
    this.onEvent = options.onEvent
    this.reducedMotion = options.reducedMotion ?? false

    try {
      this.initialize(options.reducedMotion)
      if (!this.disposed) {
        this.diagnosticsRegistered = true
        sceneDiagnostics.constructedControllers += 1
        sceneDiagnostics.activeControllers += 1
        publishSceneDiagnostics()
      }
    } catch (error) {
      this.emit({ type: 'fatal-error', message: errorMessage(error) })
      this.dispose()
    }
  }

  goToZone(zoneId: string): void {
    const zone = getZoneConfig(zoneId)
    if (!zone || this.disposed || !this.renderer) {
      return
    }

    this.moveCamera(
      new THREE.Vector3(...zone.cameraPosition),
      new THREE.Vector3(...zone.cameraTarget),
    )
  }

  focusAnimal(animalId: string): void {
    const config = getAnimalConfig(animalId)
    if (!config || this.disposed || !this.renderer) {
      return
    }

    const position = this.animals.get(config.id)?.root.position ??
      new THREE.Vector3(...config.position)
    const target = position.clone().add(new THREE.Vector3(0, 1, 0))
    const cameraPosition = position
      .clone()
      .add(new THREE.Vector3(0, 2.8, 6.2))
    this.moveCamera(cameraPosition, target)
  }

  focusEvidence(vignetteId: string): void {
    const evidenceTarget = this.evidenceTargets.get(vignetteId as VignetteId)
    if (!evidenceTarget || this.disposed || !this.renderer) {
      return
    }

    this.evidenceTargets.forEach((target) => {
      setHabitatEvidenceFocus(target, target === evidenceTarget)
    })
    evidenceTarget.root.updateWorldMatrix(true, false)
    const target = new THREE.Vector3()
    evidenceTarget.root.getWorldPosition(target)
    target.y += 0.28
    const cameraPosition = target
      .clone()
      .add(new THREE.Vector3(0, 2.7, 4.8))
    this.moveCamera(cameraPosition, target)
  }

  replayVignette(vignetteId: string): void {
    const vignette = getVignetteConfig(vignetteId)
    if (!vignette || this.disposed || !this.renderer) {
      return
    }

    const animal = this.animals.get(vignette.animalId)
    if (!animal || this.activeVignettes.has(vignette.animalId)) {
      this.enqueueVignette(vignette.id, vignette.animalId)
      return
    }

    this.startVignette(vignette.id)
  }

  private startVignette(vignetteId: AnimalVignetteId): void {
    const vignette = getVignetteConfig(vignetteId)
    if (!vignette) {
      return
    }
    const animal = this.animals.get(vignette.animalId)
    if (!animal) {
      this.enqueueVignette(vignette.id, vignette.animalId)
      return
    }

    if (animal.placeholder) {
      this.emitEvidenceInspection(
        vignette.id,
        vignette.zoneId,
        'model-placeholder',
      )
      this.startNextQueuedVignette(vignette.animalId)
      return
    }

    const nowMs = performance.now()
    animal.root.position.set(
      this.reducedMotion ? vignette.eatAt[0] : vignette.walkFrom[0],
      (this.reducedMotion ? vignette.eatAt[1] : vignette.walkFrom[1]) +
        animal.groundOffsetY,
      this.reducedMotion ? vignette.eatAt[2] : vignette.walkFrom[2],
    )
    this.playAnimalAction(animal, this.reducedMotion ? 'eat' : 'walk', true)
    this.activeVignettes.set(vignette.animalId, {
      id: vignette.id,
      animalId: vignette.animalId,
      startedAtMs: this.reducedMotion
        ? nowMs - vignette.walkSeconds * 1000
        : nowMs,
      phase: this.reducedMotion ? 'eat' : 'walk',
      inspectionEmitted: this.reducedMotion,
    })
    if (this.reducedMotion) {
      this.emitEvidenceInspection(
        vignette.id,
        vignette.zoneId,
        'reduced-motion',
      )
    }
    this.goToZone(vignette.zoneId)
  }

  dispose(): void {
    if (this.disposed) {
      return
    }
    this.disposed = true

    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId)
      this.animationFrameId = null
      sceneDiagnostics.activeRenderLoops = Math.max(
        0,
        sceneDiagnostics.activeRenderLoops - 1,
      )
    }

    if (this.diagnosticsRegistered) {
      this.diagnosticsRegistered = false
      sceneDiagnostics.disposedControllers += 1
      sceneDiagnostics.activeControllers = Math.max(
        0,
        sceneDiagnostics.activeControllers - 1,
      )
    }
    if (this.resizeListenerRegistered) {
      window.removeEventListener('resize', this.handleResize)
      this.resizeListenerRegistered = false
      sceneDiagnostics.activeResizeListeners = Math.max(
        0,
        sceneDiagnostics.activeResizeListeners - 1,
      )
    }
    if (this.orientationListenerRegistered) {
      window.removeEventListener('orientationchange', this.handleResize)
      this.orientationListenerRegistered = false
      sceneDiagnostics.activeOrientationListeners = Math.max(
        0,
        sceneDiagnostics.activeOrientationListeners - 1,
      )
    }
    if (this.pointerListenerRegistered) {
      this.renderer?.domElement.removeEventListener(
        'pointerup',
        this.handlePointerUp,
      )
      this.pointerListenerRegistered = false
      sceneDiagnostics.activePointerListeners = Math.max(
        0,
        sceneDiagnostics.activePointerListeners - 1,
      )
    }
    if (this.resizeObserverRegistered) {
      this.resizeObserver?.disconnect()
      this.resizeObserverRegistered = false
      sceneDiagnostics.activeResizeObservers = Math.max(
        0,
        sceneDiagnostics.activeResizeObservers - 1,
      )
    }
    this.resizeObserver = null
    if (this.motionPreferenceListenerRegistered) {
      this.motionPreference?.removeEventListener(
        'change',
        this.handleMotionPreference,
      )
      this.motionPreferenceListenerRegistered = false
      sceneDiagnostics.activeMotionPreferenceListeners = Math.max(
        0,
        sceneDiagnostics.activeMotionPreferenceListeners - 1,
      )
    }
    this.motionPreference = null

    this.activeVignettes.clear()
    this.pendingVignettes.clear()
    this.cameraTransition = null
    this.animals.forEach((animal) => {
      animal.mixer?.stopAllAction()
      animal.mixer?.uncacheRoot(animal.root)
      animal.activeAction = null
      animal.activeActionKey = null
    })
    this.animals.clear()
    this.selectableRoots.clear()
    this.evidenceTargets.clear()

    disposeObjectResources(this.scene)
    this.scene.clear()

    if (this.renderer) {
      const canvas = this.renderer.domElement
      this.renderer.renderLists.dispose()
      this.renderer.dispose()
      this.renderer.forceContextLoss()
      canvas.remove()
      if (this.canvasRegistered) {
        this.canvasRegistered = false
        sceneDiagnostics.activeCanvases = Math.max(
          0,
          sceneDiagnostics.activeCanvases - 1,
        )
      }
      if (this.webglContextRegistered) {
        this.webglContextRegistered = false
        sceneDiagnostics.activeWebglContexts = Math.max(
          0,
          sceneDiagnostics.activeWebglContexts - 1,
        )
      }
      this.renderer = null
    }
    publishSceneDiagnostics()
  }

  private initialize(reducedMotionOverride: boolean | undefined): void {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    })
    this.webglContextRegistered = true
    sceneDiagnostics.activeWebglContexts += 1
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFShadowMap

    const canvas = this.renderer.domElement
    canvas.style.display = 'block'
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    canvas.style.touchAction = 'manipulation'
    canvas.setAttribute(
      'aria-label',
      'Interactive view of the meadow, forest edge, and water edge habitat.',
    )
    canvas.addEventListener('pointerup', this.handlePointerUp)
    this.pointerListenerRegistered = true
    sceneDiagnostics.activePointerListeners += 1
    this.container.append(canvas)
    this.canvasRegistered = true
    sceneDiagnostics.activeCanvases += 1

    const habitat = buildHabitat(this.scene)
    habitat.selectableEvidenceTargets.forEach((target) => {
      this.selectableRoots.add(target.root)
      this.evidenceTargets.set(target.vignetteId, target)
    })
    const initialZone = getZoneConfig('meadow')
    if (!initialZone) {
      throw new Error('The initial habitat camera station is unavailable.')
    }
    this.camera.position.set(...initialZone.cameraPosition)
    this.cameraTarget.set(...initialZone.cameraTarget)
    this.camera.lookAt(this.cameraTarget)

    if (reducedMotionOverride === undefined && 'matchMedia' in window) {
      this.motionPreference = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      )
      this.reducedMotion = this.motionPreference.matches
      this.motionPreference.addEventListener(
        'change',
        this.handleMotionPreference,
      )
      this.motionPreferenceListenerRegistered = true
      sceneDiagnostics.activeMotionPreferenceListeners += 1
    }

    window.addEventListener('resize', this.handleResize, { passive: true })
    this.resizeListenerRegistered = true
    sceneDiagnostics.activeResizeListeners += 1
    window.addEventListener('orientationchange', this.handleResize, {
      passive: true,
    })
    this.orientationListenerRegistered = true
    sceneDiagnostics.activeOrientationListeners += 1
    if ('ResizeObserver' in window) {
      this.resizeObserver = new ResizeObserver(this.handleResize)
      this.resizeObserver.observe(this.container)
      this.resizeObserverRegistered = true
      sceneDiagnostics.activeResizeObservers += 1
    }
    this.handleResize()
    this.startRenderLoop()
    void this.loadAnimals().catch((error: unknown) => {
      if (!this.disposed) {
        this.emit({ type: 'fatal-error', message: errorMessage(error) })
        this.dispose()
      }
    })
  }

  private async loadAnimals(): Promise<void> {
    ANIMALS.forEach((animal) => this.assetFractions.set(animal.id, 0))
    await Promise.all(ANIMALS.map((animal) => this.loadAnimal(animal.id)))

    if (this.disposed) {
      return
    }

    this.emit({
      type: 'ready',
      loadedAnimalIds: ANIMAL_IDS.filter((id) => this.loadedAnimalIds.has(id)),
      failedAnimalIds: ANIMAL_IDS.filter((id) => this.failedAnimalIds.has(id)),
    })
  }

  private async loadAnimal(animalId: AnimalId): Promise<void> {
    const config = getAnimalConfig(animalId)
    if (!config) {
      return
    }

    try {
      const gltf = await this.loader.loadAsync(
        config.modelPath,
        (progressEvent) => {
          if (this.disposed) {
            return
          }
          const fraction =
            progressEvent.lengthComputable && progressEvent.total > 0
              ? progressEvent.loaded / progressEvent.total
              : 0
          this.assetFractions.set(animalId, Math.min(fraction, 0.99))
          this.emitLoadProgress(animalId)
        },
      )

      if (this.disposed) {
        disposeObjectResources(gltf.scene)
        return
      }

      const inspection = inspectRequiredAnimationNames(
        gltf.animations.map((clip) => clip.name),
      )
      if (!inspection.valid) {
        disposeObjectResources(gltf.scene)
        throw new Error(
          `Missing required animation clips: ${inspection.missing.join(', ')}.`,
        )
      }

      this.installLoadedAnimal(animalId, gltf.scene, gltf.animations)
      this.loadedAnimalIds.add(animalId)
      this.startNextQueuedVignette(animalId)
    } catch (error) {
      if (this.disposed) {
        return
      }
      this.installPlaceholderAnimal(animalId)
      this.failedAnimalIds.add(animalId)
      this.emit({
        type: 'asset-failed',
        animalId,
        message: errorMessage(error),
      })
      this.startNextQueuedVignette(animalId)
    } finally {
      if (!this.disposed) {
        this.loadedAssets += 1
        this.assetFractions.set(animalId, 1)
        this.emitLoadProgress(animalId)
      }
    }
  }

  private installLoadedAnimal(
    animalId: AnimalId,
    root: THREE.Group,
    clips: readonly THREE.AnimationClip[],
  ): void {
    const config = getAnimalConfig(animalId)
    if (!config) {
      disposeObjectResources(root)
      return
    }

    root.name = `${animalId}-model`
    root.scale.setScalar(config.scale)
    root.rotation.y = config.rotationY
    root.updateMatrixWorld(true)
    const bounds = new THREE.Box3().setFromObject(root)
    const groundOffsetY = Number.isFinite(bounds.min.y) ? -bounds.min.y : 0
    root.position.set(
      config.position[0],
      config.position[1] + groundOffsetY,
      config.position[2],
    )
    root.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.castShadow = true
        object.receiveShadow = true
      }
    })
    setAnimalMetadata(root, animalId)

    const mixer = new THREE.AnimationMixer(root)
    const idleClip = clips.find(
      (clip) => clip.name === REQUIRED_ANIMATION_NAMES.idle,
    )
    const walkClip = clips.find(
      (clip) => clip.name === REQUIRED_ANIMATION_NAMES.walk,
    )
    const eatClip = clips.find(
      (clip) => clip.name === REQUIRED_ANIMATION_NAMES.eat,
    )
    if (!idleClip || !walkClip || !eatClip) {
      mixer.stopAllAction()
      mixer.uncacheRoot(root)
      disposeObjectResources(root)
      throw new Error('The required animation mapping could not be created.')
    }

    const animal: AnimalRecord = {
      id: animalId,
      zoneId: config.zoneId,
      root,
      mixer,
      actions: {
        idle: mixer.clipAction(idleClip),
        walk: mixer.clipAction(walkClip),
        eat: mixer.clipAction(eatClip),
      },
      activeAction: null,
      activeActionKey: null,
      groundOffsetY,
      placeholder: false,
    }
    this.animals.set(animalId, animal)
    this.selectableRoots.add(root)
    this.scene.add(root)
    this.playAnimalAction(animal, 'idle', true)
  }

  private installPlaceholderAnimal(animalId: AnimalId): void {
    const config = getAnimalConfig(animalId)
    if (!config || this.animals.has(animalId)) {
      return
    }

    const root = createAnimalPlaceholder(config.label, config.placeholderColor)
    root.position.set(...config.position)
    setAnimalMetadata(root, animalId)
    const animal: AnimalRecord = {
      id: animalId,
      zoneId: config.zoneId,
      root,
      mixer: null,
      actions: null,
      activeAction: null,
      activeActionKey: null,
      groundOffsetY: 0,
      placeholder: true,
    }
    this.animals.set(animalId, animal)
    this.selectableRoots.add(root)
    this.scene.add(root)
  }

  private playAnimalAction(
    animal: AnimalRecord,
    key: AnimalAnimationKey,
    restart: boolean,
  ): void {
    const nextAction = animal.actions?.[key]
    if (!nextAction) {
      animal.activeActionKey = key
      return
    }
    if (animal.activeActionKey === key && !restart) {
      return
    }

    const previousAction = animal.activeAction
    if (previousAction && previousAction !== nextAction) {
      if (this.reducedMotion) {
        previousAction.stop()
      } else {
        previousAction.fadeOut(0.18)
      }
    }

    nextAction.reset()
    nextAction.enabled = true
    nextAction.setEffectiveTimeScale(1)
    nextAction.setEffectiveWeight(1)
    nextAction.setLoop(THREE.LoopRepeat, Number.POSITIVE_INFINITY)
    if (!this.reducedMotion && previousAction !== nextAction) {
      nextAction.fadeIn(0.18)
    }
    nextAction.play()
    animal.activeAction = nextAction
    animal.activeActionKey = key
  }

  private updateVignettes(nowMs: number): void {
    this.activeVignettes.forEach((active, animalId) => {
      const config = getVignetteConfig(active.id)
      const animal = this.animals.get(animalId)
      if (!config || !animal) {
        this.activeVignettes.delete(animalId)
        return
      }

      const elapsedSeconds = (nowMs - active.startedAtMs) / 1000
      if (elapsedSeconds < config.walkSeconds) {
        const progress = THREE.MathUtils.clamp(
          elapsedSeconds / config.walkSeconds,
          0,
          1,
        )
        animal.root.position.set(
          THREE.MathUtils.lerp(config.walkFrom[0], config.eatAt[0], progress),
          THREE.MathUtils.lerp(config.walkFrom[1], config.eatAt[1], progress) +
            animal.groundOffsetY,
          THREE.MathUtils.lerp(config.walkFrom[2], config.eatAt[2], progress),
        )
        if (active.phase !== 'walk') {
          active.phase = 'walk'
          this.playAnimalAction(animal, 'walk', true)
        }
        return
      }

      animal.root.position.set(
        config.eatAt[0],
        config.eatAt[1] + animal.groundOffsetY,
        config.eatAt[2],
      )
      if (elapsedSeconds < config.walkSeconds + config.eatSeconds) {
        if (active.phase !== 'eat') {
          active.phase = 'eat'
          this.playAnimalAction(animal, 'eat', true)
        }
        if (!active.inspectionEmitted) {
          active.inspectionEmitted = true
          this.emitEvidenceInspection(
            config.id,
            config.zoneId,
            'animal-animation',
          )
        }
        return
      }

      // A suspended tab can jump past the eating interval. The observation still
      // counts once because the vignette reached its configured feeding stop.
      if (!active.inspectionEmitted) {
        active.inspectionEmitted = true
        this.emitEvidenceInspection(
          config.id,
          config.zoneId,
          'animal-animation',
        )
      }
      this.playAnimalAction(animal, 'idle', true)
      this.activeVignettes.delete(animalId)
      this.startNextQueuedVignette(animalId)
    })
  }

  private moveCamera(position: THREE.Vector3, target: THREE.Vector3): void {
    if (this.reducedMotion) {
      this.camera.position.copy(position)
      this.cameraTarget.copy(target)
      this.camera.lookAt(this.cameraTarget)
      this.cameraTransition = null
      return
    }

    this.cameraTransition = {
      startedAtMs: performance.now(),
      durationMs: CAMERA_TRANSITION_MS,
      fromPosition: this.camera.position.clone(),
      toPosition: position,
      fromTarget: this.cameraTarget.clone(),
      toTarget: target,
    }
  }

  private updateCamera(nowMs: number): void {
    const transition = this.cameraTransition
    if (!transition) {
      return
    }

    const rawProgress = THREE.MathUtils.clamp(
      (nowMs - transition.startedAtMs) / transition.durationMs,
      0,
      1,
    )
    const progress = rawProgress * rawProgress * (3 - 2 * rawProgress)
    this.camera.position.lerpVectors(
      transition.fromPosition,
      transition.toPosition,
      progress,
    )
    this.cameraTarget.lerpVectors(
      transition.fromTarget,
      transition.toTarget,
      progress,
    )
    this.camera.lookAt(this.cameraTarget)
    if (rawProgress >= 1) {
      this.cameraTransition = null
    }
  }

  private startRenderLoop(): void {
    this.lastFrameTimeMs = null
    if (this.animationFrameId === null) {
      sceneDiagnostics.activeRenderLoops += 1
      publishSceneDiagnostics()
    }
    this.animationFrameId = requestAnimationFrame(this.renderFrame)
  }

  private readonly renderFrame = (nowMs: number): void => {
    if (this.disposed || !this.renderer) {
      return
    }

    const deltaSeconds =
      this.lastFrameTimeMs === null
        ? 0
        : Math.min((nowMs - this.lastFrameTimeMs) / 1000, 0.05)
    this.lastFrameTimeMs = nowMs
    this.animals.forEach((animal) => animal.mixer?.update(deltaSeconds))
    this.updateVignettes(nowMs)
    this.updateCamera(nowMs)
    this.renderer.render(this.scene, this.camera)
    this.animationFrameId = requestAnimationFrame(this.renderFrame)
  }

  private readonly handlePointerUp = (event: PointerEvent): void => {
    if (this.disposed || !this.renderer || event.button !== 0) {
      return
    }
    const bounds = this.renderer.domElement.getBoundingClientRect()
    if (bounds.width <= 0 || bounds.height <= 0) {
      return
    }

    this.pointer.set(
      ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
      -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
    )
    this.raycaster.setFromCamera(this.pointer, this.camera)
    const intersections = this.raycaster.intersectObjects(
      [...this.selectableRoots],
      true,
    )
    const animalId = findAnimalId(intersections[0]?.object ?? null)
    if (animalId) {
      const animal = this.animals.get(animalId)
      if (!animal) {
        return
      }

      this.emit({
        type: 'animal-selected',
        animalId,
        zoneId: animal.zoneId,
      })
      this.focusAnimal(animalId)
      return
    }

    const evidenceTarget = getHabitatEvidenceTarget(
      intersections[0]?.object ?? null,
    )
    if (evidenceTarget) {
      this.evidenceTargets.forEach((target) => {
        setHabitatEvidenceFocus(target, target === evidenceTarget)
      })
      this.emitEvidenceInspection(
        evidenceTarget.vignetteId,
        evidenceTarget.zoneId,
        'field-sign',
      )
      this.goToZone(evidenceTarget.zoneId)
    }
  }

  private readonly handleResize = (): void => {
    if (this.disposed || !this.renderer) {
      return
    }
    const width = Math.max(1, this.container.clientWidth)
    const height = Math.max(1, this.container.clientHeight)
    this.camera.aspect = width / height
    this.camera.fov =
      this.camera.aspect < 0.9 ? PORTRAIT_CAMERA_FOV : LANDSCAPE_CAMERA_FOV
    this.camera.updateProjectionMatrix()
    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO),
    )
    this.renderer.setSize(width, height, false)
  }

  private readonly handleMotionPreference = (
    event: MediaQueryListEvent,
  ): void => {
    this.reducedMotion = event.matches
    if (event.matches && this.cameraTransition) {
      this.camera.position.copy(this.cameraTransition.toPosition)
      this.cameraTarget.copy(this.cameraTransition.toTarget)
      this.camera.lookAt(this.cameraTarget)
      this.cameraTransition = null
    }
  }

  private emitLoadProgress(animalId: AnimalId): void {
    const totalAssets = ANIMALS.length
    const assetFraction = this.assetFractions.get(animalId) ?? 0
    const totalFraction = [...this.assetFractions.values()].reduce(
      (sum, fraction) => sum + fraction,
      0,
    )
    this.emit({
      type: 'load-progress',
      animalId,
      loadedAssets: this.loadedAssets,
      totalAssets,
      assetFraction,
      overallFraction: totalFraction / totalAssets,
    })
  }

  private enqueueVignette(
    vignetteId: AnimalVignetteId,
    animalId: AnimalId,
  ): void {
    const queue = this.pendingVignettes.get(animalId) ?? []
    queue.push(vignetteId)
    this.pendingVignettes.set(animalId, queue)
  }

  private startNextQueuedVignette(animalId: AnimalId): void {
    if (this.disposed || this.activeVignettes.has(animalId)) {
      return
    }
    const queue = this.pendingVignettes.get(animalId)
    if (!queue) {
      return
    }
    const nextVignetteId = queue.shift()
    if (!nextVignetteId) {
      this.pendingVignettes.delete(animalId)
      return
    }
    if (queue.length === 0) {
      this.pendingVignettes.delete(animalId)
    }
    this.startVignette(nextVignetteId)
  }

  private emitEvidenceInspection(
    vignetteId: VignetteId,
    zoneId: ZoneId,
    source: EvidenceInspectionSource,
  ): void {
    this.emit({
      type: 'evidence-inspected',
      vignetteId,
      zoneId,
      source,
    })
  }

  private emit(event: SceneEvent): void {
    try {
      this.onEvent?.(event)
    } catch (error) {
      console.error('The scene event listener failed.', error)
    }
  }
}

export function createSceneController(
  options: SceneControllerOptions,
): SceneController {
  return new SceneController(options)
}
