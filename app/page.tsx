import type { Metadata } from 'next'
import dynamic from 'next/dynamic'

import { HomeIntro } from '@/components/home/home-intro'
import { JourneySkip } from '@/components/journey-skip'
import { Partners } from '@/components/home/partners'
import { Services } from '@/components/home/services'
import { WhoWeAre } from '@/components/home/who-we-are'
import { canonicalUrl, jsonLdScript } from '@/lib/seo'
import { SITE, SITE_URL } from '@/lib/site'

const SelectedWork = dynamic(() =>
  import('@/components/selected-work').then((m) => m.SelectedWork),
)
const OurJourney = dynamic(() =>
  import('@/components/home/our-journey').then((m) => m.OurJourney),
)
const TeamTeaser = dynamic(() =>
  import('@/components/team-teaser').then((m) => m.TeamTeaser),
)
const Contact = dynamic(() =>
  import('@/components/home/contact').then((m) => m.Contact),
)

export const metadata: Metadata = {
  title: `${SITE.name} — ${SITE.tagline}`,
  description: SITE.description,
  alternates: { canonical: canonicalUrl('/') },
  openGraph: {
    type: 'website',
    siteName: SITE.name,
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    url: canonicalUrl('/'),
    images: [{ url: canonicalUrl('/opengraph-image'), width: 1200, height: 630, alt: SITE.name }],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@RecursaOfficial',
    creator: '@RecursaOfficial',
    title: `${SITE.name} — ${SITE.tagline}`,
    description: SITE.description,
    images: [canonicalUrl('/opengraph-image')],
  },
}

export default function Page() {
  const organizationJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Recursa Technologies',
    url: SITE_URL,
    logo: canonicalUrl('/icon-512.png'),
    email: 'contact@recursa.in',
    sameAs: [
      'https://www.instagram.com/recursa.in',
      'https://www.linkedin.com/company/recursa-technologies',
      'https://x.com/RecursaOfficial',
      'https://www.reddit.com/user/Recursa/',
    ],
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        email: 'support@recursa.in',
      },
      {
        '@type': 'ContactPoint',
        contactType: 'sales',
        email: 'contact@recursa.in',
      },
      {
        '@type': 'ContactPoint',
        contactType: 'human resources',
        email: 'careers@recursa.in',
      },
    ],
  }

  return (
    <main id="main" className="min-h-svh flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(organizationJsonLd) }}
      />
      <HomeIntro />
      <WhoWeAre />
      <SelectedWork />
      <Services />
      <Partners />
      <OurJourney />
      <JourneySkip />
      <TeamTeaser />
      <Contact />
    </main>
  )
}
