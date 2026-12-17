'use client'

import { useRef } from 'react'

import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'

const DESKTOP_QUERY =
  '(hover: hover) and (pointer: fine) and (min-width: 768px) and (prefers-reduced-motion: no-preference)'
const MOBILE_OR_TOUCH_QUERY =
  '(max-width: 767px) and (prefers-reduced-motion: no-preference), (hover: none) and (min-width: 768px) and (prefers-reduced-motion: no-preference)'

const ALL_SQUARES = Array.from({ length: 10 }, (_, index) => {
  const size = 1000 * 0.78 ** index
  return {
    index,
    size,
    offset: (1000 - size) / 2,
    turn: index * 8,
  }
})

const LAYER_GROUPS = [
  { id: 'outer', squares: ALL_SQUARES.slice(0, 4), reach: 16 },
  { id: 'middle', squares: ALL_SQUARES.slice(4, 7), reach: 30 },
  { id: 'inner', squares: ALL_SQUARES.slice(7, 10), reach: 46 },
] as const

export function HeroSquares() {
  const rootRef = useRef<HTMLDivElement>(null)

  useGSAP(() => {
    const root = rootRef.current
    if (!root) return

    const select = gsap.utils.selector(root)
    const breathe = select('[data-hero-breathe]')[0] as HTMLElement
    const layers = select('[data-square-layer]') as HTMLElement[]
    const dot = select('[data-hero-dot]')[0] as HTMLElement | undefined
    const media = gsap.matchMedia()

    const attachPauseControls = (timeline: gsap.core.Timeline) => {
      let isInView = true
      const syncPaused = () => {
        timeline.paused(!isInView || document.hidden)
      }

      const visibility = ScrollTrigger.create({
        trigger: root,
        start: 'top bottom',
        end: 'bottom top',
        onToggle: (self) => {
          isInView = self.isActive
          syncPaused()
        },
      })

      document.addEventListener('visibilitychange', syncPaused)
      syncPaused()

      return () => {
        visibility.kill()
        document.removeEventListener('visibilitychange', syncPaused)
        timeline.kill()
      }
    }

    media.add(DESKTOP_QUERY, () => {
      const loop = gsap.timeline()

      // Slow, calm rotation speeds per layer for depth
      const rotations = [
        { angle: 360, duration: 140 },
        { angle: -360, duration: 180 },
        { angle: 360, duration: 220 },
      ]

      layers.forEach((layer, index) => {
        const cfg = rotations[index] ?? rotations[0]
        loop.to(
          layer,
          { rotation: cfg.angle, duration: cfg.duration, ease: 'none', repeat: -1 },
          0,
        )
      })

      if (breathe) {
        loop.to(
          breathe,
          { scale: 1.05, duration: 6, ease: 'sine.inOut', yoyo: true, repeat: -1 },
          0,
        )
      }

      if (dot) {
        loop.fromTo(
          dot,
          { scale: 0.85, opacity: 0.55 },
          { scale: 1.3, opacity: 1, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 },
          0,
        )
      }

      const cleanupPause = attachPauseControls(loop)

      const settle = { duration: 1.6, ease: 'power3.out' }
      const movers = layers.map((layer, index) => ({
        x: gsap.quickTo(layer, 'x', settle),
        y: gsap.quickTo(layer, 'y', settle),
        reach: LAYER_GROUPS[index]?.reach ?? 20,
      }))

      const handleMove = (event: PointerEvent) => {
        const offsetX = event.clientX / window.innerWidth - 0.5
        const offsetY = event.clientY / window.innerHeight - 0.5

        for (const mover of movers) {
          mover.x(offsetX * mover.reach)
          mover.y(offsetY * mover.reach)
        }
      }

      window.addEventListener('pointermove', handleMove)
      return () => {
        cleanupPause()
        window.removeEventListener('pointermove', handleMove)
      }
    })

    // Touch devices & <768px: gentle slow rotation + breathing + dot pulse (no mouse parallax)
    media.add(MOBILE_OR_TOUCH_QUERY, () => {
      const loop = gsap.timeline()

      if (layers[0]) {
        loop.to(layers[0], { rotation: 360, duration: 160, ease: 'none', repeat: -1 }, 0)
      }

      if (breathe) {
        loop.to(
          breathe,
          { scale: 1.04, duration: 7, ease: 'sine.inOut', yoyo: true, repeat: -1 },
          0,
        )
      }

      if (dot) {
        loop.fromTo(
          dot,
          { scale: 0.85, opacity: 0.55 },
          { scale: 1.3, opacity: 1, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 },
          0,
        )
      }

      return attachPauseControls(loop)
    })

    return () => media.revert()
  })

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div
        data-hero-squares
        data-reveal="pending"
        className="absolute top-1/2 left-1/2 aspect-square h-[135%] -translate-x-1/2 -translate-y-1/2 lg:left-[64%]"
      >
        <div data-hero-breathe className="relative h-full w-full">
          {LAYER_GROUPS.map((group) => (
            <div
              key={group.id}
              data-square-layer
              style={{ willChange: 'transform' }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <svg
                viewBox="0 0 1000 1000"
                fill="none"
                className="h-full w-full"
              >
                {group.squares.map((sq) => (
                  <rect
                    key={sq.index}
                    data-square
                    x={sq.offset}
                    y={sq.offset}
                    width={sq.size}
                    height={sq.size}
                    strokeWidth={1.2}
                    transform={`rotate(${sq.turn} 500 500)`}
                    className="stroke-steel/15"
                  />
                ))}
              </svg>
            </div>
          ))}
          <span
            data-hero-dot
            className="absolute top-1/2 left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal"
          />
        </div>
      </div>
    </div>
  )
}
