export const ARC_START = -0.22
export const ARC_END = Math.PI * 0.78
export const INNER_WALL = 6.55
export const OUTER_WALL = 10.35
export const WALK_RADIUS = 8.45
export const WALK_INNER = 7.25
export const WALK_OUTER = 9.6
export const EYE = 1.58
export const WALL_HEIGHT = 3.28
export const CARD_WIDTH = 0.92
export const CARD_HEIGHT = 1.227
export const CARD_Y = 1.58

const WALK_MARGIN = 0.08

export type WallSide = 'inner' | 'outer'

export type CardSlot = {
  side: WallSide
  /** 0 在入口，1 在廊尾。 */
  t: number
}

export const CARD_SLOTS: CardSlot[] = [
  { side: 'outer', t: 0.2 },
  { side: 'inner', t: 0.33 },
  { side: 'outer', t: 0.46 },
  { side: 'inner', t: 0.59 },
  { side: 'outer', t: 0.72 },
  { side: 'inner', t: 0.86 },
]

export function angleAt(t: number): number {
  return ARC_START + (ARC_END - ARC_START) * t
}

export function pointOnArc(radius: number, angle: number, y: number): [number, number, number] {
  return [Math.sin(angle) * radius, y, Math.cos(angle) * radius]
}

export function cardPlacement(slot: CardSlot) {
  const angle = angleAt(slot.t)
  const radius = slot.side === 'outer' ? OUTER_WALL - 0.07 : INNER_WALL + 0.07
  const yaw = slot.side === 'outer' ? angle + Math.PI : angle
  return {
    angle,
    yaw,
    position: pointOnArc(radius, angle, CARD_Y),
  }
}

export function startPose() {
  const angle = ARC_START + 0.1
  return {
    angle,
    yaw: angle - Math.PI / 2,
    position: pointOnArc(WALK_RADIUS, angle, EYE),
  }
}

export function clampWalker(x: number, z: number): [number, number] {
  let angle = Math.atan2(x, z)
  let radius = Math.hypot(x, z)
  angle = Math.min(ARC_END - WALK_MARGIN, Math.max(ARC_START + WALK_MARGIN, angle))
  radius = Math.min(WALK_OUTER, Math.max(WALK_INNER, radius))
  return [Math.sin(angle) * radius, Math.cos(angle) * radius]
}
