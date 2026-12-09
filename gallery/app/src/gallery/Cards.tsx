import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useTexture } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { CardRecord } from '../data/cards'
import { CARD_HEIGHT, CARD_SLOTS, CARD_WIDTH, cardPlacement } from './layout'
import { pointerState } from './pointer'

const PLAQUE_FONT = '600 64px "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif'

function drawPlaque(canvas: HTMLCanvasElement, title: string) {
  const context = canvas.getContext('2d')
  if (!context) return
  context.clearRect(0, 0, canvas.width, canvas.height)
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.fillStyle = '#323555'
  context.font = PLAQUE_FONT
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText(title, canvas.width / 2, canvas.height / 2 + 2)
}

function Plaque({ title, onOpen }: { title: string; onOpen: () => void }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 768
    canvas.height = 192
    drawPlaque(canvas, title)
    const map = new THREE.CanvasTexture(canvas)
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 8
    return map
  }, [title])

  useEffect(() => {
    let alive = true
    const redraw = () => {
      if (!alive) return
      drawPlaque(texture.image as HTMLCanvasElement, title)
      texture.needsUpdate = true
    }
    document.fonts.load(PLAQUE_FONT).then(redraw).catch(redraw)
    return () => {
      alive = false
    }
  }, [texture, title])

  useEffect(() => () => texture.dispose(), [texture])

  return (
    <mesh position={[0, -CARD_HEIGHT / 2 - 0.2, 0.02]} onClick={(event) => {
      event.stopPropagation()
      onOpen()
    }}>
      <planeGeometry args={[0.8, 0.2]} />
      <meshStandardMaterial map={texture} roughness={0.94} />
    </mesh>
  )
}

function readCardId(object: THREE.Object3D): string | null {
  let current: THREE.Object3D | null = object
  while (current) {
    const value: unknown = current.userData.cardId
    if (typeof value === 'string' && value.length > 0) return value
    current = current.parent
  }
  return null
}

function CardMount({ card, index, onSelect }: { card: CardRecord; index: number; onSelect: (card: CardRecord) => void }) {
  const texture = useTexture(card.image)
  const { gl } = useThree()
  const slot = CARD_SLOTS[index]
  const placement = cardPlacement(slot)
  const frame = useRef<THREE.Group>(null)
  const still = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )

  useFrame(({ clock }) => {
    const node = frame.current
    if (!node) return
    const bob = still ? 0 : Math.sin(clock.elapsedTime * 0.42 + index * 0.85) * 0.05
    node.position.y = placement.position[1] + bob
  })

  useLayoutEffect(() => {
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy())
    texture.needsUpdate = true
  }, [texture, gl])

  return (
    <group ref={frame} position={placement.position} rotation={[0, placement.yaw, 0]} userData={{ cardId: card.id }}>
      <mesh position={[0, 0, -0.02]} castShadow receiveShadow>
        <boxGeometry args={[CARD_WIDTH + 0.14, CARD_HEIGHT + 0.14, 0.04]} />
        <meshStandardMaterial color="#fff7f4" roughness={0.72} />
      </mesh>
      <mesh position={[0, 0, 0.012]} castShadow>
        <planeGeometry args={[CARD_WIDTH + 0.05, CARD_HEIGHT + 0.05]} />
        <meshStandardMaterial color="#ff97c2" roughness={0.86} />
      </mesh>
      <mesh
        position={[0, 0, 0.02]}
        castShadow
        onPointerOver={(event) => {
          event.stopPropagation()
          gl.domElement.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          gl.domElement.style.cursor = ''
        }}
        onClick={(event) => {
          event.stopPropagation()
          if (document.pointerLockElement) return
          if (pointerState.dragged) return
          onSelect(card)
        }}
      >
        <planeGeometry args={[CARD_WIDTH, CARD_HEIGHT]} />
        <meshStandardMaterial map={texture} roughness={0.78} metalness={0} />
      </mesh>
      <pointLight position={[0, 0.55, 0.9]} intensity={14} distance={4.2} decay={2} color="#fff6e8" />
      <Plaque
        title={card.title}
        onOpen={() => {
          if (document.pointerLockElement) return
          if (pointerState.dragged) return
          onSelect(card)
        }}
      />
    </group>
  )
}

function Picker({ cards, enabled, onSelect }: { cards: CardRecord[]; enabled: boolean; onSelect: (card: CardRecord) => void }) {
  const { camera, gl, scene } = useThree()

  useEffect(() => {
    const canvas = gl.domElement
    const onClick = () => {
      if (!enabled || document.pointerLockElement !== canvas) return
      const raycaster = new THREE.Raycaster()
      raycaster.setFromCamera(new THREE.Vector2(0, 0), camera)
      const hits = raycaster.intersectObjects(scene.children, true)
      for (const hit of hits) {
        const id = readCardId(hit.object)
        if (!id) continue
        const card = cards.find((item) => item.id === id)
        if (card) onSelect(card)
        break
      }
    }
    canvas.addEventListener('click', onClick)
    return () => canvas.removeEventListener('click', onClick)
  }, [camera, cards, enabled, gl, onSelect, scene])

  return null
}

export function Cards({ cards, enabled, onSelect }: { cards: CardRecord[]; enabled: boolean; onSelect: (card: CardRecord) => void }) {
  if (cards.length !== CARD_SLOTS.length) return null
  return (
    <>
      {cards.map((card, index) => (
        <CardMount key={card.id} card={card} index={index} onSelect={onSelect} />
      ))}
      <Picker cards={cards} enabled={enabled} onSelect={onSelect} />
    </>
  )
}
