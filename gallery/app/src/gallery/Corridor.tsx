import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { ARC_END, ARC_START, WALK_INNER, WALK_OUTER } from './layout'
import { buildArcFloor } from './geometry'

const PATH_INNER = WALK_INNER - 0.18
const PATH_OUTER = WALK_OUTER + 0.18
const SNOW_COUNT = 520
const NIGHT = new THREE.Color('#050506')

function useDisposed<T extends { dispose: () => void }>(resource: T): T {
  useEffect(() => () => resource.dispose(), [resource])
  return resource
}

function createPathTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 256
  const context = canvas.getContext('2d')
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.ClampToEdgeWrapping
  if (!context) return texture
  const gradient = context.createLinearGradient(0, 0, 0, 256)
  gradient.addColorStop(0, '#d9d3ea')
  gradient.addColorStop(0.42, '#fffaf7')
  gradient.addColorStop(0.5, '#ff97c2')
  gradient.addColorStop(0.58, '#fffaf7')
  gradient.addColorStop(1, '#f5c1b1')
  context.fillStyle = gradient
  context.fillRect(0, 0, 64, 256)
  texture.needsUpdate = true
  return texture
}

function snowDot() {
  const canvas = document.createElement('canvas')
  canvas.width = 32
  canvas.height = 32
  const context = canvas.getContext('2d')
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  if (!context) return texture
  const glow = context.createRadialGradient(16, 16, 1, 16, 16, 15)
  glow.addColorStop(0, '#ffffff')
  glow.addColorStop(0.45, 'rgba(255,255,255,0.9)')
  glow.addColorStop(1, 'rgba(255,255,255,0)')
  context.fillStyle = glow
  context.fillRect(0, 0, 32, 32)
  texture.needsUpdate = true
  return texture
}

function NightSky() {
  const { scene } = useThree()
  useEffect(() => {
    const previous = scene.background
    scene.background = NIGHT
    return () => {
      scene.background = previous
    }
  }, [scene])
  return null
}

function FallingSnow() {
  const positions = useMemo(() => {
    const data = new Float32Array(SNOW_COUNT * 3)
    for (let i = 0; i < SNOW_COUNT; i += 1) {
      data[i * 3] = THREE.MathUtils.randFloatSpread(70)
      data[i * 3 + 1] = THREE.MathUtils.randFloat(-8, 18)
      data[i * 3 + 2] = THREE.MathUtils.randFloatSpread(70)
    }
    return data
  }, [])
  const speed = useMemo(() => Float32Array.from({ length: SNOW_COUNT }, () => Math.random() * 0.45 + 0.18), [])
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return geo
  }, [positions])
  const map = useDisposed(useMemo(() => snowDot(), []))
  useEffect(() => () => geometry.dispose(), [geometry])
  const still = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )
  useFrame(({ clock }, delta) => {
    if (still) return
    const time = clock.elapsedTime
    const step = Math.min(delta, 0.05)
    for (let i = 0; i < SNOW_COUNT; i += 1) {
      positions[i * 3 + 1] -= speed[i] * step * 6
      positions[i * 3] += Math.sin(time * 0.6 + i) * 0.004
      if (positions[i * 3 + 1] < -8) {
        positions[i * 3 + 1] = 16
        positions[i * 3] = THREE.MathUtils.randFloatSpread(70)
        positions[i * 3 + 2] = THREE.MathUtils.randFloatSpread(70)
      }
    }
    geometry.getAttribute('position').needsUpdate = true
  })
  return (
    <points geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        map={map}
        color="#ffffff"
        size={0.22}
        transparent
        opacity={0.92}
        depthWrite={false}
      />
    </points>
  )
}

export function Corridor() {
  const path = useDisposed(useMemo(() => buildArcFloor(PATH_INNER, PATH_OUTER, 0, ARC_START, ARC_END, 48, 1, 4), []))
  const pathMap = useDisposed(useMemo(() => createPathTexture(), []))

  return (
    <group>
      <NightSky />
      <FallingSnow />
      <mesh geometry={path} receiveShadow>
        <meshStandardMaterial
          map={pathMap}
          roughness={0.72}
          metalness={0.02}
          emissive="#fffaf7"
          emissiveIntensity={0.18}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}
