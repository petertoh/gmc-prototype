// Pure layout maths for ProjectsConstellation. Nothing here touches the DOM:
// callers measure node sizes, ask for positions, and render the result.
// All positions are node centers in "world" coordinates, where the visible
// canvas is the rect (0, 0, bounds.width, bounds.height).

export type Point = { x: number; y: number }
export type Size = { width: number; height: number }
export type LayoutBox = Size & { id: string }
export type PlacedBox = LayoutBox & Point
export type Camera = { x: number; y: number; scale: number }
export type Rng = () => number

type Rect = { left: number; top: number; right: number; bottom: number }
type Item = PlacedBox & { fixed: boolean; seedX: number; seedY: number }

const GAP = 6
const RELAX_ITERATIONS = 150
const POLISH_ITERATIONS = 40
// cost of turning a fan away from straight outward (per radian)
const TURN_PENALTY = 120
const SHRINK_PENALTY = 4000
const DEFAULT_FAN_CANDIDATES = 24
const DEFAULT_FAN_REACH = 0.3
const MAX_FAN_HALF_ANGLE = Math.PI * 0.55
const MIN_FAN_HALF_ANGLE = Math.PI * 0.2

export function hashString(value: string): number {
  let hash = 2166136261
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

// small seeded generator so layouts are repeatable
export function createRng(seed: number): Rng {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const toRect = (box: Point & Size, pad = 0): Rect => ({
  left: box.x - box.width / 2 - pad,
  top: box.y - box.height / 2 - pad,
  right: box.x + box.width / 2 + pad,
  bottom: box.y + box.height / 2 + pad,
})

const overlapArea = (a: Rect, b: Rect) => {
  const width = Math.min(a.right, b.right) - Math.max(a.left, b.left)
  const height = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
  return width > 0 && height > 0 ? width * height : 0
}

// area of a rect that falls outside the bounds
const outOfBoundsArea = (rect: Rect, bounds: Size) => {
  const area = (rect.right - rect.left) * (rect.bottom - rect.top)
  const inside = overlapArea(rect, {
    left: 0,
    top: 0,
    right: bounds.width,
    bottom: bounds.height,
  })
  return area - inside
}

// Liang-Barsky segment / rect intersection test
function segmentHitsRect(a: Point, b: Point, rect: Rect): boolean {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const p = [-dx, dx, -dy, dy]
  const q = [
    a.x - rect.left,
    rect.right - a.x,
    a.y - rect.top,
    rect.bottom - a.y,
  ]
  let t0 = 0
  let t1 = 1
  for (let i = 0; i < 4; i++) {
    const pi = p[i] as number
    const qi = q[i] as number
    if (pi === 0) {
      if (qi < 0) return false
      continue
    }
    const t = qi / pi
    if (pi < 0) {
      if (t > t1) return false
      if (t > t0) t0 = t
    } else {
      if (t < t0) return false
      if (t < t1) t1 = t
    }
  }
  return true
}

/**
 * Level 1: place boxes at random, non-overlapping spots, favoring spots far
 * from everything already placed so the boxes spread toward the edges.
 * If a box can't find a free spot it takes the least overlapping one it saw.
 */
export function spreadLayout(
  boxes: LayoutBox[],
  bounds: Size,
  rng: Rng,
  {
    candidates = 40,
    attempts = 500,
    obstacles = [],
  }: { candidates?: number; attempts?: number; obstacles?: PlacedBox[] } = {},
): Record<string, Point> {
  const placed: Rect[] = obstacles.map((box) => toRect(box))
  const result: Record<string, Point> = {}

  const distanceToNearest = (rect: Rect) => {
    const cx = (rect.left + rect.right) / 2
    const cy = (rect.top + rect.bottom) / 2
    return Math.min(
      ...placed.map((other) =>
        Math.hypot(
          cx - (other.left + other.right) / 2,
          cy - (other.top + other.bottom) / 2,
        ),
      ),
    )
  }

  for (const box of boxes) {
    let best: Rect | null = null
    let bestDistance = -1
    let fallback: Rect | null = null
    let fallbackOverlap = Infinity
    let found = 0

    for (let attempt = 0; attempt < attempts; attempt++) {
      const left = Math.floor(rng() * Math.max(0, bounds.width - box.width))
      const top = Math.floor(rng() * Math.max(0, bounds.height - box.height))
      const rect: Rect = {
        left,
        top,
        right: left + box.width,
        bottom: top + box.height,
      }

      const overlap = placed.reduce(
        (total, other) => total + overlapArea(rect, other),
        0,
      )
      if (overlap > 0) {
        if (overlap < fallbackOverlap) {
          fallback = rect
          fallbackOverlap = overlap
        }
        continue
      }

      found++
      const distance = placed.length ? distanceToNearest(rect) : 0
      if (distance > bestDistance) {
        best = rect
        bestDistance = distance
      }
      if (found >= candidates) break
    }

    const rect = best ?? fallback
    if (!rect) continue
    placed.push(rect)
    result[box.id] = {
      x: (rect.left + rect.right) / 2,
      y: (rect.top + rect.bottom) / 2,
    }
  }

  return result
}

export type FanInput = {
  // the node whose children are being placed; already has a position
  parent: PlacedBox
  // where the parent's own parent sits; children fan away from it.
  // With no anchor, children fan toward the middle of the bounds instead.
  anchor: Point | null
  children: LayoutBox[]
  // other boxes that are visible at the same time and can't move
  obstacles: PlacedBox[]
  // lines between already placed boxes that children should stay off
  fixedSegments?: [Point, Point][]
  bounds: Size
  rng: Rng
  candidates?: number
  // how far children sit from the parent, as a fraction of the smaller bound
  reach?: number
}

/**
 * Place a node's children in a fan pointing away from the node. Several
 * candidate fans are generated, relaxed so boxes push apart, and scored
 * (overlap, leaving the bounds, lines crossing boxes); the best one wins.
 */
export function fanLayout({
  parent,
  anchor,
  children,
  obstacles,
  fixedSegments = [],
  bounds,
  rng,
  candidates = DEFAULT_FAN_CANDIDATES,
  reach = DEFAULT_FAN_REACH,
}: FanInput): Record<string, Point> {
  if (!children.length) return {}

  const center = { x: bounds.width / 2, y: bounds.height / 2 }
  const hasAnchor =
    !!anchor && Math.hypot(parent.x - anchor.x, parent.y - anchor.y) > 1
  const target = hasAnchor
    ? { x: parent.x - anchor.x, y: parent.y - anchor.y }
    : { x: center.x - parent.x, y: center.y - parent.y }
  const nearCenter =
    !hasAnchor &&
    Math.hypot(target.x, target.y) <
      Math.min(bounds.width, bounds.height) * 0.15
  const direction = nearCenter
    ? rng() * Math.PI * 2
    : Math.atan2(target.y, target.x)

  const count = children.length
  const fullCircle = nearCenter
  const halfAngle = Math.min(
    MAX_FAN_HALF_ANGLE,
    MIN_FAN_HALF_ANGLE + count * 0.12,
  )
  const span = fullCircle ? Math.PI * 2 : halfAngle * 2

  const avgDiag =
    children.reduce((sum, c) => sum + Math.hypot(c.width, c.height), 0) / count
  const avgHeight = children.reduce((sum, c) => sum + c.height, 0) / count
  const slot = avgDiag * 0.6
  // use the canvas: children sit a good way out rather than hugging the parent
  const minDimension = Math.min(bounds.width, bounds.height)
  const touchingRadius =
    ((Math.hypot(parent.width, parent.height) + avgDiag) / 2) * 0.85 + GAP * 2
  const firstRadius = Math.max(touchingRadius, minDimension * reach)
  const ringGap = Math.max(
    slot * 0.9,
    avgHeight + GAP * 2,
    minDimension * reach * 0.53,
  )

  // rings of slots, filled from the inside out
  const buildRings = (ringSpan: number) => {
    const rings: { radius: number; count: number }[] = []
    let remaining = count
    let radius = firstRadius
    while (remaining > 0) {
      const capacity = Math.max(1, Math.floor((ringSpan * radius) / slot))
      const take = Math.min(capacity, remaining)
      rings.push({ radius, count: take })
      remaining -= take
      radius += ringGap
    }
    return rings
  }

  // only boxes the fan could actually reach matter, which keeps big graphs fast
  const lastRing = buildRings(span).at(-1) as { radius: number }
  const reachable = lastRing.radius * 1.25 + avgDiag
  const nearby = obstacles.filter(
    (box) =>
      Math.hypot(box.x - parent.x, box.y - parent.y) <
      reachable + Math.hypot(box.width, box.height) / 2,
  )

  const fixedItems: Item[] = [parent, ...nearby].map((box) => ({
    ...box,
    fixed: true,
    seedX: box.x,
    seedY: box.y,
  }))
  const obstacleRects = nearby.map((box) => toRect(box))

  const buildCandidate = (index: number) => {
    // The first candidate is the clean fan pointing straight outward. Others
    // vary radius, order and width; every other one may also turn to face a
    // different way, which helps when the outward side is cramped.
    const turns = index > 0 && index % 2 === 0 && !fullCircle
    const rotation =
      index === 0
        ? 0
        : turns
          ? (rng() - 0.5) * Math.PI * 2
          : (rng() - 0.5) * 0.5
    const candidateSpan = fullCircle
      ? span
      : Math.min(Math.PI * 2, span * (index % 3 === 0 && index > 0 ? 1.7 : 1))
    const wraps = candidateSpan >= Math.PI * 2
    const rings = buildRings(candidateSpan)
    const radiusScale = index === 0 ? 1 : 0.7 + rng() * 0.5
    const order = children.map((_, i) => i)
    if (index > 0) {
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1))
        ;[order[i], order[j]] = [order[j] as number, order[i] as number]
      }
    }

    const slots: Point[] = []
    rings.forEach((ring, ringIndex) => {
      for (let j = 0; j < ring.count; j++) {
        const angle = wraps
          ? direction +
            rotation +
            (Math.PI * 2 * (j + 0.5 * (ringIndex % 2))) / ring.count
          : ring.count === 1
            ? direction + rotation
            : direction +
              rotation -
              candidateSpan / 2 +
              (candidateSpan * (j + 0.5)) / ring.count
        slots.push({
          x: parent.x + Math.cos(angle) * ring.radius * radiusScale,
          y: parent.y + Math.sin(angle) * ring.radius * radiusScale,
        })
      }
    })

    const items = children.map((child, i): Item => {
      const slotPoint = slots[order.indexOf(i)] as Point
      return {
        ...child,
        x: slotPoint.x,
        y: slotPoint.y,
        fixed: false,
        seedX: slotPoint.x,
        seedY: slotPoint.y,
      }
    })
    return { items, rotation: Math.abs(rotation) }
  }

  // push overlapping boxes apart along the axis they overlap least
  const separate = (items: Item[]) => {
    for (let i = 0; i < items.length; i++) {
      const a = items[i] as Item
      for (let j = i + 1; j < items.length; j++) {
        const b = items[j] as Item
        if (a.fixed && b.fixed) continue
        const overlapX = (a.width + b.width) / 2 + GAP - Math.abs(a.x - b.x)
        const overlapY = (a.height + b.height) / 2 + GAP - Math.abs(a.y - b.y)
        if (overlapX <= 0 || overlapY <= 0) continue

        const shareA = a.fixed ? 0 : b.fixed ? 1 : 0.5
        const shareB = 1 - shareA
        if (overlapX < overlapY) {
          const sign =
            a.x === b.x ? (rng() < 0.5 ? -1 : 1) : Math.sign(a.x - b.x)
          a.x += sign * overlapX * shareA
          b.x -= sign * overlapX * shareB
        } else {
          const sign =
            a.y === b.y ? (rng() < 0.5 ? -1 : 1) : Math.sign(a.y - b.y)
          a.y += sign * overlapY * shareA
          b.y -= sign * overlapY * shareB
        }
      }
    }
  }

  const relax = (movable: Item[]) => {
    const items = [...fixedItems, ...movable]
    for (let iteration = 0; iteration < RELAX_ITERATIONS; iteration++) {
      separate(items)
      for (const item of movable) {
        // stay near the seeded fan position
        item.x += (item.seedX - item.x) * 0.02
        item.y += (item.seedY - item.y) * 0.02
        // lean toward the inside of the bounds
        const rect = toRect(item)
        if (rect.left < 0) item.x -= rect.left * 0.2
        if (rect.right > bounds.width)
          item.x -= (rect.right - bounds.width) * 0.2
        if (rect.top < 0) item.y -= rect.top * 0.2
        if (rect.bottom > bounds.height)
          item.y -= (rect.bottom - bounds.height) * 0.2
      }
    }
    // overlap is worse than leaving the bounds (the camera can make room),
    // so finish with collisions only
    for (let iteration = 0; iteration < POLISH_ITERATIONS; iteration++) {
      separate(items)
    }
  }

  const score = (movable: Item[]) => {
    const all = [...fixedItems, ...movable]
    let total = 0
    for (let i = 0; i < all.length; i++) {
      const a = all[i] as Item
      for (let j = i + 1; j < all.length; j++) {
        const b = all[j] as Item
        if (a.fixed && b.fixed) continue
        total += overlapArea(toRect(a, GAP / 2), toRect(b, GAP / 2)) * 10
      }
    }
    for (const item of movable) {
      const rect = toRect(item)
      total += outOfBoundsArea(rect, bounds) * 2
      // the line from the parent to this child must not run through other boxes
      const from = { x: parent.x, y: parent.y }
      const to = { x: item.x, y: item.y }
      for (const other of movable) {
        if (other === item) continue
        if (segmentHitsRect(from, to, toRect(other))) total += 600
      }
      for (const rect of obstacleRects) {
        if (segmentHitsRect(from, to, rect)) total += 600
      }
      // fixed lines must not run through this child
      for (const [a, b] of fixedSegments) {
        if (segmentHitsRect(a, b, rect)) total += 600
      }
    }
    return total
  }

  let best: Item[] | null = null
  let bestScore = Infinity
  for (let index = 0; index < candidates; index++) {
    const { items: movable, rotation } = buildCandidate(index)
    relax(movable)
    // a layout that needs the camera to shrink the graph is worse than one
    // that only needs it to pan
    const { scale } = fitCamera([...fixedItems, ...movable], bounds)
    const candidateScore =
      score(movable) + rotation * TURN_PENALTY + (1 - scale) * SHRINK_PENALTY
    if (candidateScore < bestScore) {
      best = movable
      bestScore = candidateScore
    }
    if (bestScore === 0) break
  }

  const result: Record<string, Point> = {}
  for (const item of best ?? []) {
    result[item.id] = { x: Math.round(item.x), y: Math.round(item.y) }
  }
  return result
}

