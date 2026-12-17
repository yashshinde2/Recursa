'use client'

import { useRef } from 'react'

import { gsap, ScrollTrigger, SplitText, useGSAP } from '@/lib/gsap'

const MANIFESTO = [
  'We build thoughtful SaaS, Web, Mobile, AI, Automation and IoT products that solve real problems.',
  'We learn from every launch, every question, every new idea.',
  'Then we rebuild, refine, and make the next thing better.',
]

const HIGHLIGHT_WORDS = new Set(['SaaS', 'Web', 'Mobile', 'AI', 'Automation', 'IoT'])

type StatItem = {
  value: number
  suffix?: string
  label: string
}

const STATS: StatItem[] = [
  { value: 12, suffix: '+', label: 'Projects shipped' },
  { value: 10, suffix: '+', label: 'Hackathons' },
  { value: 15, suffix: '+', label: 'Technologies' },
]

const TOTAL_STEPS = 5

function renderWordToken(token: string, key: string) {
  const match = token.match(/^([A-Za-z]+)([^A-Za-z]*)$/)
  const base = match ? match[1] : token
  const trailing = match ? match[2] : ''
  const isHighlight = HIGHLIGHT_WORDS.has(base)

  if (!isHighlight) {
    return (
      <span key={key} data-manifesto-word className="text-ink">
        {token}
      </span>
    )
  }

  return (
    <span key={key} data-manifesto-word className="text-ink">
      <span className="relative inline-block text-signal">
        {base}
        <span
          data-manifesto-underline
          aria-hidden="true"
          className="absolute right-0 -bottom-[0.06em] left-0 h-[2px] origin-left bg-signal"
        />
      </span>
      {trailing}
    </span>
  )
}

