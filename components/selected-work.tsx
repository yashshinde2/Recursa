'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'

import { SectionLabel } from '@/components/section-label'
import { PROJECTS } from '@/data/projects'
import { gsap, ScrollTrigger, useGSAP } from '@/lib/gsap'

export function SelectedWork() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [displayedIndex, setDisplayedIndex] = useState(0)
  const [isUserPaused, setIsUserPaused] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const [isOnScreen, setIsOnScreen] = useState(false)
  const [isDocumentVisible, setIsDocumentVisible] = useState(true)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)
  const [isSaveData, setIsSaveData] = useState(false)
  const [videoErrors, setVideoErrors] = useState<Record<number, boolean>>({})

  const sectionRef = useRef<HTMLElement>(null)
  const infoRef = useRef<HTMLDivElement>(null)
  const slideRefs = useRef<(HTMLDivElement | null)[]>([])
  const mediaInnerRefs = useRef<(HTMLDivElement | null)[]>([])
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([])
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const progressRefs = useRef<(HTMLDivElement | null)[]>([])

  const progressTweenRef = useRef<gsap.core.Timeline | null>(null)
  const mediaTweenRef = useRef<gsap.core.Tween | null>(null)
  const infoTweenRef = useRef<gsap.core.Tween | null>(null)
  const prevIndexRef = useRef(0)

  const touchStartX = useRef<number | null>(null)
  const touchStartY = useRef<number | null>(null)

  // Autoplay duration: 10s for reduced motion, 8s normal
  const autoplayDuration = prefersReducedMotion ? 10 : 8

  // Listen for reduced motion preference and connection saveData
  useEffect(() => {
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPrefersReducedMotion(mql.matches)

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches)
    }
    mql.addEventListener('change', handleChange)

    if (typeof navigator !== 'undefined' && 'connection' in navigator) {
      const conn = (navigator as unknown as { connection?: { saveData?: boolean } }).connection
      if (conn?.saveData) {
        setIsSaveData(true)
      }
    }

    return () => mql.removeEventListener('change', handleChange)
  }, [])

  // Section visibility via IntersectionObserver (threshold: 0.25, no restrictive rootMargin)
  useEffect(() => {
    const section = sectionRef.current
    if (!section) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsOnScreen(entry.isIntersecting)
      },
      { threshold: 0.25 },
    )

    observer.observe(section)
    return () => observer.disconnect()
  }, [])

  // Document tab visibility
  useEffect(() => {
    const handleVisibility = () => {
      setIsDocumentVisible(!document.hidden)
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [])

  // Fade-up entrance on enter
  useGSAP(
    () => {
      const section = sectionRef.current
      if (!section) return

      const media = gsap.matchMedia()

      media.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.set(section, { autoAlpha: 0, y: 32 })
        let revealed = false

        const revealSection = () => {
          if (revealed) return
          revealed = true
          gsap.to(section, {
            autoAlpha: 1,
            y: 0,
            duration: 0.8,
            ease: 'power2.out',
            clearProps: 'opacity,transform',
          })
        }

        const st = ScrollTrigger.create({
          trigger: section,
          start: 'top 90%',
          end: 'bottom 10%',
          onEnter: revealSection,
          onEnterBack: revealSection,
          onRefresh: (self) => {
            if (self.progress > 0 || self.isActive) revealSection()
          },
        })
        if (st.progress > 0 || st.isActive) revealSection()

        return () => st.kill()
      })

      media.add('(prefers-reduced-motion: reduce)', () => {
        gsap.set(section, { autoAlpha: 1, y: 0 })
      })

      return () => media.revert()
    },
    { scope: sectionRef },
  )

  const shouldPlayTimer =
    !isUserPaused &&
    isOnScreen &&
    isDocumentVisible &&
    !isHovered &&
    !isFocused

  const shouldPlayVideos = !isSaveData && isOnScreen && isDocumentVisible

  const handleVideoError = useCallback((index: number) => {
    setVideoErrors((prev) => ({ ...prev, [index]: true }))
  }, [])

  // Media crossfade and animation
  useEffect(() => {
    const prevIndex = prevIndexRef.current
    const isInitialMount = prevIndex === activeIndex && prevIndexRef.current === 0

    // Handle videos: pause previous and load only active video
    videoRefs.current.forEach((video, idx) => {
      if (!video || videoErrors[idx]) return
      if (idx === activeIndex && !isSaveData) {
        video.preload = 'metadata'
      } else {
        video.pause()
        video.preload = 'none'
      }
    })
    const currentVideo = videoRefs.current[activeIndex]
    if (currentVideo && !videoErrors[activeIndex] && shouldPlayVideos) {
      currentVideo.play().catch(() => {})
    }

    const prevSlide = slideRefs.current[prevIndex]
    const nextSlide = slideRefs.current[activeIndex]
    const nextMediaInner = mediaInnerRefs.current[activeIndex]

    // Kill previous media breathing tween
    if (mediaTweenRef.current) {
      mediaTweenRef.current.kill()
      mediaTweenRef.current = null
    }

    if (prefersReducedMotion) {
      slideRefs.current.forEach((slide, idx) => {
        if (slide) {
          gsap.to(slide, {
            autoAlpha: idx === activeIndex ? 1 : 0,
            zIndex: idx === activeIndex ? 2 : 1,
            duration: 0.5,
            ease: 'power2.out',
          })
        }
      })
      prevIndexRef.current = activeIndex
      return
    }

    if (prevIndex !== activeIndex && prevSlide && nextSlide && nextMediaInner) {
      gsap.set([prevSlide, nextSlide, nextMediaInner], { willChange: 'opacity, transform' })

      // Crossfade media 0.7s with power3.out
      gsap.to(prevSlide, {
        autoAlpha: 0,
        zIndex: 1,
        duration: 0.7,
        ease: 'power3.out',
        onComplete: () => {
          gsap.set(prevSlide, { willChange: 'auto' })
        },
      })

      gsap.to(nextSlide, {
        autoAlpha: 1,
        zIndex: 2,
        duration: 0.7,
        ease: 'power3.out',
      })

      // Incoming media: slow scale from 1.06 to 1 over 1.4s
      gsap.fromTo(
        nextMediaInner,
        { scale: 1.06 },
        {
          scale: 1,
          duration: 1.4,
          ease: 'power3.out',
          onComplete: () => {
            gsap.set([nextSlide, nextMediaInner], { willChange: 'auto' })
            // Active media gets slow breathing scale 1 to 1.03 over the remaining duration
            mediaTweenRef.current = gsap.to(nextMediaInner, {
              scale: 1.03,
              duration: autoplayDuration - 1.4,
              ease: 'sine.inOut',
            })
          },
        },
      )
    } else if (isInitialMount && nextMediaInner) {
      mediaTweenRef.current = gsap.to(nextMediaInner, {
        scale: 1.03,
        duration: autoplayDuration,
        ease: 'sine.inOut',
      })
    }

    prevIndexRef.current = activeIndex
  }, [activeIndex, prefersReducedMotion, shouldPlayVideos, videoErrors, autoplayDuration])

  // Pause / resume active video when off-screen or tab is hidden
  useEffect(() => {
    const currentVideo = videoRefs.current[activeIndex]
    if (!currentVideo || videoErrors[activeIndex]) return

    if (shouldPlayVideos) {
      currentVideo.play().catch(() => {})
    } else {
      currentVideo.pause()
    }
  }, [shouldPlayVideos, activeIndex, videoErrors])

  // Info panel masked slide-up transition
  useEffect(() => {
    if (displayedIndex === activeIndex) return

    if (prefersReducedMotion || !infoRef.current) {
      setDisplayedIndex(activeIndex)
      return
    }

    if (infoTweenRef.current) {
      infoTweenRef.current.kill()
      infoTweenRef.current = null
    }

    const items = infoRef.current.querySelectorAll('[data-reveal-item]')

    // Outgoing text fades out quickly first
    gsap.to(items, {
      autoAlpha: 0,
      y: -6,
      duration: 0.18,
      ease: 'power2.in',
      onComplete: () => {
        setDisplayedIndex(activeIndex)
        requestAnimationFrame(() => {
          if (!infoRef.current) return
          const newItems = infoRef.current.querySelectorAll('[data-reveal-item]')
          infoTweenRef.current = gsap.fromTo(
            newItems,
            { yPercent: 105, autoAlpha: 0 },
            {
              yPercent: 0,
              autoAlpha: 1,
              duration: 0.55,
              stagger: 0.08,
              ease: 'power3.out',
            },
          )
        })
      },
    })
  }, [activeIndex, displayedIndex, prefersReducedMotion])

  // Drive auto-advance and the tab progress bar from ONE gsap tween (8s normal, 10s reduced motion)
  useEffect(() => {
    // Reset all progress bars
    progressRefs.current.forEach((bar, idx) => {
      if (bar) {
        gsap.set(bar, {
          scaleX: 0,
        })
      }
    })

    if (progressTweenRef.current) {
      progressTweenRef.current.kill()
      progressTweenRef.current = null
    }

    const activeBar = progressRefs.current[activeIndex]
    if (!activeBar) return

    // ONE GSAP timeline driving the progress line and advance onComplete
    const tl = gsap.timeline({
      onComplete: () => {
        setActiveIndex((prev) => (prev + 1) % PROJECTS.length)
      },
    })

    tl.fromTo(
      activeBar,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: autoplayDuration,
        ease: 'none',
      },
      0,
    )

    progressTweenRef.current = tl

    if (!shouldPlayTimer) {
      tl.pause()
    }

    return () => {
      tl.kill()
    }
  }, [activeIndex, autoplayDuration, isSaveData, videoErrors]) // eslint-disable-line react-hooks/exhaustive-deps

  // Pause / resume progress tween based on conditions (without recreating tween)
  useEffect(() => {
    const tween = progressTweenRef.current
    if (!tween) return

    if (shouldPlayTimer) {
      if (tween.paused()) tween.resume()
    } else {
      if (!tween.paused()) tween.pause()
    }
  }, [shouldPlayTimer])

  // Clean up all tweens on unmount
  useEffect(() => {
    return () => {
      progressTweenRef.current?.kill()
      mediaTweenRef.current?.kill()
      infoTweenRef.current?.kill()
    }
  }, [])

  // Explicit Pause / play toggle
  const togglePause = useCallback(() => {
    setIsUserPaused((prev) => !prev)
  }, [])

  // Keyboard navigation for tabs
  const handleKeyDown = (e: React.KeyboardEvent, currentIndex: number) => {
    let nextIndex = currentIndex

    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault()
      nextIndex = (currentIndex + 1) % PROJECTS.length
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault()
      nextIndex = (currentIndex - 1 + PROJECTS.length) % PROJECTS.length
    } else if (e.key === 'Home') {
      e.preventDefault()
      nextIndex = 0
    } else if (e.key === 'End') {
      e.preventDefault()
      nextIndex = PROJECTS.length - 1
    }

    if (nextIndex !== currentIndex) {
      setActiveIndex(nextIndex)
      tabRefs.current[nextIndex]?.focus()
    }
  }

  // Swipe handlers for stage
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
    touchStartY.current = e.touches[0].clientY
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return
    const deltaX = e.changedTouches[0].clientX - touchStartX.current
    const deltaY = e.changedTouches[0].clientY - touchStartY.current

    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 40) {
      if (deltaX < 0) {
        setActiveIndex((prev) => (prev + 1) % PROJECTS.length)
      } else {
        setActiveIndex((prev) => (prev - 1 + PROJECTS.length) % PROJECTS.length)
      }
    }

    touchStartX.current = null
    touchStartY.current = null
  }

  const displayedProject = PROJECTS[displayedIndex]

  return (
    <section
      id="work"
      ref={sectionRef}
      data-theme="light"
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(e) => {
        if (!sectionRef.current?.contains(e.relatedTarget as Node)) {
          setIsFocused(false)
        }
      }}
      className="relative overflow-hidden bg-bone py-20 text-ink md:py-28"
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 md:px-8">
        <SectionLabel>04 / Selected work</SectionLabel>

        {/* Media stage (8 cols) and Info panel (4 cols) */}
        <div className="mt-8 grid grid-cols-1 gap-8 md:mt-12 md:grid-cols-12 md:items-center md:gap-10 lg:gap-14">
          <div className="md:col-span-8">
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              className="relative aspect-video max-h-[70svh] w-full overflow-hidden rounded-[2px] border border-ink/15 bg-ink/5"
            >
              {PROJECTS.map((project, index) => {
                const isInitial = index === 0
                const hasVideo =
                  Boolean(project.video) && !videoErrors[index] && !isSaveData

                return (
                  <div
                    key={project.slug}
                    ref={(el) => {
                      slideRefs.current[index] = el
                    }}
                    className="absolute inset-0 h-full w-full overflow-hidden"
                    style={{
                      opacity: isInitial ? 1 : 0,
                      visibility: isInitial ? 'visible' : 'hidden',
                      zIndex: isInitial ? 2 : 1,
                    }}
                  >
                    <div
                      ref={(el) => {
                        mediaInnerRefs.current[index] = el
                      }}
                      className="relative h-full w-full origin-center"
                    >
                      {/* High-res poster image via next/image */}
                      <Image
                        src={project.image}
                        alt={project.imageAlt}
                        fill
                        sizes="(min-width: 768px) 66vw, 100vw"
                        priority={isInitial}
                        loading={isInitial ? undefined : 'lazy'}
                        className="object-cover"
                      />

                      {/* Video layer if enabled & not errored */}
                      {hasVideo && (
                        <video
                          ref={(el) => {
                            videoRefs.current[index] = el
                          }}
                          src={project.video}
                          poster={project.image}
                          muted
                          loop
                          playsInline
                          preload={index === activeIndex && !isSaveData ? 'metadata' : 'none'}
                          onError={() => handleVideoError(index)}
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div
            ref={infoRef}
            id={`panel-${displayedProject.slug}`}
            role="tabpanel"
            aria-labelledby={`tab-${displayedProject.slug}`}
            onPointerEnter={() => setIsHovered(true)}
            onPointerLeave={() => setIsHovered(false)}
            className="flex flex-col justify-between gap-6 pl-0.5 md:col-span-4 md:pl-2"
          >
            <div className="flex flex-col gap-2">
              <div className="-mx-2 overflow-hidden px-2">
                <p
                  data-reveal-item
                  className="font-mono text-xs uppercase tracking-wider text-muted-foreground"
                >
                  {displayedProject.category}
                </p>
              </div>
              <div className="-mx-2 overflow-hidden px-2">
                <h3
                  data-reveal-item
                  className="font-serif text-3xl leading-[1.05] text-ink md:text-4xl lg:text-5xl text-balance"
                >
                  {displayedProject.name}
                </h3>
              </div>
            </div>

            <dl className="space-y-3 border-t border-ink/15 pt-4">
              <div className="-mx-2 overflow-hidden px-2">
                <div
                  data-reveal-item
                  className="grid grid-cols-[5.25rem_1fr] gap-3 text-sm md:text-base"
                >
                  <dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    Problem
                  </dt>
                  <dd className="text-ink/80">{displayedProject.problem}</dd>
                </div>
              </div>
              <div className="-mx-2 overflow-hidden px-2">
                <div
                  data-reveal-item
                  className="grid grid-cols-[5.25rem_1fr] gap-3 text-sm md:text-base"
                >
                  <dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    Built
                  </dt>
                  <dd className="text-ink/80">{displayedProject.built}</dd>
                </div>
              </div>
              <div className="-mx-2 overflow-hidden px-2">
                <div
                  data-reveal-item
                  className="grid grid-cols-[5.25rem_1fr] gap-3 text-sm md:text-base"
                >
                  <dt className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    Result
                  </dt>
                  <dd className="text-ink/80">{displayedProject.result}</dd>
                </div>
              </div>
            </dl>

            <div className="-mx-2 overflow-hidden px-2 pt-2">
              <div data-reveal-item>
                <a
                  href={displayedProject.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-ink transition-colors hover:underline hover:decoration-signal hover:underline-offset-4 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal"
                >
                  Visit live site <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Tab row below stage + Pause / Play toggle */}
        <div
          onPointerEnter={() => setIsHovered(true)}
          onPointerLeave={() => setIsHovered(false)}
          className="mt-10 md:mt-14"
        >
          <div className="flex items-center justify-between border-b border-ink/10 pb-3">
            <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              Projects / 0{PROJECTS.length}
            </span>
            <button
              type="button"
              onClick={togglePause}
              aria-label={isUserPaused ? 'Start auto-advance' : 'Pause auto-advance'}
              className="inline-flex min-h-11 items-center gap-2 px-1 font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal"
            >
              <span aria-hidden="true" className="text-signal">
                {isUserPaused ? '▶' : '❚❚'}
              </span>
              <span>{isUserPaused ? 'Play' : 'Pause'}</span>
            </button>
          </div>

          <div
            role="tablist"
            aria-label="Selected work projects"
            className="grid grid-cols-2 gap-4 pt-4 md:grid-cols-4 md:gap-6 lg:gap-8 md:pt-5"
          >
            {PROJECTS.map((project, index) => {
              const isActive = activeIndex === index
              return (
                <button
                  key={project.slug}
                  ref={(el) => {
                    tabRefs.current[index] = el
                  }}
                  role="tab"
                  id={`tab-${project.slug}`}
                  aria-controls={`panel-${project.slug}`}
                  aria-selected={isActive}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActiveIndex(index)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  className={`group flex min-h-11 flex-col rounded-[2px] border px-3 py-3 text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal ${
                    isActive
                      ? '-translate-y-1 border-ink/20 bg-ink/[0.045] shadow-xs'
                      : 'border-transparent opacity-60 hover:border-ink/10 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span
                      className={`font-mono text-xs tabular-nums transition-colors ${
                        isActive ? 'font-semibold text-signal' : 'text-muted-foreground'
                      }`}
                    >
                      0{index + 1}
                    </span>
                    <span className="truncate font-mono text-[10px] uppercase tracking-wider text-muted-foreground md:text-xs">
                      {project.category}
                    </span>
                  </div>

                  <span
                    className={`mt-1.5 font-serif text-lg leading-tight transition-colors duration-300 md:text-2xl ${
                      isActive
                        ? 'font-normal text-ink'
                        : 'text-ink/70 group-hover:text-ink'
                    }`}
                  >
                    {project.name}
                  </span>

                  <div className="relative mt-3 h-[2px] w-full overflow-hidden bg-ink/15">
                    <div
                      ref={(el) => {
                        progressRefs.current[index] = el
                      }}
                      className="absolute inset-y-0 left-0 w-full origin-left bg-signal"
                      style={{ transform: 'scaleX(0)' }}
                    />
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
