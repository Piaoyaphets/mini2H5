import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { RISER, STAIR_WIDTH, STEP_COUNT, TREAD } from './layout'
import { buildStairRisers, buildStairTreads } from './geometry'

const SNOW_COUNT = 700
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
  const { camera } = useThree()
  const positions = useMemo(() => {
    const data = new Float32Array(SNOW_COUNT * 3)
    for (let i = 0; i < SNOW_COUNT; i += 1) {
      data[i * 3] = THREE.MathUtils.randFloatSpread(36)
      data[i * 3 + 1] = THREE.MathUtils.randFloat(-2, 28)
      data[i * 3 + 2] = THREE.MathUtils.randFloat(-6, 42)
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
    const cx = camera.position.x
    const cy = camera.position.y
    const cz = camera.position.z
    for (let i = 0; i < SNOW_COUNT; i += 1) {
      const x = i * 3
      positions[x + 1] -= speed[i] * step * 6
      positions[x] += Math.sin(time * 0.6 + i) * 0.004
      const far = Math.abs(positions[x] - cx) > 22 || Math.abs(positions[x + 2] - cz) > 22
      if (positions[x + 1] < cy - 12 || far) {
        positions[x + 1] = cy + THREE.MathUtils.randFloat(4, 16)
        positions[x] = cx + THREE.MathUtils.randFloatSpread(28)
        positions[x + 2] = cz + THREE.MathUtils.randFloatSpread(28)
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
  const treads = useDisposed(useMemo(() => buildStairTreads(STEP_COUNT, TREAD, RISER, STAIR_WIDTH), []))
  const risers = useDisposed(useMemo(() => buildStairRisers(STEP_COUNT, TREAD, RISER, STAIR_WIDTH), []))
  const pathMap = useDisposed(useMemo(() => createPathTexture(), []))

  return (
    <group>
      <NightSky />
      <FallingSnow />
      <mesh geometry={treads} receiveShadow>
        <meshStandardMaterial
          map={pathMap}
          roughness={0.72}
          metalness={0.02}
          emissive="#fffaf7"
          emissiveIntensity={0.18}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={risers}>
        <meshStandardMaterial color="#e7e0ea" roughness={0.86} emissive="#d9d3ea" emissiveIntensity={0.12} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}
