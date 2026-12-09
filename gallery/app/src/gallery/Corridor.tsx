import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { ARC_END, ARC_START, INNER_WALL, OUTER_WALL, WALL_HEIGHT, WALK_RADIUS, angleAt, pointOnArc } from './layout'
import { buildArcFloor, buildArcWall, buildCap, buildRail } from './geometry'

const BULB_MARKS = [0.08, 0.22, 0.36, 0.5, 0.64, 0.78, 0.92]

function useDisposed<T extends THREE.BufferGeometry>(geometry: T): T {
  useEffect(() => () => geometry.dispose(), [geometry])
  return geometry
}

export function Corridor() {
  const outerWall = useDisposed(useMemo(() => buildArcWall(OUTER_WALL, 0, WALL_HEIGHT, ARC_START, ARC_END, 64, -1), []))
  const innerWall = useDisposed(useMemo(() => buildArcWall(INNER_WALL, 0, WALL_HEIGHT, ARC_START, ARC_END, 64, 1), []))
  const outerTrim = useDisposed(useMemo(() => buildArcWall(OUTER_WALL - 0.015, 0, 0.14, ARC_START, ARC_END, 64, -1), []))
  const innerTrim = useDisposed(useMemo(() => buildArcWall(INNER_WALL + 0.015, 0, 0.14, ARC_START, ARC_END, 64, 1), []))
  const floor = useDisposed(useMemo(() => buildArcFloor(INNER_WALL, OUTER_WALL, 0, ARC_START, ARC_END, 42, 1), []))
  const ceiling = useDisposed(useMemo(() => buildArcFloor(INNER_WALL, OUTER_WALL, WALL_HEIGHT, ARC_START, ARC_END, 42, -1), []))
  const capStart = useDisposed(useMemo(() => buildCap(ARC_START, 0, WALL_HEIGHT, INNER_WALL, OUTER_WALL), []))
  const capEnd = useDisposed(useMemo(() => buildCap(ARC_END, 0, WALL_HEIGHT, INNER_WALL, OUTER_WALL), []))
  const rail = useDisposed(useMemo(() => buildRail(WALK_RADIUS, WALL_HEIGHT - 0.22, ARC_START + 0.05, ARC_END - 0.05), []))

  const bulbs = BULB_MARKS.map((mark) => pointOnArc(WALK_RADIUS, angleAt(mark), WALL_HEIGHT - 0.22))

  return (
    <group>
      <mesh geometry={floor} receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.9} metalness={0} />
      </mesh>
      <mesh geometry={ceiling}>
        <meshStandardMaterial color="#f4efe8" roughness={0.96} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={outerWall} receiveShadow>
        <meshStandardMaterial color="#e7ddd2" roughness={0.94} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={innerWall} receiveShadow>
        <meshStandardMaterial color="#e3d9ce" roughness={0.94} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={outerTrim}>
        <meshStandardMaterial color="#c9b59a" roughness={0.8} />
      </mesh>
      <mesh geometry={innerTrim}>
        <meshStandardMaterial color="#c9b59a" roughness={0.8} />
      </mesh>
      <mesh geometry={capStart} receiveShadow>
        <meshStandardMaterial color="#ddd3c6" roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={capEnd} receiveShadow>
        <meshStandardMaterial color="#ddd3c6" roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={rail}>
        <meshStandardMaterial color="#5a4e43" roughness={0.38} metalness={0.62} />
      </mesh>
      {bulbs.map((position, index) => (
        <group key={position.join(':')} position={position}>
          <mesh>
            <sphereGeometry args={[0.035, 16, 16]} />
            <meshStandardMaterial color="#fff1d4" emissive="#ffd9a0" emissiveIntensity={1.4} />
          </mesh>
          {index % 2 === 0 && <pointLight intensity={6} distance={7.5} decay={2} color="#fff4e2" />}
        </group>
      ))}
    </group>
  )
}
