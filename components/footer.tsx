'use client'

import { Check, Copy } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { BackToTop } from '@/components/back-to-top'
import { LogoMark } from '@/components/logo'
import { SectionLabel } from '@/components/section-label'
import { SocialLinks } from '@/components/social-icons'
import { EMAILS, NAV_LINKS, PRIMARY_CTA, SITE } from '@/lib/site'

const linkClassName =
  'inline-flex min-h-11 items-center py-1 text-lg transition-colors duration-300 hover:text-signal focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal'

export function Footer() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    }
  }, [])

  const handleCopy = async (key: string, address: string) => {
    try {
      await navigator.clipboard.writeText(address)
      setCopiedKey(key)
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
      copyTimerRef.current = setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current))
      }, 1500)
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <footer data-theme="dark" className="cv-auto grain overflow-hidden">
      <div className="mx-auto max-w-[1440px] px-5 md:px-8">
        <div className="grid gap-12 pt-16 pb-20 lg:grid-cols-12 lg:gap-8 lg:pt-24 lg:pb-28">
          <div className="lg:col-span-5">
            <LogoMark className="size-8" />
            <p className="mt-8 max-w-md font-serif text-3xl leading-[1.1] tracking-tight text-balance md:text-4xl">
              {SITE.tagline}.
            </p>
            <a href={PRIMARY_CTA.href} className={`mt-6 ${linkClassName}`}>
              {PRIMARY_CTA.label} →
            </a>
          </div>

          <div className="grid gap-10 md:grid-cols-[1fr_1.3fr_auto] md:gap-8 lg:col-span-7">
            <nav aria-label="Footer">
              <SectionLabel>Index</SectionLabel>
              <ul className="mt-5">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <a href={link.href} className={linkClassName}>
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <SectionLabel>Write to us</SectionLabel>
              <ul className="mt-5">
                {EMAILS.map((item) => {
                  const isCopied = copiedKey === item.key
                  return (
                    <li key={item.key} className="group flex items-center gap-2">
                      <a
                        href={`mailto:${item.address}`}
                        className="inline-flex min-h-11 items-center py-1 font-mono text-xs tracking-[0.04em] text-foreground/85 transition-colors duration-300 hover:text-signal focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal"
                      >
                        {item.address}
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopy(item.key, item.address)}
                        aria-label={`Copy ${item.address}`}
                        title={isCopied ? 'Copied' : `Copy ${item.address}`}
                        className="relative inline-flex size-8 items-center justify-center rounded-[2px] text-muted-foreground opacity-100 transition-all duration-200 hover:text-signal focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal md:opacity-0 md:group-hover:opacity-100"
                      >
                        {isCopied ? (
                          <Check aria-hidden="true" className="size-3.5 text-signal" />
                        ) : (
                          <Copy aria-hidden="true" className="size-3.5" />
                        )}
                        {isCopied && (
                          <span
                            role="status"
                            className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 rounded-[2px] border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] tracking-[0.08em] text-signal uppercase whitespace-nowrap"
                          >
                            Copied
                          </span>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>

            <div>
              <SectionLabel>Follow</SectionLabel>
              <div className="mt-5">
                <SocialLinks />
              </div>
            </div>
          </div>
        </div>

        <div className="@container border-t border-border">
          <p
            aria-hidden="true"
            className="-ml-[0.015em] pt-[0.06em] font-serif text-[39.5cqw] leading-[0.82] tracking-tight select-none"
          >
            {SITE.shortName}
          </p>
        </div>

        <div className="flex flex-col gap-3 border-t border-border pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] font-mono text-xs tracking-[0.14em] text-muted-foreground uppercase sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE.name}
          </p>
          <BackToTop className="self-start uppercase sm:self-auto" />
        </div>
      </div>
    </footer>
  )
}
