'use client'

import { useEffect, useRef } from 'react'

import { useLenis } from '@/components/smooth-scroll'
import { gsap, useGSAP } from '@/lib/gsap'
import { INTRO_STORAGE_KEY } from '@/lib/intro-session'

let hasPlayedThisPageLoad = false

const SAFETY_TIMEOUT = 3000

const HIDE_IF_SEEN = `try{if(sessionStorage.getItem(${JSON.stringify(INTRO_STORAGE_KEY)})==="1")document.currentScript.parentElement.style.display="none"}catch(e){}`

const SQUARES = Array.from({ length: 5 }, (_, index) => {
  const size = 164 * 0.72 ** index
  return {
    index,
    size,
    offset: (200 - size) / 2,
    turn: index * 8,
  }
})

type LoaderProps = {
  inlineSessionCheck?: boolean
  onReveal: () => void
  onDone: () => void
}

export function Loader({ inlineSessionCheck = false, onReveal, onDone }: LoaderProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const lenis = useLenis()
  const shouldPlay = !hasPlayedThisPageLoad

  useEffect(() => {
    if (!lenis || !shouldPlay) return
    lenis.stop()
    return () => lenis.start()
  }, [lenis, shouldPlay])

  useEffect(() => {
    if (!shouldPlay) onDone()
  }, [onDone, shouldPlay])

  useGSAP(
    () => {
      const root = rootRef.current
      if (!root || hasPlayedThisPageLoad) return

      const logoWrap = root.querySelector<HTMLElement>('[data-loader-logo]')
      const rects = Array.from(root.querySelectorAll<SVGRectElement>('[data-loader-stroke]'))
      const centerBlock = root.querySelector<SVGRectElement>('[data-loader-center]')

      let revealed = false

      const unlockScroll = () => {
        lenis?.start()
      }

      const fireReveal = () => {
        if (revealed) return
        revealed = true
        root.style.pointerEvents = 'none'
        onReveal()
      }

      const finish = () => {
        hasPlayedThisPageLoad = true
        window.clearTimeout(safetyTimer)
        unlockScroll()
        gsap.set(root, { willChange: 'auto' })
        onDone()
      }

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      if (reducedMotion) {
        gsap.set(rects, { strokeDashoffset: 0 })
        if (centerBlock) gsap.set(centerBlock, { scale: 1, transformOrigin: '50% 50%' })

        const rmTl = gsap.timeline({ onComplete: finish })
        rmTl.to(root, {
          opacity: 0,
          duration: 0.25,
          ease: 'power2.out',
          onStart: fireReveal,
        })

        const safetyTimer = window.setTimeout(() => {
          fireReveal()
          rmTl.progress(1)
        }, SAFETY_TIMEOUT)

        const handleKeyDown = (event: KeyboardEvent) => {
          if (event.key === 'Escape') {
            fireReveal()
            rmTl.progress(1)
          }
        }
        window.addEventListener('keydown', handleKeyDown)

        return () => {
          window.clearTimeout(safetyTimer)
          window.removeEventListener('keydown', handleKeyDown)
          rmTl.kill()
          unlockScroll()
        }
      }

      gsap.set(root, { willChange: 'transform' })
      if (centerBlock) {
        gsap.set(centerBlock, { scale: 0, transformOrigin: '50% 50%' })
      }

      // Single timeline (~1.45s total):
      // 0.00s - 0.77s: 5 squares draw (0.45s each, 0.08s stagger)
      // 0.50s - 0.80s: orange centre block scales 0 -> 1
      // 0.85s - 1.45s: curtain slides up 0 -> -100%, mark scales 1 -> 1.08 & fades 0.3s
      const timeline = gsap.timeline({ onComplete: finish })

      timeline
        .fromTo(
          rects,
          { strokeDashoffset: 1 },
          {
            strokeDashoffset: 0,
            duration: 0.45,
            stagger: 0.08,
            ease: 'power2.out',
          },
          0,
        )
        .to(
          centerBlock ?? [],
          {
            scale: 1,
            duration: 0.3,
            ease: 'back.out(2)',
          },
          0.5,
        )
        .to(
          logoWrap ?? [],
          {
            scale: 1.08,
            opacity: 0,
            duration: 0.3,
            ease: 'power2.out',
          },
          0.85,
        )
        .to(
          root,
          {
            yPercent: -100,
            duration: 0.6,
            ease: 'power3.inOut',
            onStart: fireReveal,
          },
          0.85,
        )

      const finishInstantly = () => {
        fireReveal()
        timeline.progress(1)
      }

      const safetyTimer = window.setTimeout(finishInstantly, SAFETY_TIMEOUT)

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') finishInstantly()
      }
      window.addEventListener('keydown', handleKeyDown)

      return () => {
        window.clearTimeout(safetyTimer)
        window.removeEventListener('keydown', handleKeyDown)
        timeline.kill()
        gsap.set(root, { willChange: 'auto' })
        unlockScroll()
      }
    },
    { dependencies: [onReveal, onDone, lenis] },
  )

  if (!shouldPlay) return null

  return (
    <>
      <noscript>
        <style>{`[data-loader-overlay]{display:none!important}`}</style>
      </noscript>
      <div
        ref={rootRef}
        data-loader-overlay
        suppressHydrationWarning
        style={{ contain: 'layout paint' }}
        className="fixed inset-0 z-[90] flex h-dvh w-full items-center justify-center bg-ink pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] text-bone"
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
            viewBox="0 0 200 200"
            className="aspect-square h-auto w-[min(56vw,44dvh,360px)] overflow-visible"
          >
            <g fill="none" strokeWidth={1.6} className="stroke-bone">
              {SQUARES.map((sq) => (
                <rect
                  key={sq.index}
                  data-loader-stroke
                  x={sq.offset}
                  y={sq.offset}
                  width={sq.size}
                  height={sq.size}
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={1}
                  transform={`rotate(${sq.turn} 100 100)`}
                />
              ))}
            </g>
            <rect
              data-loader-center
              x="92"
              y="92"
              width="16"
              height="16"
              className="fill-signal"
            />
          </svg>
        </div>
      </div>
    </>
  )
}
