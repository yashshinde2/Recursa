'use client'

import { useEffect, useRef } from 'react'

import { useLenis } from '@/components/smooth-scroll'
import { gsap, useGSAP } from '@/lib/gsap'

let hasPlayedThisPageLoad = false

const SAFETY_TIMEOUT = 7000
const FONT_CAP_MS = 4000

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
  onReveal: () => void
  onDone: () => void
}

export function Loader({ onReveal, onDone }: LoaderProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const skipRef = useRef<() => void>(() => {})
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

      const select = gsap.utils.selector(root)
      const svg = root.querySelector<SVGSVGElement>('[data-loader-svg]')
      const logoWrap = select('[data-loader-logo]')[0] as HTMLElement | undefined
      const rects = Array.from(root.querySelectorAll<SVGRectElement>('[data-loader-stroke]'))
      const centerBlock = root.querySelector<SVGRectElement>('[data-loader-center]')
      const counter = select('[data-loader-counter]')[0] as HTMLElement | undefined
      const progressLine = select('[data-loader-line]')[0] as HTMLElement | undefined
      const chrome = select('[data-loader-chrome]') as HTMLElement[]

      let cancelled = false
      let revealed = false
      let exited = false
      let lastCount = -1
      let centerPopped = false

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
        if (cancelled) return
        hasPlayedThisPageLoad = true
        window.clearTimeout(safetyTimer)
        unlockScroll()
        gsap.set(root, { willChange: 'auto' })
        if (logoWrap) gsap.set(logoWrap, { willChange: 'auto' })
        onDone()
      }

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

      if (reducedMotion) {
        // Show complete mark immediately, count 1 -> 100 over 0.6s, then fade out 0.3s
        rects.forEach((rect) => {
          rect.style.strokeDashoffset = '0'
          rect.style.opacity = '1'
        })
        if (centerBlock) gsap.set(centerBlock, { scale: 1, transformOrigin: '50% 50%' })
        if (progressLine) progressLine.style.transform = 'scaleX(1)'

        const rmState = { val: 1 }
        const rmTl = gsap.timeline({ onComplete: finish })
        rmTl
          .to(rmState, {
            val: 100,
            duration: 0.6,
            ease: 'power1.out',
            onUpdate: () => {
              const rounded = Math.max(1, Math.min(100, Math.round(rmState.val)))
              if (rounded !== lastCount && counter) {
                lastCount = rounded
                counter.textContent = String(rounded)
              }
            },
          })
          .to(root, {
            opacity: 0,
            duration: 0.3,
            ease: 'power2.out',
            onStart: fireReveal,
          })

        const safetyTimer = window.setTimeout(() => {
          fireReveal()
          rmTl.progress(1)
        }, SAFETY_TIMEOUT)

        return () => {
          cancelled = true
          window.clearTimeout(safetyTimer)
          rmTl.kill()
          unlockScroll()
        }
      }

      const easeStroke = gsap.parseEase('power2.out')
      const easeSvg = gsap.parseEase('power1.out')
      const state = { p: 0 }

      if (centerBlock) {
        gsap.set(centerBlock, { scale: 0, transformOrigin: '50% 50%' })
      }
      gsap.set(root, { willChange: 'transform' })
      if (logoWrap) gsap.set(logoWrap, { willChange: 'transform' })

      const render = () => {
        const p = state.p

        // 1. Counter (1..100, only update DOM when integer changes)
        const rounded = Math.max(1, Math.min(100, Math.round(p * 100)))
        if (rounded !== lastCount && counter) {
          lastCount = rounded
          counter.textContent = String(rounded)
        }

        // 2. Five concentric squares drawing & fading across staggered segments
        for (let i = 0; i < rects.length; i++) {
          const rect = rects[i]
          const start = i * 0.16
          const local = gsap.utils.clamp(0, 1, (p - start) / 0.32)
          rect.style.strokeDashoffset = String(1 - easeStroke(local))
          rect.style.opacity = String(gsap.utils.clamp(0, 1, local / 0.3))
        }

        // 3. Whole SVG rotation (0 -> -18deg) and scale (0.9 -> 1)
        if (svg) {
          const ep = easeSvg(p)
          svg.style.transform = `rotate(${-18 * ep}deg) scale(${0.9 + 0.1 * ep})`
        }

        // 4. Bottom progress line
        if (progressLine) {
          progressLine.style.transform = `scaleX(${p})`
        }

        // 5. Orange centre block pops in once at p >= 0.96
        if (p >= 0.96 && !centerPopped && centerBlock) {
          centerPopped = true
          gsap.to(centerBlock, {
            scale: 1,
            duration: 0.45,
            ease: 'back.out(2)',
          })
        }
      }

      render()

      let activeTween: gsap.core.Tween | null = null
      let exitTl: gsap.core.Timeline | null = null
      let holdCall: gsap.core.Tween | null = null

      const runExit = () => {
        if (exited || cancelled) return
        exited = true

        exitTl = gsap.timeline({ onComplete: finish })
        exitTl
          .to(chrome, { opacity: 0, duration: 0.25, ease: 'power2.out' }, 0)
          .to(
            logoWrap ?? [],
            {
              scale: 1.1,
              opacity: 0,
              duration: 0.45,
              ease: 'power2.out',
            },
            0,
          )
          .to(
            root,
            {
              yPercent: -100,
              duration: 0.9,
              ease: 'power3.inOut',
              onStart: fireReveal,
            },
            0,
          )
      }

      const fontsReady =
        typeof document !== 'undefined' && document.fonts?.ready
          ? Promise.race([
              document.fonts.ready,
              new Promise<void>((resolve) => window.setTimeout(resolve, FONT_CAP_MS)),
            ])
          : Promise.resolve()

      const phaseA = new Promise<void>((resolve) => {
        activeTween = gsap.to(state, {
          p: 0.9,
          duration: 2.0,
          ease: 'power1.inOut',
          onUpdate: render,
          onComplete: resolve,
        })
      })

      void Promise.all([phaseA, fontsReady]).then(() => {
        if (cancelled || exited) return
        activeTween = gsap.to(state, {
          p: 1,
          duration: 0.5,
          ease: 'power2.out',
          onUpdate: render,
          onComplete: () => {
            if (cancelled || exited) return
            holdCall = gsap.delayedCall(0.2, runExit)
          },
        })
      })

      const skip = () => {
        if (exited || cancelled) return
        activeTween?.kill()
        holdCall?.kill()
        state.p = 1
        render()
        runExit()
      }
      skipRef.current = skip

      const safetyTimer = window.setTimeout(() => {
        skip()
      }, SAFETY_TIMEOUT)

      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') skip()
      }
      window.addEventListener('keydown', handleKeyDown)

      return () => {
        cancelled = true
        window.clearTimeout(safetyTimer)
        window.removeEventListener('keydown', handleKeyDown)
        activeTween?.kill()
        holdCall?.kill()
        exitTl?.kill()
        gsap.set(root, { willChange: 'auto' })
        if (logoWrap) gsap.set(logoWrap, { willChange: 'auto' })
        unlockScroll()
        skipRef.current = () => {}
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
        onClick={() => skipRef.current()}
        style={{ contain: 'layout paint' }}
        className="fixed inset-0 z-[90] flex h-dvh w-full cursor-pointer items-center justify-center bg-ink text-bone"
      >
        <p role="status" className="sr-only">
          Loading
        </p>

        <div
          data-loader-logo
          aria-hidden="true"
          className="pointer-events-none flex items-center justify-center"
        >
          <svg
            data-loader-svg
            viewBox="0 0 200 200"
            className="h-auto w-[min(62vw,52dvh,420px)] aspect-square overflow-visible"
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
                  style={{ opacity: 0 }}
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

        <span
          data-loader-counter
          data-loader-chrome
          aria-hidden="true"
          className="fixed bottom-[max(1.5rem,env(safe-area-inset-bottom))] left-[max(1.25rem,env(safe-area-inset-left))] min-w-[3ch] text-right font-mono text-sm tracking-[0.2em] tabular-nums md:bottom-[max(2rem,env(safe-area-inset-bottom))] md:left-[max(2rem,env(safe-area-inset-left))]"
        >
          1
        </span>

        <button
          type="button"
          data-loader-chrome
          className="fixed right-[max(1.25rem,env(safe-area-inset-right))] bottom-[max(1.25rem,env(safe-area-inset-bottom))] inline-flex min-h-11 min-w-11 items-center justify-center px-2 font-mono text-xs tracking-[0.16em] text-steel uppercase transition-colors duration-300 hover:text-bone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal md:right-[max(2rem,env(safe-area-inset-right))] md:bottom-[max(1.5rem,env(safe-area-inset-bottom))]"
        >
          Skip
        </button>

        <div
          data-loader-line
          aria-hidden="true"
          style={{ transform: 'scaleX(0)', transformOrigin: 'left' }}
          className="pointer-events-none fixed inset-x-0 bottom-0 h-px bg-bone"
        />
      </div>
    </>
  )
}
