export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.recursa.in'
).replace(/\/+$/, '')

export const SITE = {
  name: 'Recursa Technologies',
  shortName: 'Recursa',
  url: SITE_URL,
  tagline: 'Software for SaaS, Web, Mobile, AI & Automation, IoT',
  description:
    'Recursa Technologies is a software company building SaaS platforms, web and mobile applications, AI & automation systems, and connected IoT products.',
} as const

export const NAV_LINKS = [
  { label: 'Services', href: '/#services' },
  { label: 'Work', href: '/#work' },
  { label: 'Journey', href: '/#journey' },
  { label: 'Team', href: '/team' },
  { label: 'Contact', href: '/#contact' },
] as const

export const PRIMARY_CTA = {
  label: 'Start a project',
  href: '/#contact',
} as const

export const HERO = {
  description:
    'Recursa Technologies builds SaaS, web, mobile and IoT products for businesses that want to move. Born in hackathons, proven in production.',
  storyLabel: 'See our story',
  storyHref: '#journey',
} as const

export type EmailEntry = {
  key: 'contact' | 'info' | 'support' | 'careers'
  label: string
  address: string
  note: string
}

export const EMAILS: readonly EmailEntry[] = [
  {
    key: 'contact',
    label: 'Contact',
    address: 'contact@recursa.in',
    note: 'New projects and general questions',
  },
  {
    key: 'info',
    label: 'Info',
    address: 'info@recursa.in',
    note: 'About the company, partnerships and press',
  },
  {
    key: 'support',
    label: 'Support',
    address: 'support@recursa.in',
    note: 'Help with something we built',
  },
  {
    key: 'careers',
    label: 'Careers',
    address: 'careers@recursa.in',
    note: 'Join the team or intern with us',
  },
] as const

export type SocialEntry = {
  key: 'instagram' | 'linkedin' | 'x' | 'reddit'
  label: string
  href: string
  handle: string
}

export const SOCIALS: readonly SocialEntry[] = [
  {
    key: 'instagram',
    label: 'Instagram',
    href: 'https://www.instagram.com/recursa.in',
    handle: '@recursa.in',
  },
  {
    key: 'linkedin',
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/company/recursa-technologies',
    handle: 'Recursa Technologies',
  },
  {
    key: 'x',
    label: 'X',
    href: 'https://x.com/RecursaOfficial',
    handle: '@RecursaOfficial',
  },
  {
    key: 'reddit',
    label: 'Reddit',
    href: 'https://www.reddit.com/user/Recursa/',
    handle: 'u/Recursa',
  },
] as const