/**
 * Find the camera that brings every box into view. The camera scales
 * everything (positions and boxes) uniformly, so a layout without overlaps
 * stays without overlaps. It stays at the identity whenever everything
 * already fits, and only shrinks when panning alone can't fit the graph.
 */
export function fitCamera(
  boxes: PlacedBox[],
  viewport: Size,
  { padding = 6, minScale = 0.65 } = {},
): Camera {
  if (!boxes.length) return { x: 0, y: 0, scale: 1 }

  // for a scale, the range of translations that keep every box inside the viewport
  const range = (scale: number, axis: 'x' | 'y') => {
    const size = axis === 'x' ? viewport.width : viewport.height
    let low = -Infinity
    let high = Infinity
    for (const box of boxes) {
      const half = ((axis === 'x' ? box.width : box.height) / 2) * scale
      const position = box[axis] * scale
      low = Math.max(low, padding + half - position)
      high = Math.min(high, size - padding - half - position)
    }
    return { low, high }
  }

  let scale = 1
  while (scale > minScale) {
    const x = range(scale, 'x')
    const y = range(scale, 'y')
    if (x.low <= x.high && y.low <= y.high) break
    scale = Math.max(minScale, scale - 0.02)
  }

  const resolve = (axis: 'x' | 'y') => {
    const { low, high } = range(scale, axis)
    if (low > high) return (low + high) / 2
    // at full scale, move as little as possible; when shrunk, center
    return scale === 1 ? Math.min(Math.max(0, low), high) : (low + high) / 2
  }

  return { x: resolve('x'), y: resolve('y'), scale }
}
