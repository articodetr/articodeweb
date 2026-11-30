'use client'

import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import type { Application } from '@splinetool/runtime'

const Spline = lazy(() => import('@splinetool/react-spline'))

const CAMERA_UUID = '55a65797-787a-4431-b561-905d9c2fdba2'
const CAMERA_FINAL_POS = { x: 0, y: 146.98, z: 1000 }
const CAMERA_FINAL_ROT_X = (0.4008594743111421 * Math.PI) / 180

const TOP_PART_UUID = 'f9e44b55-1c6c-4300-9515-4bbf9d268cf0'
const HEAD_UUID = '3bf648bf-4bd4-4f9f-9bf1-288da3ec4f43'

// Anatomically balanced rotation limits (radians) split across Torso (Top part) + child Head
const TORSO_MAX_YAW = 0.28 // ~16 deg
const TORSO_MAX_PITCH_UP = 0.13 // ~7.5 deg
const TORSO_MAX_PITCH_DOWN = 0.17 // ~9.7 deg

const HEAD_MAX_YAW = 0.44 // ~25.2 deg (combined yaw ~41.2 deg)
const HEAD_MAX_PITCH_UP = 0.27 // ~15.5 deg (combined up ~23 deg)
const HEAD_MAX_PITCH_DOWN = 0.3 // ~17.2 deg (combined down ~27 deg)
const HEAD_MAX_ROLL = 0.04 // ~2.3 deg subtle organic head tilt

// Frame-rate-independent exponential damping rates (1/seconds)
const HEAD_TRACK_LAMBDA = 7.5
const TORSO_TRACK_LAMBDA = 4.2
const HEAD_RETURN_LAMBDA = 3.2
const TORSO_RETURN_LAMBDA = 2.4

const ROTATION_EPSILON = 1e-5

interface RigPart {
  entity: any
  baseX: number
  baseY: number
  baseZ: number
  currentX: number
  currentY: number
  currentZ: number
}

interface TrackingState {
  enabled: boolean
  pointerActive: boolean
  clientX: number
  clientY: number
  rectDirty: boolean
  rect: { left: number; top: number; width: number; height: number } | null
  lastRenderTime: number
  torso: RigPart | null
  head: RigPart | null
}

interface SplineSceneProps {
  scene: string
  className?: string
  botScale?: number
  botOffsetY?: number
  onSceneLoad?: (app: Application) => void
}

function captureRigPart(entity: any, savedBase?: any): RigPart | null {
  if (!entity?.rotation) return null
  try {
    const baseRot =
      typeof savedBase?.clone === 'function'
        ? savedBase.clone()
        : typeof entity.rotation.clone === 'function'
          ? entity.rotation.clone()
          : { x: entity.rotation.x || 0, y: entity.rotation.y || 0, z: entity.rotation.z || 0 }

    if (typeof baseRot.reorder === 'function') {
      baseRot.reorder('YXZ')
    }
    if (typeof entity.rotation.reorder === 'function') {
      entity.rotation.reorder('YXZ')
    } else if ('order' in entity.rotation) {
      entity.rotation.order = 'YXZ'
    }

    const baseX = Number.isFinite(baseRot.x) ? baseRot.x : 0
    const baseY = Number.isFinite(baseRot.y) ? baseRot.y : 0
    const baseZ = Number.isFinite(baseRot.z) ? baseRot.z : 0

    // Reset cleanly to rest pose so initial framing never inherits stale LookAt drift
    entity.rotation.x = baseX
    entity.rotation.y = baseY
    entity.rotation.z = baseZ
    entity.updateMatrix?.()

    return {
      entity,
      baseX,
      baseY,
      baseZ,
      currentX: 0,
      currentY: 0,
      currentZ: 0,
    }
  } catch {
    return null
  }
}

