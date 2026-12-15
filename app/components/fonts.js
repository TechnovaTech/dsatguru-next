// Self-hosted fonts (latin subset), shared by the whole site.
//
// These used to come from `next/font/google`, which downloads the font files from
// Google at *build* time. On the production VPS that download intermittently fails
// ("An error occurred in `next/font`"), which fails the whole deploy - it took the
// site down on 24 Nov 2026 and blocked deploys again on 15 Dec 2026. The files in
// app/fonts/ are the exact same woff2 files Google serves (latin subset, variable
// where Google offers a variable font), so rendering is unchanged but the build no
// longer needs the network for fonts.
import localFont from 'next/font/local'

// Body copy across the public site (also used by the root layout and the portals).
export const inter = localFont({
  src: [{ path: '../fonts/inter-latin-normal.woff2', weight: '400 700', style: 'normal' }],
  variable: '--font-inter',
  display: 'swap',
  adjustFontFallback: 'Arial',
})

// Fonts of the previous design, still used by pages that are not redesigned yet.
export const jakarta = localFont({
  src: [{ path: '../fonts/jakarta-latin-normal.woff2', weight: '400 800', style: 'normal' }],
  variable: '--font-jakarta',
  display: 'swap',
  adjustFontFallback: 'Arial',
})

export const playfair = localFont({
  src: [{ path: '../fonts/playfair-latin-normal.woff2', weight: '700 900', style: 'normal' }],
  variable: '--font-playfair',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
})

// The editorial type trio (serif display, sans text, mono labels) used by the
// redesigned public pages and the IGCSC portal.
export const serif = localFont({
  src: [
    { path: '../fonts/instrument-serif-latin-normal.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/instrument-serif-latin-italic.woff2', weight: '400', style: 'italic' },
  ],
  variable: '--font-site-serif',
  display: 'swap',
  adjustFontFallback: 'Times New Roman',
})

export const sans = localFont({
  src: [{ path: '../fonts/instrument-sans-latin-normal.woff2', weight: '400 700', style: 'normal' }],
  variable: '--font-site-sans',
  display: 'swap',
  adjustFontFallback: 'Arial',
})

export const mono = localFont({
  src: [
    { path: '../fonts/plex-mono-400-latin-normal.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/plex-mono-500-latin-normal.woff2', weight: '500', style: 'normal' },
  ],
  variable: '--font-site-mono',
  display: 'swap',
  adjustFontFallback: false,
})
