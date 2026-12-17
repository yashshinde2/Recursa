'use client'

import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { usePathname } from 'next/navigation'
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'

import { gsap, ScrollTrigger } from '@/lib/gsap'

const LenisContext = createContext<Lenis | null>(null)

export function useLenis() {
  return useContext(LenisContext)
}

export function scrollToTarget(lenis: Lenis | null, target: string | number) {
  if (lenis) {
    lenis.scrollTo(target, { force: true })
    return
  }

  if (typeof target === 'number') {
    window.scrollTo({ top: target })
    return
  }

  document.querySelector(target)?.scrollIntoView()
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null)
  const pathname = usePathname()

  // Ensure route changes without a hash (e.g. /team, /services/*) start at top (y = 0)
  useEffect(() => {
    if (typeof window === 'undefined' || window.location.hash) return
    if (lenis) {
      lenis.scrollTo(0, { immediate: true, force: true })
    }
    window.scrollTo(0, 0)
  }, [pathname, lenis])

  useEffect(() => {
    let cancelled = false

    // Refresh ScrollTrigger once after fonts and images have loaded
    const refreshOnce = async () => {
      try {
        if (document.fonts?.ready) {
          await document.fonts.ready
        }
      } catch {
        // Ignore font readiness errors
      }
      if (document.readyState !== 'complete') {
        await new Promise<void>((resolve) => {
          window.addEventListener('load', () => resolve(), { once: true })
        })
      }
      if (!cancelled) {
        ScrollTrigger.refresh()
      }
    }
    void refreshOnce()

    // Disable Lenis on touch devices so phones use native scrolling
    const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches
    if (isTouch) {
      return () => {
        cancelled = true
      }
    }

    // Lenis honours prefers-reduced-motion itself (respectReducedMotion):
    // smoothing is dropped and programmatic scrolls become instant.
    const instance = new Lenis({ anchors: true, autoRaf: false })
    const tick = (time: number) => instance.raf(time * 1000)

    instance.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    setLenis(instance)

    return () => {
      cancelled = true
      gsap.ticker.remove(tick)
      instance.destroy()
      setLenis(null)
    }
  }, [])

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>
}
