// Elements that keep their own click behaviour instead of starting a drag
const INTERACTIVE = 'a, button, input, select, textarea, [role="button"]'

// Time constant (ms) of the exponential slowdown after release
const INERTIA_TIME_CONSTANT = 325
// Stop the inertia below this speed (px/ms)
const INERTIA_MIN_SPEED = 0.05
// A release this long after the last move means the pointer was resting
const INERTIA_MAX_IDLE = 80

// Scroll an element by dragging it with a mouse or pen, with inertia on release.
// Touch is ignored so native touch scrolling keeps working, and dragging does
// not start on links or buttons. While dragging, the element gets the
// `data-drag-scrolling` attribute for styling.
// Also returns `scrollTo` for an eased programmatic scroll that is driven here
// rather than by the browser's `behavior: 'smooth'`, so it looks the same
// everywhere. It is cancelled by the user grabbing or wheel-scrolling the element.
// The returned promise resolves `true` once the element has arrived, or `false`
// if the scroll was cancelled or replaced.
export default function (
  target: MaybeRefOrGetter<HTMLElement | null | undefined>,
) {
  let animateScrollTo = (_position: {
    left?: number
    top?: number
  }): Promise<boolean> => Promise.resolve(false)

  watch(
    () => toValue(target),
    (el, _old, onCleanup) => {
      if (!el) return

      let pointerId: number | null = null
      let lastX = 0
      let lastY = 0
      let lastTime = 0
      let vx = 0
      let vy = 0
      let frame = 0
      let settleScroll: ((completed: boolean) => void) | null = null

      const prefersReducedMotion = () =>
        matchMedia('(prefers-reduced-motion: reduce)').matches

      const stopInertia = () => {
        cancelAnimationFrame(frame)
        frame = 0
        settleScroll?.(false)
        settleScroll = null
      }

      const scrollTo = ({
        left = el.scrollLeft,
        top = el.scrollTop,
      }: {
        left?: number
        top?: number
      }) => {
        stopInertia()
        const fromX = el.scrollLeft
        const fromY = el.scrollTop
        const distance = Math.hypot(left - fromX, top - fromY)
        if (!distance) return Promise.resolve(true)
        if (prefersReducedMotion()) {
          el.scrollTo({ left, top })
          return Promise.resolve(true)
        }

        const duration = Math.min(800, Math.max(300, distance * 0.4))
        return new Promise<boolean>((resolve) => {
          settleScroll = resolve
          // Advance by capped frame time instead of wall-clock time, so a busy
          // main thread (e.g. rendering the next page) pauses the animation
          // rather than skipping ahead to the end
          let elapsed = 0
          let last = 0
          const step = (now: number) => {
            elapsed += last ? Math.min(now - last, 50) : 0
            last = now
            const t = Math.min(elapsed / duration, 1)
            const eased = 1 - Math.pow(1 - t, 3)
            el.scrollLeft = fromX + (left - fromX) * eased
            el.scrollTop = fromY + (top - fromY) * eased
            if (t < 1) {
              frame = requestAnimationFrame(step)
            } else {
              frame = 0
              settleScroll = null
              resolve(true)
            }
          }
          frame = requestAnimationFrame(step)
        })
      }
      animateScrollTo = scrollTo

      const startInertia = () => {
        let x = el.scrollLeft
        let y = el.scrollTop
        let last = performance.now()

        const step = (now: number) => {
          const dt = Math.min(now - last, 50)
          last = now

          // Track the position as a float and compare with what the browser
          // actually applied, to detect the edge of the scroll area
          x += vx * dt
          el.scrollLeft = x
          if (Math.abs(el.scrollLeft - x) > 1) {
            vx = 0
            x = el.scrollLeft
          }
          y += vy * dt
          el.scrollTop = y
          if (Math.abs(el.scrollTop - y) > 1) {
            vy = 0
            y = el.scrollTop
          }

          const decay = Math.exp(-dt / INERTIA_TIME_CONSTANT)
          vx *= decay
          vy *= decay

          frame =
            Math.abs(vx) > INERTIA_MIN_SPEED || Math.abs(vy) > INERTIA_MIN_SPEED
              ? requestAnimationFrame(step)
              : 0
        }
        frame = requestAnimationFrame(step)
      }

      const onPointerDown = (e: PointerEvent) => {
        stopInertia()
        if (e.pointerType === 'touch' || e.button !== 0) return
        const interactive = (e.target as Element).closest(INTERACTIVE)
        if (interactive && el.contains(interactive)) return

        pointerId = e.pointerId
        lastX = e.clientX
        lastY = e.clientY
        lastTime = e.timeStamp
        vx = 0
        vy = 0
        el.setPointerCapture(e.pointerId)
        el.dataset.dragScrolling = ''
      }

      const onPointerMove = (e: PointerEvent) => {
        if (e.pointerId !== pointerId) return
        const dx = e.clientX - lastX
        const dy = e.clientY - lastY
        const dt = e.timeStamp - lastTime

        el.scrollLeft -= dx
        el.scrollTop -= dy

        // Smoothed release velocity in px/ms
        if (dt > 0) {
          vx = vx * 0.5 + (-dx / dt) * 0.5
          vy = vy * 0.5 + (-dy / dt) * 0.5
        }
        lastX = e.clientX
        lastY = e.clientY
        lastTime = e.timeStamp
      }

      const onPointerEnd = (e: PointerEvent) => {
        if (e.pointerId !== pointerId) return
        pointerId = null
        delete el.dataset.dragScrolling

        const resting = e.timeStamp - lastTime > INERTIA_MAX_IDLE
        if (!resting && !prefersReducedMotion()) startInertia()
      }

      // Stop the browser's own drag of images and the like while dragging
      const onDragStart = (e: DragEvent) => {
        if (pointerId !== null) e.preventDefault()
      }

      el.addEventListener('pointerdown', onPointerDown)
      el.addEventListener('pointermove', onPointerMove)
      el.addEventListener('pointerup', onPointerEnd)
      el.addEventListener('pointercancel', onPointerEnd)
      el.addEventListener('dragstart', onDragStart)
      el.addEventListener('wheel', stopInertia, { passive: true })

      onCleanup(() => {
        stopInertia()
        animateScrollTo = () => Promise.resolve(false)
        delete el.dataset.dragScrolling
        el.removeEventListener('pointerdown', onPointerDown)
        el.removeEventListener('pointermove', onPointerMove)
        el.removeEventListener('pointerup', onPointerEnd)
        el.removeEventListener('pointercancel', onPointerEnd)
        el.removeEventListener('dragstart', onDragStart)
        el.removeEventListener('wheel', stopInertia)
      })
    },
    { immediate: true },
  )

  return {
    scrollTo: (position: { left?: number; top?: number }) =>
      animateScrollTo(position),
  }
}
