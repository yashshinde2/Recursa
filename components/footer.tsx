import { BackToTop } from '@/components/back-to-top'
import { LogoMark } from '@/components/logo'
import { SectionLabel } from '@/components/section-label'
import { SocialLinks } from '@/components/social-icons'
import { EMAILS, NAV_LINKS, PRIMARY_CTA, SITE } from '@/lib/site'

const linkClassName =
  'inline-flex min-h-11 items-center py-1 text-lg transition-colors duration-300 hover:text-signal focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal'

export function Footer() {
  return (
    <footer data-theme="dark" className="cv-auto grain overflow-hidden">
      <div className="mx-auto max-w-[1440px] px-5 md:px-8">
        <div className="grid gap-12 pt-16 pb-20 md:grid-cols-12 md:gap-8 md:pt-24 md:pb-28">
          <div className="md:col-span-5">
            <LogoMark className="size-8" />
            <p className="mt-8 max-w-md font-serif text-3xl leading-[1.1] tracking-tight text-balance md:text-4xl">
              {SITE.tagline}.
            </p>
            <a href={PRIMARY_CTA.href} className={`mt-6 ${linkClassName}`}>
              {PRIMARY_CTA.label} →
            </a>
          </div>

          <div className="grid gap-10 md:col-span-7 md:grid-cols-3 md:gap-8">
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
              <ul className="mt-5 space-y-2">
                {EMAILS.map((item) => (
                  <li key={item.key}>
                    <a
                      href={`mailto:${item.address}`}
                      className="inline-flex min-h-11 items-center py-1 font-mono text-xs tracking-[0.04em] text-foreground/85 transition-colors duration-300 hover:text-signal focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal"
                    >
                      {item.address}
                    </a>
                  </li>
                ))}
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
