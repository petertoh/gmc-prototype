// Draws a small, non-interactive copy of the category web: every point is
// connected by a line to every other point (one line per pair, no duplicates -
// see getUniquePairs.ts). `points` are normalized (0-1) positions, so the web
// keeps the same shape as the large one in ProjectsConstellation.vue at any size.
// Pass `edges` (pairs of indexes into `points`) to draw only those lines
// instead of the full web. Redraws whenever the canvas resizes or `points` change.
const LINE_WIDTH = 1
const DEFAULT_COLOR = '#0000ff'
const DOT_RADIUS = 1.5

export type WebPoint = { x: number; y: number }

export default function (
  canvas: MaybeRefOrGetter<HTMLCanvasElement | null | undefined>,
  points: MaybeRefOrGetter<WebPoint[]>,
  color: MaybeRefOrGetter<string> = DEFAULT_COLOR,
  {
    edges,
    dotRadius = DOT_RADIUS,
    lines = true,
    square = false,
  }: {
    edges?: MaybeRefOrGetter<[number, number][] | undefined>
    dotRadius?: number
    // draw only the dots, no lines
    lines?: boolean
    // draw dots as squares (of side 2 * dotRadius) instead of circles
    square?: boolean
  } = {},
) {
  const draw = () => {
    const el = toValue(canvas)
    if (!el) return

    const width = el.clientWidth
    const height = el.clientHeight
    const dpr = window.devicePixelRatio || 1
    el.width = width * dpr
    el.height = height * dpr

    const context = el.getContext('2d')
    if (!context) return
    context.scale(dpr, dpr)

    // Keep the outermost lines and dots from being clipped by the canvas edge
    const inset = dotRadius
    const scaled = toValue(points).map((point) => ({
      x: inset + point.x * (width - inset * 2),
      y: inset + point.y * (height - inset * 2),
    }))

    context.lineWidth = LINE_WIDTH
    context.strokeStyle = toValue(color)
    const customEdges = toValue(edges)
    const pairs: [WebPoint, WebPoint][] = !lines
      ? []
      : customEdges
        ? customEdges.flatMap(([a, b]) => {
            const from = scaled[a]
            const to = scaled[b]
            return from && to ? [[from, to] as [WebPoint, WebPoint]] : []
          })
        : getUniquePairs(scaled)
    pairs.forEach(([from, to]) => {
      context.beginPath()
      context.moveTo(from.x, from.y)
      context.lineTo(to.x, to.y)
      context.stroke()
    })

    context.fillStyle = toValue(color)
    scaled.forEach((point) => {
      if (square) {
        context.fillRect(
          point.x - dotRadius,
          point.y - dotRadius,
          dotRadius * 2,
          dotRadius * 2,
        )
        return
      }
      context.beginPath()
      context.arc(point.x, point.y, dotRadius, 0, Math.PI * 2)
      context.fill()
    })
  }

  watch(
    () => toValue(canvas),
    (el, _old, onCleanup) => {
      if (!el) return
      draw()
      const observer = new ResizeObserver(draw)
      observer.observe(el)
      onCleanup(() => observer.disconnect())
    },
    { immediate: true },
  )

  watch(() => toValue(points), draw, { deep: true })
  watch(() => toValue(edges), draw, { deep: true })
}
