import { Suspense, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import type { CardRecord } from '../data/cards'
import { Cards } from './Cards'
import { Corridor } from './Corridor'
import { Player } from './Player'

function Lights() {
  const target = useMemo(() => {
    const object = new THREE.Object3D()
    object.position.set(7.2, 1.1, 3.4)
    return object
  }, [])

  return (
    <>
      <primitive object={target} />
      <hemisphereLight args={['#fff7f4', '#f5c1b1', 0.72]} />
      <ambientLight intensity={0.38} />
      <directionalLight
        castShadow
        target={target}
        position={[4.2, 12.5, 8.5]}
        intensity={2.15}
        color="#fff4e6"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={2}
        shadow-camera-far={32}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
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
  return (
    <div className="viewport" onContextMenu={(event) => event.preventDefault()}>
      <Canvas
        shadows="percentage"
        dpr={[1, 1.75]}
        camera={{ fov: 62, near: 0.08, far: 50, position: [0, 1.58, 0] }}
        gl={{ antialias: true }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
        }}
      >
        <color attach="background" args={['#f8e4dc']} />
        <fog attach="fog" args={['#f8e4dc', 14, 32]} />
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
