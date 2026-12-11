'use client'

import { useRef } from 'react'

import { HeroSquares } from '@/components/home/hero-squares'
import { MagneticButton } from '@/components/magnetic-button'
import { useLenis } from '@/components/smooth-scroll'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { scrollToSection } from '@/lib/scroll-to'
import { HERO, PRIMARY_CTA } from '@/lib/site'

type HeroProps = {
  /** False while the loader still covers the page; the intro waits for it. */
  ready: boolean
}

export function Hero({ ready }: HeroProps) {
  const sectionRef = useRef<HTMLElement>(null)
  const lenis = useLenis()

  const handleStoryClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    scrollToSection(lenis, HERO.storyHref, { duration: 1.2 })
  }

  useGSAP(
    () => {
      const section = sectionRef.current
      if (!section || !ready) return

      const media = gsap.matchMedia()

      media.add('(prefers-reduced-motion: no-preference)', () => {
        const select = gsap.utils.selector(section)
        const headline = select('[data-hero-headline]')[0] as HTMLElement
        const lines = select('[data-hero-line]') as HTMLElement[]
        const squares = select('[data-hero-squares]')[0] as HTMLElement
        const items = select('[data-hero-item]') as HTMLElement[]
        const cue = select('[data-hero-cue]')[0]
        const storyArrow = select('[data-hero-story-arrow]')[0]

        headline.dataset.reveal = 'ready'
        for (const element of [squares, ...items]) {
          element.dataset.reveal = 'ready'
        }

        gsap.fromTo(
          lines,
          { y: 24, autoAlpha: 0 },
          {
            y: 0,
            autoAlpha: 1,
            duration: 0.6,
            stagger: 0.08,
            ease: 'power3.out',
          },
        )

        gsap.fromTo(
          squares,
          { autoAlpha: 0, scale: 1.12 },
          { autoAlpha: 1, scale: 1, duration: 1.8, ease: 'power3.out' },
        )

        gsap.fromTo(
          items,
          { autoAlpha: 0, y: 20 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.6,
            delay: 0.25,
            stagger: 0.08,
            ease: 'power3.out',
          },
        )

        const loopTweens: gsap.core.Tween[] = []

        if (cue) {
          loopTweens.push(
            gsap.fromTo(
              cue,
              { yPercent: -100 },
              {
                yPercent: 100,
                duration: 2.2,
                delay: 0.8,
                ease: 'power3.out',
                repeat: -1,
                repeatDelay: 0.2,
              },
            ),
          )
        }

        if (storyArrow) {
          loopTweens.push(
            gsap.to(storyArrow, {
              y: 4,
              duration: 1.4,
              ease: 'sine.inOut',
              yoyo: true,
              repeat: -1,
            }),
          )
        }

        let isInView = true
        const syncLoops = () => {
          const paused = !isInView || document.hidden
          loopTweens.forEach((t) => t.paused(paused))
        }
        const visibility = ScrollTrigger.create({
          trigger: section,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => {
            isInView = self.isActive
            syncLoops()
          },
        })
        document.addEventListener('visibilitychange', syncLoops)

        return () => {
          visibility.kill()
          document.removeEventListener('visibilitychange', syncLoops)
          loopTweens.forEach((t) => t.kill())
        }
      })

      media.add('(prefers-reduced-motion: reduce)', () => {
        const select = gsap.utils.selector(section)
        const headline = select('[data-hero-headline]')[0] as HTMLElement
        const lines = select('[data-hero-line]') as HTMLElement[]
        const squares = select('[data-hero-squares]')[0] as HTMLElement
        const items = select('[data-hero-item]') as HTMLElement[]

        if (headline) headline.dataset.reveal = 'ready'
        for (const element of [squares, ...items]) {
          if (element) element.dataset.reveal = 'ready'
        }
        gsap.set(lines, { y: 0, autoAlpha: 1 })
        if (squares) gsap.set(squares, { autoAlpha: 1, scale: 1 })
        gsap.set(items, { autoAlpha: 1, y: 0 })
      })

      return () => media.revert()
    },
    { dependencies: [ready] },
  )

  return (
    <section
      ref={sectionRef}
      id="home"
      data-theme="dark"
      aria-labelledby="hero-heading"
      className="grain relative flex min-h-[calc(100svh-var(--nav-height))] flex-col overflow-hidden [&_[data-square]]:!stroke-steel/55"
    >
      <HeroSquares />

      <div className="relative mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-center px-5 py-12 md:px-8 md:py-16">
        <h1
          id="hero-heading"
          data-hero-headline
          data-reveal="pending"
          className="text-[clamp(2rem,min(8.8vw,15svh),8.5rem)] leading-[0.95] font-normal lg:max-w-[60%]"
        >
          <span className="block overflow-hidden px-[0.18em] -mx-[0.18em] pt-[0.1em] -mt-[0.1em] pb-[0.25em] -mb-[0.25em]">
            <span data-hero-line className="block whitespace-nowrap">
              Big problems are
            </span>
          </span>
          <span className="block overflow-hidden px-[0.18em] -mx-[0.18em] pt-[0.1em] -mt-[0.1em] pb-[0.25em] -mb-[0.25em]">
            <span data-hero-line className="block whitespace-nowrap">
              just small ones,
            </span>
          </span>
          <span className="block overflow-hidden px-[0.18em] -mx-[0.18em] pt-[0.1em] -mt-[0.1em] pb-[0.25em] -mb-[0.25em]">
            <span data-hero-line className="block whitespace-nowrap">
              <span className="font-serif italic">called again.</span>
            </span>
          </span>
        </h1>

        <div
          data-hero-item
          data-reveal="pending"
          className="mt-10 flex w-full flex-col items-stretch gap-x-8 gap-y-4 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center"
        >
          <MagneticButton
            href={PRIMARY_CTA.href}
            size="lg"
            wrapperClassName="w-full sm:w-auto"
            className="w-full sm:w-auto"
          >
            {PRIMARY_CTA.label}
          </MagneticButton>
          <a
            href={HERO.storyHref}
            onClick={handleStoryClick}
            className="group relative inline-flex min-h-11 w-full items-center justify-center gap-2 py-2 sm:w-auto sm:justify-start after:absolute after:inset-x-0 after:bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-[scale] after:duration-500 after:ease-out hover:after:scale-x-100"
          >
            {HERO.storyLabel}
            <span
              data-hero-story-arrow
              aria-hidden="true"
              className="inline-block"
            >
              ↓
            </span>
          </a>
        </div>
      </div>

      <div
        data-hero-item
        data-reveal="pending"
        aria-hidden="true"
        className="relative flex justify-center pb-6"
      >
        <span className="relative block h-14 w-px overflow-hidden bg-bone/20">
          <span data-hero-cue className="absolute inset-0 bg-bone" />
        </span>
      </div>
    </section>
  )
}
