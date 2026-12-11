'use client'

import dynamic from 'next/dynamic'
import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'

import { JourneyCollage } from '@/components/journey-collage'
import { useLenis } from '@/components/smooth-scroll'
import { HACKATHONS } from '@/data/hackathons'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'
import { PRIMARY_CTA } from '@/lib/site'
import { cn } from '@/lib/utils'

const JOURNEY_SHEET_HEX = '#184445' // teal (#0f3d3e) mixed with 4% bone (#f1ece2)

const JourneyLightbox = dynamic(() =>
  import('@/components/journey-lightbox').then((m) => m.JourneyLightbox),
)

export function OurJourney() {
  const [activeDepth, setActiveDepth] = useState(0)
  const [lightboxState, setLightboxState] = useState<{
    isOpen: boolean
    hackathonIndex: number
    photoIndex: number
  }>({
    isOpen: false,
    hackathonIndex: 0,
    photoIndex: 0,
  })

  const lenis = useLenis()
  const sectionRef = useRef<HTMLElement>(null)
  const framesRef = useRef<(HTMLElement | null)[]>([])

  // Setup intersection observer for the desktop depth indicator
  useEffect(() => {
    const observers: IntersectionObserver[] = []

    framesRef.current.forEach((frameEl, index) => {
      if (!frameEl) return

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveDepth(index)
            }
          })
        },
        {
          rootMargin: '-20% 0px -40% 0px',
          threshold: 0.1,
        },
      )

      observer.observe(frameEl)
      observers.push(observer)
    })

    return () => {
      observers.forEach((obs) => obs.disconnect())
    }
  }, [])

  // Mobile (<480px sticky stack) & Tablet (480px-1023px pinned horizontal scrub)
  useGSAP(
    () => {
      const section = sectionRef.current
      if (!section) return

      const total = HACKATHONS.length
      const media = gsap.matchMedia()

      // Tablet & large phones (480px - 1023px): pinned horizontal scrub
      media.add(
        '(min-width: 480px) and (max-width: 1023px) and (prefers-reduced-motion: no-preference)',
        () => {
          const pinWrap = section.querySelector<HTMLElement>('[data-journey-h-pin]')
          const track = section.querySelector<HTMLElement>('[data-journey-h-track]')
          const cards = gsap.utils.toArray<HTMLElement>('[data-journey-h-card]', section)
          const bar = section.querySelector<HTMLElement>('[data-journey-h-bar]')
          const counter = section.querySelector<HTMLElement>('[data-journey-h-counter]')
          if (!pinWrap || !track || !cards.length) return

          let lastIdx = -1

          const getDistance = () => {
            const overflow = track.scrollWidth - pinWrap.clientWidth
            return Math.max(0, overflow)
          }

          const updateCardsFocus = (progress: number) => {
            if (bar) bar.style.transform = `scaleX(${progress})`

            const currentFloat = progress * (cards.length - 1)
            const activeIdx = Math.round(currentFloat)
            if (activeIdx !== lastIdx && counter) {
              lastIdx = activeIdx
              counter.textContent = `${String(activeIdx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`
            }

            cards.forEach((card, i) => {
              const parallax = card.querySelector<HTMLElement>('[data-card-parallax]')
              if (parallax) {
                const shift = (currentFloat - i) * -18
                parallax.style.transform = `translate3d(${shift.toFixed(2)}px, 0, 0)`
              }
            })
          }

          updateCardsFocus(0)

          const tween = gsap.to(track, {
            x: () => -getDistance(),
            ease: 'none',
            scrollTrigger: {
              trigger: pinWrap,
              start: 'top top',
              end: () => `+=${Math.max(getDistance(), window.innerHeight)}`,
              scrub: 1,
              pin: true,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => updateCardsFocus(self.progress),
            },
          })

          // Stagger internal elements only (never the card container's opacity/scale)
          const cardTweens: gsap.core.Tween[] = []
          cards.forEach((card) => {
            const staggers = card.querySelectorAll<HTMLElement>('[data-card-stagger]')
            if (!staggers.length) return
            cardTweens.push(
              gsap.fromTo(
                staggers,
                { y: 16, opacity: 0 },
                {
                  y: 0,
                  opacity: 1,
                  duration: 0.55,
                  stagger: 0.08,
                  ease: 'power3.out',
                  immediateRender: false,
                  clearProps: 'opacity,transform',
                  scrollTrigger: {
                    trigger: card,
                    containerAnimation: tween,
                    start: 'left 85%',
                    once: true,
                  },
                },
              ),
            )
          })

          return () => {
            tween.kill()
            cardTweens.forEach((t) => t.kill())
            gsap.set(cards, { clearProps: 'opacity,transform' })
            cards.forEach((card) => {
              const staggers = card.querySelectorAll<HTMLElement>('[data-card-stagger]')
              if (staggers.length) gsap.set(staggers, { clearProps: 'opacity,transform' })
            })
          }
        },
      )

      // Small phones (<480px): sticky vertical card stack (never animate card opacity/scale)
      media.add('(max-width: 479px) and (prefers-reduced-motion: no-preference)', () => {
        const cards = gsap.utils.toArray<HTMLElement>('[data-journey-v-card]', section)
        const bar = section.querySelector<HTMLElement>('[data-journey-v-bar]')
        const counter = section.querySelector<HTMLElement>('[data-journey-v-counter]')
        if (!cards.length) return

        const triggers: ScrollTrigger[] = []
        const cardTweens: gsap.core.Tween[] = []

        cards.forEach((card, i) => {
          // Track active card counter & progress bar
          const stActive = ScrollTrigger.create({
            trigger: card,
            start: 'top 55%',
            end: 'bottom 45%',
            onEnter: () => {
              if (counter) {
                counter.textContent = `${String(i + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`
              }
              if (bar) {
                bar.style.transform = `scaleX(${(i + 1) / total})`
              }
            },
            onEnterBack: () => {
              if (counter) {
                counter.textContent = `${String(i + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`
              }
              if (bar) {
                bar.style.transform = `scaleX(${(i + 1) / total})`
              }
            },
          })
          triggers.push(stActive)

          // Stagger internal card content on enter (never the card container itself)
          const staggers = card.querySelectorAll<HTMLElement>('[data-card-stagger]')
          if (staggers.length) {
            cardTweens.push(
              gsap.fromTo(
                staggers,
                { y: 14, opacity: 0 },
                {
                  y: 0,
                  opacity: 1,
                  duration: 0.5,
                  stagger: 0.07,
                  ease: 'power3.out',
                  immediateRender: false,
                  clearProps: 'opacity,transform',
                  scrollTrigger: {
                    trigger: card,
                    start: 'top 85%',
                    once: true,
                  },
                },
              ),
            )
          }

          // Light vertical parallax on card image
          const parallax = card.querySelector<HTMLElement>('[data-card-parallax]')
          if (parallax) {
            cardTweens.push(
              gsap.fromTo(
                parallax,
                { y: -10 },
                {
                  y: 10,
                  ease: 'none',
                  scrollTrigger: {
                    trigger: card,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: true,
                  },
                },
              ),
            )
          }
        })

        return () => {
          triggers.forEach((t) => t.kill())
          cardTweens.forEach((t) => t.kill())
          gsap.set(cards, { clearProps: 'opacity,transform' })
          cards.forEach((card) => {
            const staggers = card.querySelectorAll<HTMLElement>('[data-card-stagger]')
            if (staggers.length) gsap.set(staggers, { clearProps: 'opacity,transform' })
          })
        }
      })

      // Reduced motion: static final state
      media.add('(prefers-reduced-motion: reduce)', () => {
        const bars = section.querySelectorAll<HTMLElement>('[data-journey-h-bar], [data-journey-v-bar]')
        const counters = section.querySelectorAll<HTMLElement>(
          '[data-journey-h-counter], [data-journey-v-counter]',
        )
        bars.forEach((b) => {
          b.style.transform = 'scaleX(1)'
        })
        counters.forEach((c) => {
          c.textContent = `${String(total).padStart(2, '0')} / ${String(total).padStart(2, '0')}`
        })
      })

      return () => media.revert()
    },
    { scope: sectionRef },
  )

  const scrollToFrame = useCallback(
    (index: number) => {
      const target = framesRef.current[index]
      if (!target) return

      const navEl = document.querySelector('header')
      const navHeight = navEl ? navEl.offsetHeight : 64

      if (lenis) {
        lenis.scrollTo(target, {
          duration: 1.2,
          offset: -(navHeight + index * 14),
        })
      } else {
        const targetTop = target.getBoundingClientRect().top + window.scrollY
        window.scrollTo({
          top: targetTop - (navHeight + index * 14),
          behavior: 'smooth',
        })
      }
    },
    [lenis],
  )

  const handleOpenPhoto = (hackathonIndex: number, photoIndex: number) => {
    setLightboxState({
      isOpen: true,
      hackathonIndex,
      photoIndex,
    })
  }

  const activeHackathon =
    lightboxState.isOpen && HACKATHONS[lightboxState.hackathonIndex]
      ? HACKATHONS[lightboxState.hackathonIndex]
      : null

  return (
    <section
      id="journey"
      ref={sectionRef}
      data-theme="teal"
      aria-labelledby="journey-heading"
      className="relative overflow-x-clip bg-teal text-bone"
    >
      {/* Film grain effect */}
      <div
        aria-hidden="true"
        className="grain pointer-events-none absolute inset-0 z-10 opacity-30"
      />

      {/* Intro Header */}
      <div className="relative z-20 mx-auto w-full max-w-[1440px] px-5 pt-20 pb-10 md:px-8 md:pt-28 md:pb-16">
        <p className="font-mono text-xs tracking-[0.2em] text-bone/60 uppercase md:text-sm">
          04 / OUR STORY · THE CALL STACK
        </p>

        <h2
          id="journey-heading"
          className="mt-6 max-w-4xl font-serif text-[clamp(2.2rem,5vw,4.5rem)] leading-[1.08] font-normal tracking-tight text-balance text-bone"
        >
          Hackathons we&apos;ve participated in and{' '}
          <span className="relative inline-block font-serif italic text-bone">
            hosted.
            <span
              className="absolute bottom-1.5 left-0 h-[2.5px] w-full bg-signal"
              aria-hidden="true"
            />
          </span>
        </h2>

        <p className="mt-4 max-w-2xl font-serif text-lg italic text-pretty text-bone/75 md:text-xl">
          Every one taught us something. Every build used it.
        </p>
      </div>

      {/* SMALL PHONE (<480px): Sticky Vertical Card Stack */}
      <div className="relative z-20 block px-5 pb-16 min-[480px]:hidden">
        <div className="sticky top-[calc(var(--nav-height,64px)+0.5rem)] z-40 mb-6 flex items-center gap-4 rounded-[2px] border border-bone/15 bg-[#0a2022]/95 px-3.5 py-2.5">
          <span
            data-journey-v-counter
            className="shrink-0 font-mono text-xs tracking-[0.14em] text-bone tabular-nums"
          >
            01 / 0{HACKATHONS.length}
          </span>
          <div className="relative h-px flex-1 overflow-hidden bg-bone/20">
            <div
              data-journey-v-bar
              style={{
                transform: `scaleX(${1 / HACKATHONS.length})`,
                transformOrigin: 'left',
              }}
              className="absolute inset-0 bg-signal"
            />
          </div>
        </div>

        <div className="flex flex-col gap-8">
          {HACKATHONS.map((hackathon, index) => {
            const depthNumber = String(index + 1).padStart(2, '0')
            const firstPhoto = hackathon.photos[0]

            return (
              <article
                key={hackathon.slug}
                data-journey-v-card
                style={
                  {
                    top: `calc(var(--nav-height, 64px) + 3.5rem)`,
                    zIndex: index + 1,
                    '--journey-sheet': JOURNEY_SHEET_HEX,
                    backgroundColor: 'var(--journey-sheet)',
                    isolation: 'isolate',
                  } as React.CSSProperties
                }
                className="sticky rounded-[2px] border border-bone/15 p-5 shadow-[0_18px_50px_rgba(0,0,0,0.28)]"
                aria-labelledby={`journey-v-${hackathon.slug}-title`}
              >
                <div
                  data-card-stagger
                  className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-bone/10 pb-3"
                >
                  <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-bone/85 uppercase">
                    frame_{depthNumber} · {hackathon.shortName}
                  </span>
                  <span className="font-mono text-[11px] text-bone/55">
                    {hackathon.dateLabel}
                  </span>
                </div>

                {firstPhoto && (
                  <button
                    type="button"
                    onClick={() => handleOpenPhoto(index, 0)}
                    aria-label={`View photos of ${hackathon.shortName}`}
                    className="relative mb-4 block aspect-[16/10] w-full overflow-hidden rounded-[2px] bg-[#0a2022] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal"
                  >
                    <div data-card-parallax className="relative h-full w-full scale-105">
                      <Image
                        src={`/journey/sq/${firstPhoto}.webp`}
                        alt={`Team Recursa at ${hackathon.shortName}`}
                        fill
                        sizes="90vw"
                        loading={index === 0 ? undefined : 'lazy'}
                        className="object-cover"
                      />
                    </div>
                    <span className="absolute right-2 bottom-2 rounded-[2px] bg-ink/80 px-2 py-0.5 font-mono text-[10px] text-bone uppercase">
                      {hackathon.photos.length} photos ↗
                    </span>
                  </button>
                )}

                <h3
                  data-card-stagger
                  id={`journey-v-${hackathon.slug}-title`}
                  className="font-serif text-2xl leading-tight text-bone"
                >
                  {hackathon.title}
                </h3>

                <p
                  data-card-stagger
                  className="mt-2 font-serif text-base italic leading-snug text-bone/85"
                >
                  {hackathon.summary}
                </p>

                <p
                  data-card-stagger
                  className="mt-3 text-sm leading-relaxed text-bone/75"
                >
                  {hackathon.story}
                </p>
              </article>
            )
          })}
        </div>
      </div>

      {/* TABLET & LARGE PHONE (480px - 1023px): Pinned Horizontal Scrub */}
      <div
        data-journey-h-pin
        className="relative z-20 hidden min-h-[82svh] flex-col justify-center overflow-x-clip py-8 min-[480px]:flex lg:hidden"
      >
        <div className="mx-auto mb-6 flex w-full max-w-[1440px] items-center gap-4 px-5 md:px-8">
          <span
            data-journey-h-counter
            className="shrink-0 font-mono text-xs tracking-[0.14em] text-bone tabular-nums"
          >
            01 / 0{HACKATHONS.length}
          </span>
          <div className="relative h-px flex-1 overflow-hidden bg-bone/20">
            <div
              data-journey-h-bar
              style={{ transform: 'scaleX(0)', transformOrigin: 'left' }}
              className="absolute inset-0 bg-signal"
            />
          </div>
        </div>

        <div
          data-journey-h-track
          className="flex items-stretch gap-5 px-5 md:gap-7 md:px-8"
        >
          {HACKATHONS.map((hackathon, index) => {
            const depthNumber = String(index + 1).padStart(2, '0')
            const firstPhoto = hackathon.photos[0]

            return (
              <article
                key={hackathon.slug}
                data-journey-h-card
                style={
                  {
                    '--journey-sheet': JOURNEY_SHEET_HEX,
                    backgroundColor: 'var(--journey-sheet)',
                    isolation: 'isolate',
                  } as React.CSSProperties
                }
                className="flex w-[78vw] shrink-0 flex-col justify-between rounded-[2px] border border-bone/15 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.25)] transition-shadow sm:w-[70vw] md:w-[62vw]"
                aria-labelledby={`journey-h-${hackathon.slug}-title`}
              >
                <div>
                  <div
                    data-card-stagger
                    className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-bone/10 pb-3"
                  >
                    <span className="font-mono text-xs font-semibold tracking-[0.14em] text-bone/85 uppercase">
                      frame_{depthNumber} · {hackathon.shortName}
                    </span>
                    <span className="font-mono text-xs text-bone/55">
                      {hackathon.dateLabel} · {hackathon.city}
                    </span>
                  </div>

                  {firstPhoto && (
                    <button
                      type="button"
                      onClick={() => handleOpenPhoto(index, 0)}
                      aria-label={`View photos of ${hackathon.shortName}`}
                      className="relative mb-5 block aspect-[16/9] w-full overflow-hidden rounded-[2px] bg-[#0a2022] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-signal"
                    >
                      <div data-card-parallax className="relative h-full w-full scale-105">
                        <Image
                          src={`/journey/sq/${firstPhoto}.webp`}
                          alt={`Team Recursa at ${hackathon.shortName}`}
                          fill
                          sizes="78vw"
                          loading={index === 0 ? undefined : 'lazy'}
                          className="object-cover"
                        />
                      </div>
                      <span className="absolute right-2.5 bottom-2.5 rounded-[2px] bg-ink/80 px-2.5 py-1 font-mono text-[10px] text-bone uppercase">
                        {hackathon.photos.length} photos ↗
                      </span>
                    </button>
                  )}

                  <h3
                    data-card-stagger
                    id={`journey-h-${hackathon.slug}-title`}
                    className="font-serif text-2xl leading-tight text-bone sm:text-3xl"
                  >
                    {hackathon.title}
                  </h3>

                  <p
                    data-card-stagger
                    className="mt-2 font-serif text-base italic leading-snug text-bone/90 sm:text-lg"
                  >
                    {hackathon.summary}
                  </p>

                  <p
                    data-card-stagger
                    className="mt-3 text-sm leading-relaxed text-bone/75 sm:text-base"
                  >
                    {hackathon.story}
                  </p>
                </div>

                <div
                  data-card-stagger
                  className="mt-5 border-l-2 border-signal pl-3.5 py-0.5"
                >
                  <span className="block font-mono text-[10px] tracking-[0.14em] uppercase text-bone/50">
                    What we learned
                  </span>
                  <p className="mt-1 font-serif text-base italic leading-snug text-bone">
                    {hackathon.learned}
                  </p>
                </div>
              </article>
            )
          })}
        </div>
      </div>

      {/* DESKTOP (>=1024px) Stack Container */}
      <div className="relative z-20 mx-auto w-full max-w-[1440px] px-5 pb-24 md:px-8 md:pb-32">
        <div className="relative hidden lg:grid lg:grid-cols-[140px_1fr] lg:gap-10">
          {/* Desktop Left Rail: Call stack depth */}
          <aside className="pointer-events-none sticky top-28 z-40 hidden h-fit flex-col lg:flex">
            <span className="font-mono text-xs tracking-[0.14em] text-bone/80">
              depth: {String(activeDepth + 1).padStart(2, '0')}
            </span>

            <nav
              aria-label="Journey frames"
              className="pointer-events-auto relative mt-6 flex flex-col gap-5 border-l border-bone/20 py-1 pl-4"
            >
              {HACKATHONS.map((h, i) => {
                const isActive = activeDepth === i
                return (
                  <button
                    key={h.slug}
                    type="button"
                    onClick={() => scrollToFrame(i)}
                    className={cn(
                      'group flex cursor-pointer items-center gap-3 text-left font-mono text-xs tracking-wider transition-colors duration-200',
                      isActive ? 'font-medium text-signal' : 'text-bone/50 hover:text-bone/90',
                    )}
                    aria-label={`Jump to frame ${i + 1}: ${h.shortName}`}
                  >
                    <span
                      className={cn(
                        'size-2 rounded-full border transition-all duration-200',
                        isActive
                          ? 'scale-125 border-signal bg-signal'
                          : 'border-bone/40 bg-teal group-hover:border-bone/80',
                      )}
                    />
                    <span>{String(i + 1).padStart(2, '0')}</span>
                    <span className="hidden max-w-[100px] truncate text-[10px] text-bone/40 group-hover:text-bone/70 xl:inline">
                      {h.shortName}
                    </span>
                  </button>
                )
              })}
            </nav>
          </aside>

          {/* Frames Stack */}
          <div className="flex flex-col gap-10 md:gap-14 lg:gap-20">
            {HACKATHONS.map((hackathon, index) => {
              const depthNumber = String(index + 1).padStart(2, '0')

              return (
                <article
                  key={hackathon.slug}
                  id={`journey-${hackathon.slug}`}
                  ref={(el) => {
                    framesRef.current[index] = el
                  }}
                  style={
                    {
                      top: `calc(var(--nav-height, 64px) + ${index * 14}px)`,
                      zIndex: index + 1,
                      '--journey-sheet': JOURNEY_SHEET_HEX,
                      backgroundColor: 'var(--journey-sheet)',
                      isolation: 'isolate',
                    } as React.CSSProperties
                  }
                  className={cn(
                    'group relative rounded-[2px] border border-bone/15 p-6 shadow-[0_24px_70px_rgba(0,0,0,0.2)] sm:p-8 md:p-10 lg:p-12',
                    'lg:sticky',
                  )}
                  aria-labelledby={`journey-${hackathon.slug}-title`}
                >
                  {/* Frame Header strip */}
                  <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-bone/10 pb-4">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-semibold tracking-[0.16em] text-bone/85 uppercase">
                        frame_{depthNumber} · {hackathon.shortName}
                      </span>
                      {hackathon.badge.text && (
                        <span
                          className={cn(
                            'rounded-[2px] px-2 py-0.5 font-mono text-[10px] tracking-wider uppercase',
                            hackathon.badge.tone === 'winner' &&
                              'bg-signal font-semibold text-ink',
                            hackathon.badge.tone === 'organizer' &&
                              'border border-signal font-semibold text-signal',
                            hackathon.badge.tone === 'first' &&
                              'bg-bone/15 font-medium text-bone',
                            hackathon.badge.tone === 'selected' &&
                              'border border-bone/30 text-bone/80',
                          )}
                        >
                          {hackathon.badge.text}
                        </span>
                      )}
                    </div>
                    <span className="font-mono text-xs tracking-wider text-bone/50">
                      {hackathon.dateLabel} · {hackathon.city}
                    </span>
                  </div>

                  {/* Frame Body: Content + Collage */}
                  <div className="grid items-start gap-8 lg:grid-cols-[1.1fr_1fr] lg:gap-10">
                    {/* Left Column: Narrative */}
                    <div className="flex flex-col">
                      <p className="font-mono text-xs tracking-wider text-bone/50 uppercase">
                        {hackathon.venue}
                        {hackathon.duration ? ` · ${hackathon.duration}` : ''}
                        {hackathon.teamLabel ? ` · ${hackathon.teamLabel}` : ''}
                      </p>

                      <h3
                        id={`journey-${hackathon.slug}-title`}
                        className="mt-2 font-serif text-2xl leading-tight text-balance text-bone sm:text-3xl lg:text-4xl"
                      >
                        {hackathon.title}
                      </h3>

                      <p className="mt-3 font-serif text-base italic leading-snug text-pretty text-bone/90 sm:text-lg">
                        {hackathon.summary}
                      </p>

                      <p className="mt-4 font-sans text-sm leading-relaxed text-pretty text-bone/75 sm:text-base">
                        {hackathon.story}
                      </p>

                      {/* Fact chips */}
                      {hackathon.facts && hackathon.facts.length > 0 && (
                        <div className="mt-5 flex flex-wrap gap-2">
                          {hackathon.facts.map((fact) => (
                            <span
                              key={fact}
                              className="rounded-[2px] bg-bone/10 px-2.5 py-1 font-mono text-[11px] tracking-wide text-bone/75"
                            >
                              {fact}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* What we learned callout */}
                      <div className="mt-6 border-l-2 border-signal py-0.5 pl-4">
                        <span className="block font-mono text-[10px] tracking-[0.14em] text-bone/50 uppercase">
                          What we learned
                        </span>
                        <p className="mt-1 font-serif text-base italic leading-snug text-bone sm:text-lg">
                          {hackathon.learned}
                        </p>
                      </div>

                      {/* Links (GitHub, etc.) */}
                      {hackathon.links && hackathon.links.length > 0 && (
                        <div className="mt-6 flex flex-wrap gap-3">
                          {hackathon.links.map((link) => (
                            <a
                              key={link.href}
                              href={link.href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[44px] items-center gap-2 rounded-[2px] border border-bone/25 px-4 py-2 font-mono text-xs tracking-wider text-bone uppercase transition-colors duration-200 hover:border-signal hover:text-signal focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-signal"
                            >
                              <span>{link.label}</span>
                              <span aria-hidden="true">↗</span>
                            </a>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Right Column: Scrapbook Collage */}
                    <div className="relative w-full">
                      <JourneyCollage
                        hackathon={hackathon}
                        frameIndex={index}
                        onPhotoClick={(photoIdx) => handleOpenPhoto(index, photoIdx)}
                      />
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>

        {/* Finale: Return block */}
        <div
          data-journey-return
          className="relative z-30 mx-auto mt-16 max-w-3xl rounded-[2px] border border-bone/15 bg-[#0a2022] p-8 text-center shadow-2xl sm:p-12 md:mt-20 md:p-16"
        >
          {/* Call stack unwind visualization */}
          <div
            aria-hidden="true"
            className="mx-auto flex w-fit flex-col items-start gap-1 pb-8 font-mono text-xs text-bone/40 select-none"
          >
            <span className="opacity-40">return frame_06;</span>
            <span className="opacity-50">return frame_05;</span>
            <span className="opacity-60">return frame_04;</span>
            <span className="opacity-70">return frame_03;</span>
            <span className="opacity-80">return frame_02;</span>
            <span className="opacity-90">return frame_01;</span>
            <span className="pt-1 font-semibold text-signal">return Recursa;</span>
          </div>

          <h3 className="font-serif text-[clamp(2.5rem,7vw,5.5rem)] leading-[0.95] font-normal tracking-tight text-balance text-bone">
            Recursa, today.
          </h3>

          <p className="mx-auto mt-5 max-w-xl font-serif text-base italic text-pretty text-bone/75 sm:text-lg">
            Born from intense sprints, 2,000 km journeys, and 40-hour hackathons. We build
            production software with the same speed, craftsmanship, and endurance.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <a
              href={PRIMARY_CTA.href}
              className="inline-flex min-h-[48px] items-center gap-3 rounded-[2px] bg-signal px-6 py-3 font-mono text-xs font-semibold tracking-[0.14em] text-ink uppercase transition-colors duration-200 hover:bg-bone focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-signal"
            >
              <span>{PRIMARY_CTA.label}</span>
              <span aria-hidden="true">↗</span>
            </a>

            <Link
              href="/team"
              className="inline-flex min-h-[48px] items-center gap-2 rounded-[2px] border border-bone/25 px-6 py-3 font-mono text-xs tracking-[0.14em] text-bone uppercase transition-colors duration-200 hover:border-signal hover:text-signal focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-signal"
            >
              <span>Meet the team</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      <JourneyLightbox
        hackathon={activeHackathon}
        photoIndex={lightboxState.photoIndex}
        isOpen={lightboxState.isOpen}
        onClose={() => setLightboxState((prev) => ({ ...prev, isOpen: false }))}
        onNavigate={(newIdx) => setLightboxState((prev) => ({ ...prev, photoIndex: newIdx }))}
      />
    </section>
  )
}
