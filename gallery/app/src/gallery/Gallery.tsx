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
      <hemisphereLight args={['#9eb0d8', '#1b1e2e', 0.45]} />
      <ambientLight intensity={0.42} />
      <directionalLight
        castShadow
        target={target}
        position={[4.2, 12.5, 8.5]}
        intensity={1.15}
        color="#fff6ea"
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
        camera={{ fov: 62, near: 0.08, far: 180, position: [0, 1.58, 0] }}
        gl={{ antialias: true }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
        }}
      >
        <color attach="background" args={['#070b18']} />
        <fog attach="fog" args={['#070b18', 22, 78]} />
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
