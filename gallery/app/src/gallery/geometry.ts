import * as THREE from 'three'

export function buildArcWall(
  radius: number,
  y0: number,
  y1: number,
  a0: number,
  a1: number,
  segments: number,
  normalSign: number,
): THREE.BufferGeometry {
  const positions: number[] = []
  const normals: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  for (let i = 0; i <= segments; i += 1) {
    const angle = a0 + ((a1 - a0) * i) / segments
    const x = Math.sin(angle) * radius
    const z = Math.cos(angle) * radius
    const nx = Math.sin(angle) * normalSign
    const nz = Math.cos(angle) * normalSign
    positions.push(x, y0, z, x, y1, z)
    normals.push(nx, 0, nz, nx, 0, nz)
    const u = (i / segments) * 6
    uvs.push(u, 0, u, 1)
  }

  for (let i = 0; i < segments; i += 1) {
    const base = i * 2
    indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2)
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  return geometry
}

export function buildArcFloor(
  innerRadius: number,
  outerRadius: number,
  y: number,
  a0: number,
  a1: number,
  segments: number,
  up: number,
  uvSpan = 1,
): THREE.BufferGeometry {
  const positions: number[] = []
  const normals: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  for (let i = 0; i < segments; i += 1) {
    const start = a0 + ((a1 - a0) * i) / segments
    const end = a0 + ((a1 - a0) * (i + 1)) / segments
    const u0 = (i / segments) * uvSpan
    const u1 = ((i + 1) / segments) * uvSpan
    const corners: Array<[number, number, number, number]> = [
      [innerRadius, start, u0, 0],
      [outerRadius, start, u0, 1],
      [innerRadius, end, u1, 0],
      [outerRadius, end, u1, 1],
    ]
    const base = i * 4
    for (const [radius, angle, u, v] of corners) {
      positions.push(Math.sin(angle) * radius, y, Math.cos(angle) * radius)
      normals.push(0, up, 0)
      uvs.push(u, v)
    }
    if (up > 0) indices.push(base, base + 2, base + 1, base + 1, base + 2, base + 3)
    else indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2)
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  return geometry
}

export function buildCap(angle: number, y0: number, y1: number, innerRadius: number, outerRadius: number): THREE.BufferGeometry {
  const corners: Array<[number, number]> = [
    [innerRadius, y0],
    [outerRadius, y0],
    [innerRadius, y1],
    [outerRadius, y1],
  ]
  const positions = corners.flatMap(([radius, y]) => [Math.sin(angle) * radius, y, Math.cos(angle) * radius])
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2))
  geometry.setIndex([0, 1, 2, 1, 3, 2])
  geometry.computeVertexNormals()
  return geometry
}

export function buildRail(radius: number, y: number, a0: number, a1: number): THREE.TubeGeometry {
  const points: THREE.Vector3[] = []
  for (let i = 0; i <= 48; i += 1) {
    const angle = a0 + ((a1 - a0) * i) / 48
    points.push(new THREE.Vector3(Math.sin(angle) * radius, y, Math.cos(angle) * radius))
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 80, 0.018, 8, false)
}
