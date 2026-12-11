import type { ReactNode } from 'react'

import { SOCIALS, type SocialEntry } from '@/lib/site'
import { cn } from '@/lib/utils'

export function EmailIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('size-5 shrink-0', className)}
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </svg>
  )
}

export function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={cn('size-5 shrink-0', className)}
      aria-hidden="true"
    >
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 8.76a1.69 1.69 0 0 0 0-3.38 1.69 1.69 0 0 0 0 3.38m1.4 9.74V9.94H5.06v8.56h2.8Z" />
    </svg>
  )
}

export function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={cn('size-5 shrink-0', className)}
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
      />
    </svg>
  )
}

export function XIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={cn('size-5 shrink-0', className)}
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

export function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn('size-5 shrink-0', className)}
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function RedditIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={cn('size-5 shrink-0', className)}
      aria-hidden="true"
    >
      <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm5.87 11.42a2.24 2.24 0 0 1 .08.58c0 2.95-3.44 5.35-7.68 5.35s-7.68-2.4-7.68-5.35a2.24 2.24 0 0 1 .08-.58 1.54 1.54 0 0 1-.61-1.23 1.56 1.56 0 0 1 2.66-1.11 9.52 9.52 0 0 1 5.14-1.61l.97-4.57a.36.36 0 0 1 .42-.28l3.18.67a1.1 1.1 0 1 1-.15.72l-2.85-.6-.86 4.07a9.46 9.46 0 0 1 5.04 1.61 1.56 1.56 0 0 1 2.66 1.11 1.54 1.54 0 0 1-.4 1.23ZM9.25 13.5a1.25 1.25 0 1 0 1.25 1.25 1.25 1.25 0 0 0-1.25-1.25Zm5.5 0A1.25 1.25 0 1 0 16 14.75a1.25 1.25 0 0 0-1.25-1.25Zm-4.96 3.74a.37.37 0 0 0 0 .52 4.35 4.35 0 0 0 4.42 0 .37.37 0 0 0-.52-.52 3.63 3.63 0 0 1-3.38 0 .37.37 0 0 0-.52 0Z" />
    </svg>
  )
}

const SOCIAL_ICON_MAP: Record<SocialEntry['key'], (props: { className?: string }) => ReactNode> = {
  instagram: InstagramIcon,
  linkedin: LinkedInIcon,
  x: XIcon,
  reddit: RedditIcon,
}

export function SocialLinks({
  showHandles = false,
  className,
}: {
  showHandles?: boolean
  className?: string
}) {
  return (
    <div className={cn('flex flex-wrap items-center gap-3', className)}>
      {SOCIALS.map((social) => {
        const Icon = SOCIAL_ICON_MAP[social.key]
        return (
          <a
            key={social.key}
            href={social.href}
            target="_blank"
            rel="noopener noreferrer me"
            aria-label={`Recursa on ${social.label}`}
            className={cn(
              'group inline-flex min-h-11 items-center justify-center rounded-[2px] border border-border text-muted-foreground transition-colors duration-300 hover:border-signal hover:text-signal focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal',
              showHandles ? 'min-w-11 gap-2.5 px-3 md:px-3.5' : 'size-11',
            )}
          >
            <Icon />
            {showHandles && (
              <span className="hidden font-mono text-xs tracking-[0.06em] text-foreground/80 transition-colors duration-300 group-hover:text-signal md:inline">
                {social.handle}
              </span>
            )}
          </a>
        )
      })}
    </div>
  )
}

type SocialButtonProps = {
  href: string
  label: string
  isEmail?: boolean
  children: ReactNode
}

export function SocialButton({ href, label, isEmail, children }: SocialButtonProps) {
  return (
    <a
      href={href}
      aria-label={label}
      target={isEmail ? undefined : '_blank'}
      rel={isEmail ? undefined : 'noopener noreferrer'}
      className="inline-flex size-11 items-center justify-center rounded-[2px] border border-ink/20 text-muted-foreground transition-colors duration-300 hover:border-signal hover:text-signal focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-signal"
    >
      {children}
    </a>
  )
}
