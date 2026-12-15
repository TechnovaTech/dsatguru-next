import './globals.css'
import './site.css'
import Script from 'next/script'
import { Inter } from 'next/font/google'
import { AuthProvider } from './components/AuthContext'
import { CourseProvider } from './components/CourseContext'
import { UIProvider } from './components/ui/UIProvider'
import AppShell from './components/AppShell'
import SecurityGuard from './components/SecurityGuard'

// The minimal theme's typeface. Declared at the root so the admin, student and
// tutor shells can use it too - the public site and IGCSC get it from their own
// wrappers, which were already loading it.
const inter = Inter({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-inter', display: 'swap' })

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
      logo: `${BASE_URL}/logo-dsg.png`,
      slogan: 'Score higher, dream bigger!',
      description:
        'DSATGURU offers online Digital SAT preparation: live classes, one-on-one tutoring, a 4,000+ question practice bank, and free full-length practice tests.',
      telephone: '+1-329-239-8577',
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: '+1-329-239-8577',
        contactType: 'customer support',
        availableLanguage: 'English',
      },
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

export const metadata = {
  title: 'Best SAT Preparation Online | Digital SAT Exam Prep',
  description:
    'Get comprehensive SAT exam preparation with online SAT classes, top-rated SAT review courses, and powerful study tools designed to boost your score.',
  metadataBase: new URL(BASE_URL),
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
  },
  openGraph: {
    type: 'website',
    siteName: 'DSATGURU',
    url: BASE_URL,
    title: 'Best SAT Preparation Online | Digital SAT Exam Prep',
    description:
      'Online Digital SAT prep: live classes, one-on-one tutoring, 4,000+ practice questions and a free demo test.',
    images: [{ url: '/logo-dsg.png', alt: 'DSATGURU - Score higher, dream bigger' }],
  },
  twitter: {
    card: 'summary',
    title: 'Best SAT Preparation Online | Digital SAT Exam Prep',
    description:
      'Online Digital SAT prep: live classes, one-on-one tutoring, 4,000+ practice questions and a free demo test.',
    images: ['/logo-dsg.png'],
  },
  verification: {
    google: 'oiH_6dKW-lPMKtoR8WH7sQDkqZ-_3Oe6uy7BxLZdhWA',
  },
  icons: {
    icon: '/logo (2).png',
    shortcut: '/logo (2).png',
    apple: '/logo (2).png',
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
            The GA4 tag below (G-2S6R8YEWQM) is still loaded directly: do NOT add a
            GA4 config tag for the same measurement ID inside GTM or pageviews will
            be counted twice. Use GTM for new tags (ads, conversions, verification). */}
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
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-2S6R8YEWQM"
          strategy="afterInteractive"
        />
        <Script id="gtag-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-2S6R8YEWQM');
          `}
        </Script>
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
