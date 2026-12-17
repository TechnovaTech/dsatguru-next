import './globals.css'
import './site.css'
import Script from 'next/script'
import { inter } from './components/fonts'
import { AuthProvider } from './components/AuthContext'
import { CourseProvider } from './components/CourseContext'
import { UIProvider } from './components/ui/UIProvider'
import AppShell from './components/AppShell'
import SecurityGuard from './components/SecurityGuard'

// The minimal theme's typeface (self-hosted, see ./components/fonts.js). Applied at the
// root so the admin, student and tutor shells can use it too.

// The live server 301-redirects www.dsatguru.com -> dsatguru.com, so the apex
// domain is the canonical host. Canonicals, sitemap and robots.txt must all use
// the same host or Google gets conflicting signals and may skip indexing.
const BASE_URL = 'https://dsatguru.com'

const ORG_JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': ['EducationalOrganization', 'Organization'],
      '@id': `${BASE_URL}/#organization`,
      name: 'DSATGURU',
      alternateName: 'DSAT Guru',
      url: BASE_URL,
      logo: `${BASE_URL}/logo-dsg-square.png`,
      slogan: 'Score higher, dream bigger!',
      description:
        'DSATGURU offers online Digital SAT preparation: live classes, one-on-one tutoring, a 20,000+ question practice bank, and free full-length practice tests.',
      telephone: '+1-329-239-8577',
      email: 'info@dsatguru.com',
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: '+1-329-239-8577',
        email: 'info@dsatguru.com',
        contactType: 'customer support',
        availableLanguage: 'English',
      },
      // Official profiles. All four are linked from the Facebook Page "Dsat Guru"
      // and from the site footer; keep this list and the footer icons in step.
      sameAs: [
        'https://www.facebook.com/dsatguru',
        'https://www.instagram.com/dsatguru_/',
        'https://x.com/DsatGuru_',
        'https://www.pinterest.com/DsatGuru_/',
      ],
      knowsAbout: ['Digital SAT', 'SAT Math', 'SAT Reading and Writing', 'SAT tutoring', 'SAT practice tests'],
    },
    {
      '@type': 'WebSite',
      '@id': `${BASE_URL}/#website`,
      url: BASE_URL,
      name: 'DSATGURU',
      inLanguage: 'en',
      publisher: { '@id': `${BASE_URL}/#organization` },
    },
  ],
}

// The homepage title targets the searches we actually appear for ("dsat", "dsat
// prep") — Search Console, 28 days to 2026-12-13: "dsat" 1,403 impressions, 0 clicks.
const HOME_TITLE = 'DSAT Prep Online: Digital SAT Classes & Free Demo Test'
const HOME_DESCRIPTION =
  'DSAT prep from DSATGURU: live Digital SAT classes, 1-on-1 tutoring, 20,000+ practice questions and a free demo test with instant scoring.'

export const metadata = {
  title: HOME_TITLE,
  description: HOME_DESCRIPTION,
  metadataBase: new URL(BASE_URL),
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
  // No url, title or description here on purpose: pages inherit this block, so
  // each one would announce itself as the homepage when shared. Next.js fills
  // the title and description from each page's own metadata.
  openGraph: {
    type: 'website',
    siteName: 'DSATGURU',
    images: [{ url: '/logo-dsg-square.png', width: 1400, height: 1400, alt: 'DSATGURU - Score higher, dream bigger' }],
  },
  twitter: {
    card: 'summary',
    site: '@DsatGuru_',
    images: ['/logo-dsg-square.png'],
  },
  verification: {
    google: 'oiH_6dKW-lPMKtoR8WH7sQDkqZ-_3Oe6uy7BxLZdhWA',
  },
  // Square on purpose: Google only shows a 1:1 site icon next to search results.
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    shortcut: '/favicon.ico',
    apple: '/apple-icon.png',
  },
  // Homepage canonical only. Each indexable route sets its own alternates.canonical
  // in its layout.js, so pages no longer all canonicalise to the homepage.
  alternates: {
    canonical: '/',
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG_JSON_LD) }}
        />
      </head>
      <body className={`font-[Poppins] ${inter.variable}`}>
        {/* Google Tag Manager (container GTM-NZPM3NBW, account DSATGURU).
            Google Analytics 4 (property dsatguru.com, G-P6BV8DD5F4) is loaded ONLY
            through this container (Google tag, Initialization - All Pages). Do NOT
            paste a gtag.js snippet here as well or pageviews will be counted twice.
            Add new tags (ads, conversions, verification) inside GTM. The old direct
            gtag snippet for G-2S6R8YEWQM was removed on 2026-12-15. */}
        <Script id="gtm-init" strategy="afterInteractive">
          {`
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','GTM-NZPM3NBW');
          `}
        </Script>
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-NZPM3NBW"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
          />
        </noscript>
        {/* Meta (Facebook) Pixel — loaded on every page for Meta Ads tracking (PageView).
            Conversion events (Lead / Purchase) are fired on /thank-you. */}
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '1925897978125977');
            fbq('track', 'PageView');
          `}
        </Script>
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: 'none' }}
            src="https://www.facebook.com/tr?id=1925897978125977&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        <SecurityGuard />
        <AuthProvider>
          <CourseProvider>
            <UIProvider>
              <AppShell>{children}</AppShell>
            </UIProvider>
          </CourseProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
