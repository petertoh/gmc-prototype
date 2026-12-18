// Draws a small, non-interactive copy of the category web: every point is
// connected by a line to every other point (one line per pair, no duplicates -
// see getUniquePairs.ts). `points` are normalized (0-1) positions, so the web
// keeps the same shape as the large one in ProjectsConstellation.vue at any size.
// Redraws whenever the canvas resizes or `points` change.
const LINE_WIDTH = 1
const DEFAULT_COLOR = '#0000ff'
const DOT_RADIUS = 1.5

export type WebPoint = { x: number; y: number }

export default function (
  canvas: MaybeRefOrGetter<HTMLCanvasElement | null | undefined>,
  points: MaybeRefOrGetter<WebPoint[]>,
  color: MaybeRefOrGetter<string> = DEFAULT_COLOR,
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
    const inset = DOT_RADIUS
    const scaled = toValue(points).map((point) => ({
      x: inset + point.x * (width - inset * 2),
      y: inset + point.y * (height - inset * 2),
    }))

    context.lineWidth = LINE_WIDTH
    context.strokeStyle = toValue(color)
    getUniquePairs(scaled).forEach(([from, to]) => {
      context.beginPath()
      context.moveTo(from.x, from.y)
      context.lineTo(to.x, to.y)
      context.stroke()
    })

    context.fillStyle = toValue(color)
    scaled.forEach((point) => {
      context.beginPath()
      context.arc(point.x, point.y, DOT_RADIUS, 0, Math.PI * 2)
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
}
