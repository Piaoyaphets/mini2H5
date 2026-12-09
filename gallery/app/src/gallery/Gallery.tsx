import { Suspense, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import type { CardRecord } from '../data/cards'
import { Cards } from './Cards'
import { Corridor } from './Corridor'
import { startPose } from './layout'
import { Player } from './Player'

function Lights() {
  const target = useMemo(() => {
    const object = new THREE.Object3D()
    object.position.set(0, 5.5, 14)
    return object
  }, [])

  return (
    <>
      <primitive object={target} />
      <hemisphereLight args={['#d8d8de', '#1a1a1e', 0.4]} />
      <ambientLight intensity={0.42} />
      <directionalLight
        castShadow
        target={target}
        position={[4.5, 18, -2]}
        intensity={1.15}
        color="#fff6ea"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={2}
        shadow-camera-far={70}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={18}
        shadow-camera-bottom={-10}
        shadow-bias={-0.0004}
      />
    </>
  )
}

export function Gallery({
  cards,
  enabled,
  onSelect,
}: {
  cards: CardRecord[]
  enabled: boolean
  onSelect: (card: CardRecord) => void
}) {
  const origin = startPose()
  return (
    <div className="viewport" onContextMenu={(event) => event.preventDefault()}>
      <Canvas
        shadows="percentage"
        dpr={[1, 1.75]}
        camera={{ fov: 62, near: 0.08, far: 220, position: origin.position }}
        gl={{ antialias: true }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
        }}
      >
        <fog attach="fog" args={['#050506', 22, 78]} />
        <Lights />
        <Corridor />
        <Suspense fallback={null}>
          <Cards cards={cards} enabled={enabled} onSelect={onSelect} />
        </Suspense>
        <Player enabled={enabled} />
      </Canvas>
    </div>
  )
}
