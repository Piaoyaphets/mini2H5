import * as THREE from 'three'

function pushQuad(
  positions: number[],
  normals: number[],
  uvs: number[],
  indices: number[],
  corners: Array<[number, number, number]>,
  normal: [number, number, number],
  uv: Array<[number, number]>,
) {
  const base = positions.length / 3
  for (let i = 0; i < 4; i += 1) {
    positions.push(corners[i][0], corners[i][1], corners[i][2])
    normals.push(normal[0], normal[1], normal[2])
    uvs.push(uv[i][0], uv[i][1])
  }
  indices.push(base, base + 1, base + 2, base, base + 2, base + 3)
}

function finish(positions: number[], normals: number[], uvs: number[], indices: number[]) {
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  return geometry
}

export function buildStairTreads(stepCount: number, tread: number, riser: number, width: number): THREE.BufferGeometry {
  const positions: number[] = []
  const normals: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  const half = width / 2

  for (let i = 0; i < stepCount; i += 1) {
    const y = (i + 1) * riser
    const z0 = i * tread
    const z1 = z0 + tread
    pushQuad(
      positions,
      normals,
      uvs,
      indices,
      [
        [-half, y, z0],
        [half, y, z0],
        [half, y, z1],
        [-half, y, z1],
      ],
      [0, 1, 0],
      [
        [0, 0],
        [0, 1],
        [1, 1],
        [1, 0],
      ],
    )
  }

  return finish(positions, normals, uvs, indices)
}

export function buildStairRisers(stepCount: number, tread: number, riser: number, width: number): THREE.BufferGeometry {
  const positions: number[] = []
  const normals: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  const half = width / 2

  for (let i = 0; i < stepCount; i += 1) {
    const y0 = i * riser
    const y1 = y0 + riser
    const z = i * tread
    const x0 = -half
    const x1 = half
    pushQuad(
      positions,
      normals,
      uvs,
      indices,
      [
        [x0, y0, z],
        [x0, y1, z],
        [x1, y1, z],
        [x1, y0, z],
      ],
      [0, 0, -1],
      [
        [0, 0],
        [0, 1],
        [1, 1],
        [1, 0],
      ],
    )
    pushQuad(
      positions,
      normals,
      uvs,
      indices,
      [
        [x0, y0, z + tread],
        [x0, y1, z + tread],
        [x0, y1, z],
        [x0, y0, z],
      ],
      [-1, 0, 0],
      [
        [0, 0.05],
        [0, 0.2],
        [1, 0.2],
        [1, 0.05],
      ],
    )
    pushQuad(
      positions,
      normals,
      uvs,
      indices,
      [
        [x1, y0, z],
        [x1, y1, z],
        [x1, y1, z + tread],
        [x1, y0, z + tread],
      ],
      [1, 0, 0],
      [
        [0, 0.8],
        [0, 0.95],
        [1, 0.95],
        [1, 0.8],
      ],
    )
  }

  return finish(positions, normals, uvs, indices)
}
