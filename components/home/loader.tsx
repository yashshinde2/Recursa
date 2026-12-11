'use client'

import { useEffect, useRef } from 'react'

import { useLenis } from '@/components/smooth-scroll'
import { gsap, useGSAP } from '@/lib/gsap'
import { INTRO_STORAGE_KEY } from '@/lib/intro-session'

const STROKE_WIDTH = 2

// The logo mark at 96px, in pixels measured from the centre of its innermost square.
const SQUARES = [
  { x: -16, y: -78, size: 94 },
  { x: -16, y: -42, size: 58 },
  { x: -16, y: -16, size: 32 },
] as const

const WINDOW_OFFSET = { x: -31, y: 31 }

// Runs while the HTML is parsed, so a returning visitor never sees the
// overlay flash before hydration removes it.
const HIDE_IF_SEEN = `try{if(sessionStorage.getItem(${JSON.stringify(INTRO_STORAGE_KEY)})==="1")document.currentScript.parentElement.style.display="none"}catch(e){}`

type LoaderProps = {
  /** Render the pre-hydration script. Only useful in server-rendered HTML. */
  inlineSessionCheck: boolean
  /** Called once, as the curtain starts sliding up. Must be stable. */
  onReveal: () => void
  /** Called once, when the overlay can be removed. Must be stable. */
  onDone: () => void
}

export function Loader({ inlineSessionCheck, onReveal, onDone }: LoaderProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const skipRef = useRef<() => void>(() => {})
  const lenis = useLenis()

  useEffect(() => {
    if (!lenis) return
    lenis.stop()
    return () => lenis.start()
  }, [lenis])

  useGSAP(
    () => {
      const root = rootRef.current
      if (!root) return

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        onDone()
        return
      }

      const select = gsap.utils.selector(root)
      const strokes = select('[data-loader-stroke]')
      const logo = select('[data-loader-logo]')[0]
      const counter = select('[data-loader-counter]')[0]
      const chrome = select('[data-loader-chrome]')

      const count = { value: 0 }
      let lastCount = -1
      let revealed = false

      const reveal = () => {
        if (revealed) return
        revealed = true
        root.style.pointerEvents = 'none'
        gsap.set(root, { willChange: 'transform' })
        onReveal()
      }

      const timeline = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onComplete: () => {
          gsap.set(root, { willChange: 'auto' })
          onDone()
        },
      })

      timeline
        .to(strokes, { strokeDashoffset: 0, duration: 0.9, stagger: 0.18 }, 0)
        .to(
          count,
          {
            value: 100,
            duration: 1.9,
            ease: 'power2.out',
            onUpdate: () => {
              const rounded = Math.round(count.value)
              if (rounded !== lastCount) {
                lastCount = rounded
                counter.textContent = String(rounded).padStart(2, '0')
              }
            },
          },
          0,
        )
        .addLabel('reveal', 1.95)
        .to(chrome, { autoAlpha: 0, duration: 0.25 }, 'reveal')
        .to(
          logo,
          {
            scale: 1.12,
            opacity: 0,
            duration: 0.65,
            ease: 'power3.out',
            transformOrigin: '50% 50%',
          },
          'reveal',
        )
        .to(
          root,
          {
            yPercent: -100,
            duration: 0.9,
            ease: 'power3.inOut',
            onStart: reveal,
          },
          'reveal+=0.05',
        )

      const revealTime = timeline.labels.reveal

      const skip = () => {
        if (timeline.time() >= revealTime) return
        timeline.seek(revealTime, false).timeScale(1.4)
      }
      skipRef.current = skip

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') skip()
      }
      window.addEventListener('keydown', handleKeyDown)

      return () => {
        window.removeEventListener('keydown', handleKeyDown)
        gsap.set(root, { willChange: 'auto' })
        skipRef.current = () => {}
      }
    },
    { dependencies: [onReveal, onDone] },
  )

  return (
    <div
      ref={rootRef}
      // The inline script may have hidden this element before hydration.
      suppressHydrationWarning
      onClick={() => skipRef.current()}
      className="fixed inset-0 z-[90] flex cursor-pointer items-center justify-center bg-ink text-bone motion-reduce:hidden"
    >
      {inlineSessionCheck && (
        <script dangerouslySetInnerHTML={{ __html: HIDE_IF_SEEN }} />
      )}

      <p role="status" className="sr-only">
        Loading
      </p>

      <div
        data-loader-logo
        aria-hidden="true"
        className="pointer-events-none flex items-center justify-center"
      >
        <svg
          width="192"
          height="192"
          viewBox="-96 -96 192 192"
          className="overflow-visible"
        >
          <g
            transform={`translate(${WINDOW_OFFSET.x} ${WINDOW_OFFSET.y})`}
            fill="none"
            strokeWidth={STROKE_WIDTH}
            className="stroke-bone"
          >
            {SQUARES.map((square) => (
              <rect
                key={square.size}
                data-loader-stroke
                x={square.x}
                y={square.y}
                width={square.size}
                height={square.size}
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1}
              />
            ))}
          </g>
        </svg>
      </div>

      <span
        data-loader-counter
        data-loader-chrome
        aria-hidden="true"
        className="absolute translate-y-24 font-mono text-sm tracking-[0.2em] tabular-nums"
      >
        00
      </span>

      <button
        type="button"
        data-loader-chrome
        className="absolute right-5 bottom-6 px-1.5 py-2 font-mono text-xs tracking-[0.16em] text-steel uppercase transition-colors duration-300 hover:text-bone md:right-8"
      >
        Skip
      </button>
    </div>
  )
}
