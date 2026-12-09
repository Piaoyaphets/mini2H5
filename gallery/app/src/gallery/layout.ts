export const TREAD = 0.32
export const RISER = 0.17
export const STEP_COUNT = 240
export const STAIR_WIDTH = 2.2
export const EYE = 1.58
export const CARD_WIDTH = 0.92
export const CARD_HEIGHT = 1.227

const WALK_INSET = 0.28

/** 六张画所在的台阶，从下往上。 */
export const CARD_STEPS = [16, 40, 64, 88, 112, 136] as const

export function stepIndexAt(z: number): number {
  return Math.min(STEP_COUNT - 1, Math.max(0, Math.floor(z / TREAD)))
}

export function stepTop(index: number): number {
  return (index + 1) * RISER
}

export function cardPlacement(index: number) {
  const step = CARD_STEPS[index] ?? CARD_STEPS[0]
  const side = index % 2 === 0 ? 1 : -1
  const x = side * (STAIR_WIDTH / 2 + 0.62)
  const y = stepTop(step) + 1.16
  const z = (step + 0.5) * TREAD
  const yaw = side > 0 ? -Math.PI / 2 : Math.PI / 2
  return {
    yaw,
    position: [x, y, z] as [number, number, number],
  }
}

/** 视线沿台阶坡面连续升高，跨阶时不再整级跳。 */
export function eyeHeight(z: number): number {
  const clamped = Math.min(STEP_COUNT * TREAD, Math.max(0, z))
  return (clamped / TREAD + 1) * RISER + EYE
}

export function startPose() {
  const z = TREAD * 0.42
  return {
    yaw: Math.PI,
    position: [0, eyeHeight(z), z] as [number, number, number],
  }
}

export function clampWalker(x: number, z: number): [number, number, number] {
  const half = STAIR_WIDTH / 2 - WALK_INSET
  const cx = Math.min(half, Math.max(-half, x))
  const cz = Math.min(STEP_COUNT * TREAD - 0.06, Math.max(0.06, z))
  return [cx, eyeHeight(cz), cz]
}