export function SplineScene({
  scene,
  className,
  botScale = 0.5,
  botOffsetY = 180,
  onSceneLoad,
}: SplineSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const appRef = useRef<Application | null>(null)
  const isVisibleRef = useRef<boolean>(true)
  const framingRef = useRef({ botScale, botOffsetY })
  framingRef.current = { botScale, botOffsetY }

  const trackingRef = useRef<TrackingState>({
    enabled: false,
    pointerActive: false,
    clientX: 0,
    clientY: 0,
    rectDirty: true,
    rect: null,
    lastRenderTime: 0,
    torso: null,
    head: null,
  })

  const [isFramed, setIsFramed] = useState<boolean>(false)

  const refreshStageRect = useCallback(() => {
    const container = containerRef.current
    if (!container) return
    try {
      const canvasEl = container.querySelector('canvas') as any
      let nextRect: DOMRect
      if (typeof canvasEl?.__refreshCachedRect === 'function') {
        nextRect = canvasEl.__refreshCachedRect()
      } else {
        nextRect = container.getBoundingClientRect()
      }
      if (nextRect && nextRect.width > 1 && nextRect.height > 1) {
        trackingRef.current.rect = {
          left: nextRect.left,
          top: nextRect.top,
          width: nextRect.width,
          height: nextRect.height,
        }
        trackingRef.current.rectDirty = false
      }
    } catch {
      // Ignore measurement errors
    }
  }, [])

  const neutralizeCameraIntroTransition = useCallback((app: Application) => {
    try {
      const anyApp = app as any
      const internalScene = anyApp._scene
      const eventManager = anyApp._eventManager

      // 1. Disconnect the built-in 4s Start transition on Camera 2 (z: 360 -> 1000)
      // so the camera never starts at the close-up z=360 state or whips backward during scroll.
      const startEventsMap = eventManager?.handlers?.Start?.eventsPerObject
      if (startEventsMap && typeof startEventsMap.entries === 'function') {
        for (const [entity, events] of startEventsMap.entries()) {
          if (
            entity?.name === 'Camera 2' ||
            entity?.uuid === CAMERA_UUID ||
            entity?.data?.type === 'PerspectiveCamera'
          ) {
            if (Array.isArray(events)) {
              events.forEach((ev: any) => {
                ev?.actions?.Transition?.forEach?.((tr: any) => tr?.pause?.())
                ev?.disconnect?.()
              })
            }
            entity?.previousAction?.pause?.()
            startEventsMap.delete(entity)
          }
        }
      }

      // 2. Also stop any active transition runner directly on the Camera 2 entity
      const camEntity =
        internalScene?.find?.(CAMERA_UUID) ??
        internalScene?.getObjectByName?.('Camera 2') ??
        internalScene?.activeCamera
      if (camEntity) {
        camEntity.previousAction?.pause?.()
        camEntity.currentTransitionEvent?.actions?.Transition?.forEach?.((tr: any) =>
          tr?.pause?.(),
        )
        camEntity.currentTransitionEvent?.disconnect?.()
      }
    } catch {
      // Ignore if internal runtime properties differ
    }
  }, [])

  const takeOverRobotLookAt = useCallback((app: Application) => {
    try {
      const anyApp = app as any
      const internalScene = anyApp._scene
      const lookAtHandler = anyApp._eventManager?.handlers?.LookAt

      let torsoEntity: any = null
      let torsoBase: any = null
      let headEntity: any = null
      let headBase: any = null

      // Prefer exact entities & pristine base0 rotations captured by Spline's LookAt handler at load
      if (Array.isArray(lookAtHandler?.events)) {
        for (const ev of lookAtHandler.events) {
          const obj = ev?.object
          if (!obj) continue
          if (obj.name === 'Top part' || obj.uuid === TOP_PART_UUID) {
            torsoEntity = obj
            torsoBase = ev.base0
          } else if (obj.name === 'Head' || obj.uuid === HEAD_UUID) {
            headEntity = obj
            headBase = ev.base0
          }
        }
      }

      if (!torsoEntity) {
        torsoEntity =
          internalScene?.find?.(TOP_PART_UUID) ??
          internalScene?.getObjectByName?.('Top part') ??
          null
      }
      if (!headEntity) {
        headEntity =
          internalScene?.find?.(HEAD_UUID) ??
          internalScene?.getObjectByName?.('Head') ??
          null
      }

      // Only disable Spline's built-in LookAt when we have the robot rig parts to drive directly
      if (torsoEntity || headEntity) {
        // Mark LookAt events disabled on the entities so app.stop() -> app.play() (eventManager.resume())
        // never re-attaches Spline's built-in LookAt handler after scrolling away and back.
        for (const entity of [torsoEntity, headEntity]) {
          const evList = entity?.data?.events
          if (Array.isArray(evList)) {
            for (const ev of evList) {
              if (ev?.data?.type === 'LookAt') {
                ev.data.disabled = true
              }
            }
          }
        }

        if (lookAtHandler) {
          lookAtHandler.disconnect?.()
          if (Array.isArray(lookAtHandler.events)) {
            lookAtHandler.events.length = 0
          }
        }

        // Capture rig parts once per loaded scene instance so rest pose is preserved cleanly
        if (!trackingRef.current.torso || trackingRef.current.torso.entity !== torsoEntity) {
          trackingRef.current.torso = captureRigPart(torsoEntity, torsoBase)
        }
        if (!trackingRef.current.head || trackingRef.current.head.entity !== headEntity) {
          trackingRef.current.head = captureRigPart(headEntity, headBase)
        }
      }
    } catch {
      // Ignore if internal runtime structure differs
    }
  }, [])

  const applyCameraFraming = useCallback(
    (app: Application) => {
      neutralizeCameraIntroTransition(app)
      takeOverRobotLookAt(app)

      try {
        app.setBackgroundColor('rgba(0, 0, 0, 0)')
      } catch {
        // Ignore if runtime version does not support setBackgroundColor
      }

      try {
        const { botScale: targetScale, botOffsetY: targetOffsetY } = framingRef.current

        const camera = app.findObjectByName('Camera 2')
        if (camera) {
          camera.position.x = CAMERA_FINAL_POS.x
          camera.position.y = CAMERA_FINAL_POS.y
          camera.position.z = CAMERA_FINAL_POS.z
          camera.rotation.x = CAMERA_FINAL_ROT_X
          camera.rotation.y = 0
          camera.rotation.z = 0
        }

        const anyApp = app as any
        const camEntity =
          anyApp._scene?.find?.(CAMERA_UUID) ??
          anyApp._scene?.getObjectByName?.('Camera 2') ??
          anyApp._scene?.activeCamera
        if (camEntity?.position) {
          camEntity.position.set?.(
            CAMERA_FINAL_POS.x,
            CAMERA_FINAL_POS.y,
            CAMERA_FINAL_POS.z,
          )
          if (camEntity.rotation) {
            camEntity.rotation.x = CAMERA_FINAL_ROT_X
            camEntity.rotation.y = 0
            camEntity.rotation.z = 0
          }
          camEntity.updateMatrixWorld?.(true)
        }

        const bot = app.findObjectByName('Bot')
        if (bot) {
          bot.scale.x = targetScale
          bot.scale.y = targetScale
          bot.scale.z = targetScale
          bot.position.x = 0
          bot.position.y = targetOffsetY
          bot.position.z = 0
        }

        const botEntity = anyApp._scene?.getObjectByName?.('Bot')
        if (botEntity) {
          botEntity.scale?.set?.(targetScale, targetScale, targetScale)
          botEntity.position?.set?.(0, targetOffsetY, 0)
          botEntity.updateMatrixWorld?.(true)
        }
      } catch {
        // Ignore if scene objects are not present
      }
    },
    [neutralizeCameraIntroTransition, takeOverRobotLookAt],
  )

  const handleLoad = useCallback(
    (app: Application) => {
      appRef.current = app

      // Cache canvas bounding rect to avoid synchronous layout reflows inside Spline's
      // internal scroll handler, while refreshing cleanly via ResizeObserver / visibility / dirty flag.
      try {
        const canvasEl = containerRef.current?.querySelector('canvas')
        if (canvasEl && !(canvasEl as any).__articodeRectCached) {
          const origGetRect = canvasEl.getBoundingClientRect.bind(canvasEl)
          let cachedRect: DOMRect = origGetRect()
          ;(canvasEl as any).__refreshCachedRect = () => {
            cachedRect = origGetRect()
            return cachedRect
          }
          canvasEl.getBoundingClientRect = () => cachedRect
          ;(canvasEl as any).__articodeRectCached = true
        }
      } catch {
        // Ignore
      }

      applyCameraFraming(app)
      refreshStageRect()

      // Lock Camera 2 / Bot framing and run smooth hierarchical mouse-follow damping inside
      // Spline's existing WebGL render loop (zero extra rAF loops, zero React state updates).
      try {
        const anyApp = app as any
        if (typeof anyApp.render === 'function' && !anyApp.__articodeFramingLocked) {
          const origRender = anyApp.render.bind(anyApp)
          const wrappedRender = (time: number) => {
            try {
              const { botScale: targetScale, botOffsetY: targetOffsetY } =
                framingRef.current

              const camEntity =
                anyApp._scene?.find?.(CAMERA_UUID) ??
                anyApp._scene?.activeCamera
              if (camEntity) {
                camEntity.previousAction?.pause?.()
                if (
                  camEntity.position &&
                  (Math.abs(camEntity.position.z - CAMERA_FINAL_POS.z) > 0.5 ||
                    Math.abs(camEntity.position.y - CAMERA_FINAL_POS.y) > 0.5)
                ) {
                  camEntity.position.set(
                    CAMERA_FINAL_POS.x,
                    CAMERA_FINAL_POS.y,
                    CAMERA_FINAL_POS.z,
                  )
                  if (camEntity.rotation) {
                    camEntity.rotation.x = CAMERA_FINAL_ROT_X
                    camEntity.rotation.y = 0
                    camEntity.rotation.z = 0
                  }
                  camEntity.updateMatrixWorld?.(true)
                }
              }

              const botEntity = anyApp._scene?.getObjectByName?.('Bot')
              if (botEntity) {
                if (
                  botEntity.scale &&
                  Math.abs(botEntity.scale.x - targetScale) > 0.005
                ) {
                  botEntity.scale.set(targetScale, targetScale, targetScale)
                }
                if (
                  botEntity.position &&
                  (Math.abs(botEntity.position.y - targetOffsetY) > 0.5 ||
                    Math.abs(botEntity.position.x) > 0.5)
                ) {
                  botEntity.position.set(0, targetOffsetY, 0)
                }
              }

              // Smooth, frame-rate-independent mouse tracking on Top part (torso) and child Head
              const state = trackingRef.current
              if (state.torso || state.head) {
                if (state.rectDirty) {
                  refreshStageRect()
                }

                const now = typeof time === 'number' && time > 0 ? time : performance.now()
                const rawDt =
                  state.lastRenderTime > 0 ? (now - state.lastRenderTime) / 1000 : 1 / 60
                state.lastRenderTime = now
                // Clamp dt so resuming after scroll/tab-hide glides smoothly instead of snapping
                const dt = Math.min(Math.max(rawDt, 0.001), 0.05)

                let nx = 0
                let ny = 0

                if (state.enabled && state.pointerActive && state.rect) {
                  const { left, top, width, height } = state.rect
                  // Anchor tracking to the robot's head/eyes position on screen
                  const anchorX = left + width * 0.5
                  const anchorY = top + height * 0.34

                  const radiusX = Math.max(width * 0.85, window.innerWidth * 0.38)
                  const radiusY = Math.max(height * 0.85, window.innerHeight * 0.38)

                  // Hyperbolic tangent gives responsive 1:1 tracking near the robot while
                  // smoothly saturating toward anatomical limits across wide viewports
                  nx = Math.tanh((state.clientX - anchorX) / radiusX)
                  ny = Math.tanh((anchorY - state.clientY) / radiusY)
                }

                const torsoLambda =
                  state.enabled && state.pointerActive
                    ? TORSO_TRACK_LAMBDA
                    : TORSO_RETURN_LAMBDA
                const headLambda =
                  state.enabled && state.pointerActive
                    ? HEAD_TRACK_LAMBDA
                    : HEAD_RETURN_LAMBDA

                const alphaTorso = 1 - Math.exp(-torsoLambda * dt)
                const alphaHead = 1 - Math.exp(-headLambda * dt)

                let didMove = false

                if (state.torso) {
                  const targetYaw = nx * TORSO_MAX_YAW
                  // Negative X pitches upward; positive X pitches downward
                  const targetPitch =
                    ny >= 0 ? -ny * TORSO_MAX_PITCH_UP : -ny * TORSO_MAX_PITCH_DOWN

                  const dy = targetYaw - state.torso.currentY
                  const dx = targetPitch - state.torso.currentX

                  if (Math.abs(dy) > ROTATION_EPSILON || Math.abs(dx) > ROTATION_EPSILON) {
                    state.torso.currentY += dy * alphaTorso
                    state.torso.currentX += dx * alphaTorso
                    if (Math.abs(targetYaw - state.torso.currentY) <= ROTATION_EPSILON) {
                      state.torso.currentY = targetYaw
                    }
                    if (Math.abs(targetPitch - state.torso.currentX) <= ROTATION_EPSILON) {
                      state.torso.currentX = targetPitch
                    }
                    didMove = true
                  }

                  const torsoRot = state.torso.entity.rotation
                  if (torsoRot) {
                    torsoRot.x = state.torso.baseX + state.torso.currentX
                    torsoRot.y = state.torso.baseY + state.torso.currentY
                    torsoRot.z = state.torso.baseZ
                    state.torso.entity.updateMatrix?.()
                  }
                }

                if (state.head) {
                  const targetYaw = nx * HEAD_MAX_YAW
                  const targetPitch =
                    ny >= 0 ? -ny * HEAD_MAX_PITCH_UP : -ny * HEAD_MAX_PITCH_DOWN
                  // Subtle head banking in gaze direction keeps motion organic without tilting awkwardly
                  const targetRoll = -nx * HEAD_MAX_ROLL

                  const dy = targetYaw - state.head.currentY
                  const dx = targetPitch - state.head.currentX
                  const dz = targetRoll - state.head.currentZ

                  if (
                    Math.abs(dy) > ROTATION_EPSILON ||
                    Math.abs(dx) > ROTATION_EPSILON ||
                    Math.abs(dz) > ROTATION_EPSILON
                  ) {
                    state.head.currentY += dy * alphaHead
                    state.head.currentX += dx * alphaHead
                    state.head.currentZ += dz * alphaHead
                    if (Math.abs(targetYaw - state.head.currentY) <= ROTATION_EPSILON) {
                      state.head.currentY = targetYaw
                    }
                    if (Math.abs(targetPitch - state.head.currentX) <= ROTATION_EPSILON) {
                      state.head.currentX = targetPitch
                    }
                    if (Math.abs(targetRoll - state.head.currentZ) <= ROTATION_EPSILON) {
                      state.head.currentZ = targetRoll
                    }
                    didMove = true
                  }

                  const headRot = state.head.entity.rotation
                  if (headRot) {
                    headRot.x = state.head.baseX + state.head.currentX
                    headRot.y = state.head.baseY + state.head.currentY
                    headRot.z = state.head.baseZ + state.head.currentZ
                    state.head.entity.updateMatrix?.()
                  }
                }

                if (didMove) {
                  anyApp._requestRenderAutoMode?.()
                }
              }
            } catch {
              // Ignore per-frame guard errors
            }
            return origRender(time)
          }
          anyApp.render = (time: number) => {
            if (!isVisibleRef.current) return
            return wrappedRender(time)
          }
          anyApp.__articodeFramingLocked = true
        }
      } catch {
        // Ignore if runtime internals are unavailable
      }

      // Force an immediate synchronous render with the settled camera & bot
      // before revealing the canvas so the close-up Frame 0 is never visible.
      try {
        const anyApp = app as any
        const maxDpr = window.innerWidth < 768 ? 1.25 : 2
        anyApp._renderer?.setPixelRatio?.(
          Math.min(window.devicePixelRatio || 1, maxDpr),
        )
        anyApp._resize?.()
        const prevVis = isVisibleRef.current
        isVisibleRef.current = true
        anyApp._requestRenderAutoMode?.()
        anyApp.requestRender?.()
        anyApp.render?.(performance.now())
        isVisibleRef.current = prevVis
      } catch {
        // Ignore if render not directly callable
      }

      onSceneLoad?.(app)

      const syncAfterDisplayBlock = () => {
        if (appRef.current !== app) return
        applyCameraFraming(app)
        try {
          const anyApp = app as any
          const maxDpr = window.innerWidth < 768 ? 1.25 : 2
          anyApp._renderer?.setPixelRatio?.(
            Math.min(window.devicePixelRatio || 1, maxDpr),
          )
          anyApp._resize?.()
          refreshStageRect()
          const prevVis = isVisibleRef.current
          isVisibleRef.current = true
          anyApp._requestRenderAutoMode?.()
          anyApp.requestRender?.()
          anyApp.render?.(performance.now())
          isVisibleRef.current = prevVis
          if (isVisibleRef.current) {
            app.play?.()
          } else {
            app.stop?.()
          }
        } catch {
          // Ignore
        }
        setIsFramed(true)
      }

      requestAnimationFrame(() => {
        syncAfterDisplayBlock()
        setTimeout(syncAfterDisplayBlock, 65)
        setTimeout(syncAfterDisplayBlock, 180)
      })
    },
    [applyCameraFraming, onSceneLoad, refreshStageRect],
  )

  // Desktop fine-pointer tracking & lightweight rect invalidation (disabled on touch-only / reduced-motion)
  useEffect(() => {
    const finePointerMq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reducedMotionMq = window.matchMedia('(prefers-reduced-motion: reduce)')

    const syncTrackingEnabled = () => {
      const nextEnabled = finePointerMq.matches && !reducedMotionMq.matches
      trackingRef.current.enabled = nextEnabled
      if (!nextEnabled) {
        trackingRef.current.pointerActive = false
        ;(appRef.current as any)?._requestRenderAutoMode?.()
      }
    }
    syncTrackingEnabled()

    const onPointerMove = (e: PointerEvent) => {
      const state = trackingRef.current
      if (!state.enabled) return
      // Never track touch gestures on hybrid/mobile devices
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
      state.clientX = e.clientX
      state.clientY = e.clientY
      state.pointerActive = true
      if (isVisibleRef.current) {
        ;(appRef.current as any)?._requestRenderAutoMode?.()
      }
    }

    const onPointerReset = () => {
      const state = trackingRef.current
      if (!state.pointerActive) return
      state.pointerActive = false
      if (isVisibleRef.current) {
        ;(appRef.current as any)?._requestRenderAutoMode?.()
      }
    }

    const onScroll = () => {
      // Mark rect dirty so the next visible WebGL frame refreshes coordinates cleanly once
      // (keeps tracking exact during sticky wipe transitions and normal scrolling without reflow thrashing)
      trackingRef.current.rectDirty = true
      if (isVisibleRef.current && trackingRef.current.pointerActive) {
        ;(appRef.current as any)?._requestRenderAutoMode?.()
      }
    }

    const onVisibilityChange = () => {
      if (document.hidden) {
        trackingRef.current.pointerActive = false
      } else {
        trackingRef.current.lastRenderTime = performance.now()
        trackingRef.current.rectDirty = true
      }
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('blur', onPointerReset)
    window.addEventListener('scroll', onScroll, { passive: true })
    document.documentElement.addEventListener('pointerleave', onPointerReset)
    document.addEventListener('visibilitychange', onVisibilityChange)
    finePointerMq.addEventListener('change', syncTrackingEnabled)
    reducedMotionMq.addEventListener('change', syncTrackingEnabled)

    let ro: ResizeObserver | null = null
    if (containerRef.current && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        trackingRef.current.rectDirty = true
      })
      ro.observe(containerRef.current)
    }

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('blur', onPointerReset)
      window.removeEventListener('scroll', onScroll)
      document.documentElement.removeEventListener('pointerleave', onPointerReset)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      finePointerMq.removeEventListener('change', syncTrackingEnabled)
      reducedMotionMq.removeEventListener('change', syncTrackingEnabled)
      if (ro) ro.disconnect()
    }
  }, [])

  useEffect(() => {
    const container = containerRef.current
    if (!container || typeof IntersectionObserver === 'undefined') return

    const ancestorSection = container.closest<HTMLElement>('section')
    let isIntersecting = false

    const updatePlaybackState = () => {
      const sectionHidden =
        ancestorSection && ancestorSection.style.opacity === '0'
      const nextVisible = isIntersecting && !sectionHidden
      if (isVisibleRef.current === nextVisible) return
      isVisibleRef.current = nextVisible

      const app = appRef.current
      if (!app || !isFramed) return
      try {
        if (nextVisible) {
          trackingRef.current.lastRenderTime = performance.now()
          trackingRef.current.rectDirty = true
          refreshStageRect()
          app.play?.()
          ;(app as any)._requestRenderAutoMode?.()
          ;(app as any).requestRender?.()
        } else {
          app.stop?.()
        }
      } catch {
        // Ignore if play/stop not supported
      }
    }

    const playPauseObserver = new IntersectionObserver(
      (entries) => {
        isIntersecting = Boolean(entries[0]?.isIntersecting)
        updatePlaybackState()
      },
      { rootMargin: '80px 0px' },
    )
    playPauseObserver.observe(container)

    let sectionMo: MutationObserver | null = null
    if (ancestorSection && typeof MutationObserver !== 'undefined') {
      sectionMo = new MutationObserver(updatePlaybackState)
      sectionMo.observe(ancestorSection, {
        attributes: true,
        attributeFilter: ['style'],
      })
    }

    return () => {
      playPauseObserver.disconnect()
      if (sectionMo) sectionMo.disconnect()
    }
  }, [isFramed, refreshStageRect])

  useEffect(() => {
    let lastWidth = window.innerWidth
    const onResize = () => {
      const nextWidth = window.innerWidth
      if (nextWidth < 768 && Math.abs(nextWidth - lastWidth) < 2) return
      lastWidth = nextWidth
      trackingRef.current.rectDirty = true
      if (appRef.current && isVisibleRef.current) {
        applyCameraFraming(appRef.current)
        try {
          const anyApp = appRef.current as any
          const maxDpr = nextWidth < 768 ? 1.25 : 2
          anyApp._renderer?.setPixelRatio?.(
            Math.min(window.devicePixelRatio || 1, maxDpr),
          )
          anyApp._resize?.()
          refreshStageRect()
          anyApp._requestRenderAutoMode?.()
          anyApp.requestRender?.()
          anyApp.render?.(performance.now())
        } catch {
          // Ignore
        }
      }
    }
    window.addEventListener('resize', onResize, { passive: true })
    return () => window.removeEventListener('resize', onResize)
  }, [applyCameraFraming, refreshStageRect])

  return (
    <div
      ref={containerRef}
      className={`relative h-full w-full transition-opacity duration-500 ease-out ${
        isFramed ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <Suspense fallback={null}>
        <Spline
          scene={scene}
          onLoad={handleLoad}
          renderOnDemand={false}
          className={className}
        />
      </Suspense>
    </div>
  )
}
