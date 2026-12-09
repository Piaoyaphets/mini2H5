import { useEffect, useLayoutEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { EYE, clampWalker, startPose } from './layout'
import { pointerState } from './pointer'

const LOOK_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD'])

export function Player({ enabled }: { enabled: boolean }) {
  const { camera, gl } = useThree()
  const keys = useRef<Record<string, boolean>>({})
  const origin = startPose()
  const yaw = useRef(origin.yaw)
  const pitch = useRef(-0.02)
  const position = useRef(new THREE.Vector3(...origin.position))
  const dragging = useRef(false)
  const travel = useRef(0)
  const last = useRef({ x: 0, y: 0 })
  const skipWarp = useRef(false)
  const enabledRef = useRef(enabled)
  useEffect(() => {
    enabledRef.current = enabled
  }, [enabled])

  useLayoutEffect(() => {
    camera.rotation.order = 'YXZ'
    camera.position.copy(position.current)
    camera.rotation.y = yaw.current
    camera.rotation.x = pitch.current
  }, [camera])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!LOOK_KEYS.has(event.code)) return
      keys.current[event.code] = true
      event.preventDefault()
    }
    const onKeyUp = (event: KeyboardEvent) => {
      keys.current[event.code] = false
    }
    const onBlur = () => {
      keys.current = {}
      dragging.current = false
    }
    const onLockChange = () => {
      if (document.pointerLockElement === gl.domElement) skipWarp.current = true
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    document.addEventListener('pointerlockchange', onLockChange)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
      document.removeEventListener('pointerlockchange', onLockChange)
    }
  }, [gl])

  useEffect(() => {
    const canvas = gl.domElement
    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0) return
      dragging.current = true
      travel.current = 0
      pointerState.dragged = false
      last.current = { x: event.clientX, y: event.clientY }
    }
    const onPointerMove = (event: PointerEvent) => {
      if (!enabledRef.current) return
      const locked = document.pointerLockElement === canvas
      if (!locked && !dragging.current) return
      if (skipWarp.current) {
        skipWarp.current = false
        last.current = { x: event.clientX, y: event.clientY }
        return
      }
      const dx = locked ? event.movementX : event.clientX - last.current.x
      const dy = locked ? event.movementY : event.clientY - last.current.y
      if (Math.abs(dx) > 80 || Math.abs(dy) > 80) {
        last.current = { x: event.clientX, y: event.clientY }
        return
      }
      if (!locked) {
        last.current = { x: event.clientX, y: event.clientY }
        travel.current += Math.abs(dx) + Math.abs(dy)
        if (travel.current > 5) pointerState.dragged = true
      }
      yaw.current -= dx * 0.00215
      pitch.current = Math.min(1.02, Math.max(-1.02, pitch.current - dy * 0.00215))
    }
    const onPointerUp = () => {
      dragging.current = false
    }
    canvas.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    return () => {
      canvas.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
    }
  }, [gl])

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05)
    camera.rotation.order = 'YXZ'
    camera.rotation.y = yaw.current
    camera.rotation.x = pitch.current

    if (enabledRef.current) {
      const speed = 2.55 * step
      const forwardX = -Math.sin(yaw.current)
      const forwardZ = -Math.cos(yaw.current)
      const rightX = -forwardZ
      const rightZ = forwardX
      let moveX = 0
      let moveZ = 0
      if (keys.current.KeyW) {
        moveX += forwardX
        moveZ += forwardZ
      }
      if (keys.current.KeyS) {
        moveX -= forwardX
        moveZ -= forwardZ
      }
      if (keys.current.KeyA) {
        moveX -= rightX
        moveZ -= rightZ
      }
      if (keys.current.KeyD) {
        moveX += rightX
        moveZ += rightZ
      }
      const length = Math.hypot(moveX, moveZ)
      if (length > 0) {
        position.current.x += (moveX / length) * speed
        position.current.z += (moveZ / length) * speed
        const [x, z] = clampWalker(position.current.x, position.current.z)
        position.current.x = x
        position.current.z = z
      }
    }

    position.current.y = EYE
    camera.position.copy(position.current)
    const canvas = gl.domElement
    canvas.dataset.x = position.current.x.toFixed(3)
    canvas.dataset.z = position.current.z.toFixed(3)
    canvas.dataset.yaw = yaw.current.toFixed(3)
  })

  return null
}
