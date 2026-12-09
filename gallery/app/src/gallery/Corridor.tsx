import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { ARC_END, ARC_START, WALK_INNER, WALK_OUTER } from './layout'
import { buildArcFloor } from './geometry'

const PATH_INNER = WALK_INNER - 0.18
const PATH_OUTER = WALK_OUTER + 0.18
const SNOW_COUNT = 420
const BOKEH_COUNT = 56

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

/** 圣诞树那张夜空：深蓝渐变、星点、横向光带。不画地面的松林。 */
function createNightSky() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const context = canvas.getContext('2d')
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.magFilter = THREE.LinearFilter
  if (!context) return texture
  const sky = context.createLinearGradient(0, 0, 0, 512)
  sky.addColorStop(0, '#06122e')
  sky.addColorStop(0.42, '#0c2c58')
  sky.addColorStop(0.7, '#16406e')
  sky.addColorStop(1, '#08182f')
  context.fillStyle = sky
  context.fillRect(0, 0, 512, 512)
  let seed = 11
  const next = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  for (let i = 0; i < 280; i += 1) {
    context.fillStyle = `rgba(255, 246, 234, ${0.4 + next() * 0.6})`
    context.beginPath()
    context.arc(next() * 512, next() * 340, next() < 0.08 ? 1.5 : 0.6, 0, Math.PI * 2)
    context.fill()
  }
  context.globalCompositeOperation = 'lighter'
  ;[
    [118, 28, 'rgba(120, 255, 220, 0.22)'],
    [156, 40, 'rgba(70, 230, 170, 0.28)'],
    [198, 22, 'rgba(160, 255, 230, 0.14)'],
  ].forEach(([y, height, color]) => {
    const top = Number(y)
    const bandHeight = Number(height)
    const band = context.createLinearGradient(0, top, 0, top + bandHeight)
    band.addColorStop(0, 'rgba(0,0,0,0)')
    band.addColorStop(0.5, String(color))
    band.addColorStop(1, 'rgba(0,0,0,0)')
    context.fillStyle = band
    context.fillRect(0, top, 512, bandHeight)
  })
  texture.needsUpdate = true
  return texture
}

function softDot(fill: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 64
  canvas.height = 64
  const context = canvas.getContext('2d')
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  if (!context) return texture
  const glow = context.createRadialGradient(32, 32, 2, 32, 32, 32)
  glow.addColorStop(0, fill)
  glow.addColorStop(0.4, fill)
  glow.addColorStop(1, 'rgba(255,255,255,0)')
  context.fillStyle = glow
  context.fillRect(0, 0, 64, 64)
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
  context.fillStyle = '#ffffff'
  context.beginPath()
  context.arc(16, 16, 14, 0, Math.PI * 2)
  context.fill()
  texture.needsUpdate = true
  return texture
}

function NightSky() {
  const texture = useDisposed(useMemo(() => createNightSky(), []))
  const { scene } = useThree()
  useEffect(() => {
    const previous = scene.background
    scene.background = texture
    return () => {
      scene.background = previous
    }
  }, [scene, texture])
  return null
}

function Bokeh() {
  const geometry = useMemo(() => {
    const positions = new Float32Array(BOKEH_COUNT * 3)
    const colors = new Float32Array(BOKEH_COUNT * 3)
    const gold = new THREE.Color(0xf0d090)
    const ice = new THREE.Color(0x9ae7ff)
    for (let i = 0; i < BOKEH_COUNT; i += 1) {
      positions[i * 3] = THREE.MathUtils.randFloatSpread(46)
      positions[i * 3 + 1] = THREE.MathUtils.randFloat(-2, 16)
      positions[i * 3 + 2] = THREE.MathUtils.randFloatSpread(46)
      const color = i % 3 === 0 ? ice : gold
      colors[i * 3] = color.r
      colors[i * 3 + 1] = color.g
      colors[i * 3 + 2] = color.b
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    return geo
  }, [])
  const map = useDisposed(useMemo(() => softDot('#fff6e4'), []))
  useEffect(() => () => geometry.dispose(), [geometry])
  const points = useRef<THREE.Points>(null)
  useFrame(({ clock }) => {
    const node = points.current
    if (!node) return
    node.rotation.y = clock.elapsedTime * 0.015
  })
  return (
    <points ref={points} geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        map={map}
        size={1.15}
        vertexColors
        transparent
        opacity={0.42}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  )
}

function FallingDust() {
  const positions = useMemo(() => {
    const data = new Float32Array(SNOW_COUNT * 3)
    for (let i = 0; i < SNOW_COUNT; i += 1) {
      data[i * 3] = THREE.MathUtils.randFloatSpread(70)
      data[i * 3 + 1] = THREE.MathUtils.randFloatSpread(36)
      data[i * 3 + 2] = THREE.MathUtils.randFloatSpread(70)
    }
    return data
  }, [])
  const speed = useMemo(() => Float32Array.from({ length: SNOW_COUNT }, () => Math.random() * 0.35 + 0.12), [])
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
    const attribute = geometry.getAttribute('position')
    attribute.needsUpdate = true
  })
  return (
    <points geometry={geometry} frustumCulled={false}>
      <pointsMaterial
        map={map}
        color="#ffffff"
        size={0.16}
        transparent
        opacity={0.62}
        blending={THREE.AdditiveBlending}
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
      <Bokeh />
      <FallingDust />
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
