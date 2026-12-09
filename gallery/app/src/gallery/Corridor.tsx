import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { ARC_END, ARC_START, WALK_INNER, WALK_OUTER } from './layout'
import { buildArcFloor } from './geometry'

const PATH_INNER = WALK_INNER - 0.18
const PATH_OUTER = WALK_OUTER + 0.18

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

function createStars(count: number, seed: number, minRadius: number, spread: number) {
  const positions = new Float32Array(count * 3)
  let state = seed >>> 0
  const next = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
  for (let i = 0; i < count; i += 1) {
    const radius = minRadius + next() * spread
    const theta = next() * Math.PI * 2
    const phi = Math.acos(2 * next() - 1)
    positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
    positions[i * 3 + 1] = radius * Math.cos(phi)
    positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  return geometry
}

export function Corridor() {
  const path = useDisposed(useMemo(() => buildArcFloor(PATH_INNER, PATH_OUTER, 0, ARC_START, ARC_END, 48, 1, 4), []))
  const pathMap = useDisposed(useMemo(() => createPathTexture(), []))
  const smallStars = useDisposed(useMemo(() => createStars(1400, 7, 36, 80), []))
  const brightStars = useDisposed(useMemo(() => createStars(180, 21, 32, 70), []))

  return (
    <group>
      <points geometry={smallStars}>
        <pointsMaterial color="#f4f7ff" size={0.07} sizeAttenuation depthWrite={false} transparent opacity={0.9} />
      </points>
      <points geometry={brightStars}>
        <pointsMaterial color="#fff6ea" size={0.16} sizeAttenuation depthWrite={false} transparent opacity={0.95} />
      </points>
      <mesh geometry={path} receiveShadow>
        <meshStandardMaterial map={pathMap} roughness={0.72} metalness={0.02} emissive="#fffaf7" emissiveIntensity={0.18} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}