export function WhoWeAre() {
  const sectionRef = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const section = sectionRef.current
      if (!section) return

      const pinEl = section.querySelector<HTMLElement>('[data-manifesto-pin]')
      const paragraph = section.querySelector<HTMLElement>('[data-manifesto-text]')
      const words = gsap.utils.toArray<HTMLElement>('[data-manifesto-word]', section)
      const underlines = gsap.utils.toArray<HTMLElement>('[data-manifesto-underline]', section)
      const railFill = section.querySelector<HTMLElement>('[data-manifesto-rail-fill]')
      const topBarFill = section.querySelector<HTMLElement>('[data-manifesto-bar-fill]')
      const stepCounters = gsap.utils.toArray<HTMLElement>('[data-manifesto-counter]', section)
      const bgNumber = section.querySelector<HTMLElement>('[data-manifesto-bg-num]')
      const scrollCue = section.querySelector<HTMLElement>('[data-manifesto-cue]')
      const counters = gsap.utils.toArray<HTMLElement>('[data-stat-counter]', section)
      const media = gsap.matchMedia()

      let lastStep = -1
      let cueHidden = false

      const updateChrome = (progress: number) => {
        if (railFill) railFill.style.transform = `scaleY(${progress})`
        if (topBarFill) topBarFill.style.transform = `scaleX(${progress})`

        const step = Math.min(
          TOTAL_STEPS,
          Math.max(1, Math.floor(progress * TOTAL_STEPS) + 1),
        )
        if (step !== lastStep && stepCounters.length) {
          lastStep = step
          const text = `${String(step).padStart(2, '0')} / ${String(TOTAL_STEPS).padStart(2, '0')}`
          for (const el of stepCounters) {
            el.textContent = text
          }
        }

        if (scrollCue) {
          if (progress > 0.05 && !cueHidden) {
            cueHidden = true
            gsap.to(scrollCue, { autoAlpha: 0, y: 8, duration: 0.35, ease: 'power2.out' })
          } else if (progress <= 0.05 && cueHidden) {
            cueHidden = false
            gsap.to(scrollCue, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out' })
          }
        }
      }

      // Desktop: word-by-word scrub
      media.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
        if (!pinEl) return

        gsap.set(underlines, { scaleX: 0 })

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: pinEl,
            start: 'top top',
            end: '+=170%',
            scrub: 1,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => updateChrome(self.progress),
          },
        })

        tl.fromTo(
          words,
          { opacity: 0.32 },
          {
            opacity: 1,
            ease: 'none',
            stagger: 0.035,
          },
          0,
        )

        if (underlines.length) {
          tl.to(
            underlines,
            {
              scaleX: 1,
              ease: 'power2.out',
              stagger: 0.12,
              duration: 0.3,
            },
            0.05,
          )
        }

        if (bgNumber) {
          tl.fromTo(
            bgNumber,
            { y: 40 },
            { y: -40, ease: 'none' },
            0,
          )
        }

        return () => tl.kill()
      })

      // Mobile (<768px): line-by-line sweep scrubbed to scroll
      media.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
        if (!pinEl || !paragraph) return

        gsap.set(underlines, { scaleX: 0 })

        const split = SplitText.create(paragraph, {
          type: 'lines',
          linesClass: 'manifesto-line',
          autoSplit: true,
          aria: 'none',
          onSplit: (self) => {
            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: pinEl,
                start: 'top top',
                end: '+=150%',
                scrub: 1,
                pin: true,
                anticipatePin: 1,
                invalidateOnRefresh: true,
                onUpdate: (selfSt) => updateChrome(selfSt.progress),
              },
            })

            tl.fromTo(
              self.lines,
              { opacity: 0.32, x: -10 },
              {
                opacity: 1,
                x: 0,
                ease: 'none',
                stagger: 0.14,
              },
              0,
            )

            if (underlines.length) {
              tl.to(
                underlines,
                {
                  scaleX: 1,
                  ease: 'power2.out',
                  stagger: 0.08,
                  duration: 0.25,
                },
                0.04,
              )
            }

            if (bgNumber) {
              tl.fromTo(
                bgNumber,
                { y: 24 },
                { y: -24, ease: 'none' },
                0,
              )
            }

            return tl
          },
        })

        return () => split.revert()
      })

      // Stats counters (runs once on enter from either scroll direction)
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const triggers: ScrollTrigger[] = []
        for (const counter of counters) {
          const count = { value: 0 }
          const target = Number(counter.dataset.statCounter)
          let hasCounted = false

          const runCount = () => {
            if (hasCounted) return
            hasCounted = true
            gsap.to(count, {
              value: target,
              duration: 1.4,
              ease: 'power3.out',
              onUpdate: () => {
                counter.textContent = String(Math.round(count.value))
              },
              onComplete: () => {
                counter.textContent = String(target)
              },
            })
          }

          const st = ScrollTrigger.create({
            trigger: counter,
            start: 'top 90%',
            end: 'bottom 10%',
            onEnter: runCount,
            onEnterBack: runCount,
            onRefresh: (self) => {
              if (self.progress > 0 || self.isActive) {
                runCount()
              }
            },
          })
          if (st.progress > 0 || st.isActive) {
            runCount()
          }
          triggers.push(st)
        }
        return () => triggers.forEach((st) => st.kill())
      })

      // Reduced motion: show final state immediately
      media.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(words, { opacity: 1 })
        gsap.set(underlines, { scaleX: 1 })
        if (railFill) railFill.style.transform = 'scaleY(1)'
        if (topBarFill) topBarFill.style.transform = 'scaleX(1)'
        for (const el of stepCounters) {
          el.textContent = `0${TOTAL_STEPS} / 0${TOTAL_STEPS}`
        }
        if (scrollCue) gsap.set(scrollCue, { autoAlpha: 0 })
        for (const counter of counters) {
          counter.textContent = counter.dataset.statCounter ?? '0'
        }
      })

      return () => media.revert()
    },
    { scope: sectionRef },
  )

  return (
    <section
      ref={sectionRef}
      id="who-we-are"
      data-theme="light"
      aria-labelledby="who-we-are-heading"
      className="relative overflow-x-clip bg-bone text-ink"
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 pt-14 md:px-8 md:pt-20">
        <h2
          id="who-we-are-heading"
          className="font-mono text-xs tracking-[0.18em] text-muted-foreground uppercase md:text-sm"
        >
          02 / WHO WE ARE
        </h2>
      </div>

      <div
        data-manifesto-pin
        className="relative mx-auto flex min-h-[82svh] w-full max-w-[1440px] flex-col justify-center overscroll-y-none px-5 py-10 md:min-h-svh md:px-8 md:py-16"
      >
        {/* Mobile top progress bar */}
        <div
          aria-hidden="true"
          className="mb-6 flex items-center justify-between gap-4 md:hidden"
        >
          <div className="relative h-px flex-1 overflow-hidden bg-ink/15">
            <div
              data-manifesto-bar-fill
              style={{ transform: 'scaleX(0)', transformOrigin: 'left' }}
              className="absolute inset-0 bg-signal"
            />
          </div>
          <span
            data-manifesto-counter
            className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground tabular-nums"
          >
            01 / 05
          </span>
        </div>

        {/* Subtle drifting background outline number */}
        <span
          data-manifesto-bg-num
          aria-hidden="true"
          className="pointer-events-none absolute right-4 bottom-8 font-serif text-[clamp(8rem,22vw,18rem)] leading-none text-ink/[0.04] select-none md:right-14"
        >
          02
        </span>

        {/* Desktop right-edge vertical progress rail */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-5 hidden -translate-y-1/2 flex-col items-center gap-3 md:right-8 md:flex"
        >
          <span
            data-manifesto-counter
            className="font-mono text-[10px] tracking-[0.14em] text-muted-foreground tabular-nums"
          >
            01 / 05
          </span>
          <div className="relative h-28 w-px overflow-hidden bg-ink/15">
            <div
              data-manifesto-rail-fill
              style={{ transform: 'scaleY(0)', transformOrigin: 'top' }}
              className="absolute inset-0 bg-signal"
            />
          </div>
        </div>

        <p
          data-manifesto-text
          className="relative z-10 max-w-[1160px] pr-0 font-serif text-[clamp(2.25rem,8.4vw,3.35rem)] leading-[1.06] tracking-tight md:pr-12 md:text-[clamp(3.2rem,5.8vw,6.8rem)] md:leading-[0.98]"
        >
          {MANIFESTO.map((sentence, sentenceIndex) => {
            const words = sentence.split(' ')

            return (
              <span key={sentenceIndex}>
                {words.map((word, wordIndex) => (
                  <span key={`${sentenceIndex}-${wordIndex}`}>
                    {renderWordToken(word, `${sentenceIndex}-${wordIndex}`)}
                    {wordIndex < words.length - 1 ? ' ' : ''}
                  </span>
                ))}
                {sentenceIndex < MANIFESTO.length - 1 ? ' ' : ''}
              </span>
            )
          })}
        </p>

        {/* Scroll cue that fades out after first scroll */}
        <div
          data-manifesto-cue
          aria-hidden="true"
          className="mt-8 flex items-center gap-2 font-mono text-[11px] tracking-[0.16em] text-muted-foreground uppercase md:mt-10"
        >
          <span>Scroll</span>
          <span>↓</span>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 px-5 pb-16 md:grid-cols-3 md:px-8 md:pb-24">
        {STATS.map((stat, index) => (
          <div
            key={stat.label}
            className={`flex items-baseline gap-3 border-ink/20 py-6 md:py-0 ${
              index > 0 ? 'border-t md:border-t-0 md:border-l md:pl-8' : ''
            } ${index < STATS.length - 1 ? 'md:pr-8' : ''}`}
          >
            <div className="flex items-baseline font-serif text-5xl leading-none tabular-nums md:text-6xl">
              <span
                data-stat-counter={stat.value}
                aria-hidden="true"
              >
                0
              </span>
              {stat.suffix && (
                <span className="text-signal" aria-hidden="true">
                  {stat.suffix}
                </span>
              )}
            </div>
            <span className="font-mono text-xs tracking-[0.12em] text-muted-foreground uppercase md:text-sm">
              {stat.label}
            </span>
            <span className="sr-only">
              {stat.value}{stat.suffix ?? ''} {stat.label}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}
