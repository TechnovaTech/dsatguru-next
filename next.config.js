/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['localhost'],
  },
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },
  // Increase body size limit for large bulk question uploads (Mathpix batches)
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb'
    }
  },
  async redirects() {
    return [
      {
        source: '/blog.html',
        destination: '/blog',
        permanent: true,
      },
      // Old DSAT program URLs to new SEO-friendly URLs
      {
        source: '/programs/dsat/live-bootcamp-course',
        destination: '/sat-bootcamp-courses',
        permanent: true,
      },
      {
        source: '/programs/dsat/live-prep-course',
        destination: '/sat-live-prep-course',
        permanent: true,
      },
      {
        source: '/programs/dsat/individual-tutoring',
        destination: '/sat-individual-tutoring',
        permanent: true,
      },
      {
        source: '/programs/dsat/reading-and-writing-section',
        destination: '/sat-reading-writing',
        permanent: true,
      },
      {
        source: '/programs/dsat/math-section',
        destination: '/sat-math',
        permanent: true,
      },
      {
        source: '/programs/dsat/practice-test',
        destination: '/free-sat-practice-test',
        permanent: true,
      },
      {
        source: '/programs/dsat/mock-test',
        destination: '/free-sat-mock-test',
        permanent: true,
      },
      {
        source: '/programs/dsat/diagnostic-test',
        destination: '/free-sat-diagnostic-test',
        permanent: true,
      },
      {
        source: '/programs/dsat/study-guide',
        destination: '/sat-study-guide',
        permanent: true,
      },
      // PSAT removed: send each old PSAT address to the closest SAT page. Sending
      // them all to the home page was reported by Google as a "soft 404".
      { source: '/programs/psat/math-section', destination: '/sat-math', permanent: true },
      { source: '/programs/psat/reading-and-writing-section', destination: '/sat-reading-writing', permanent: true },
      { source: '/programs/psat/mock-test', destination: '/free-sat-mock-test', permanent: true },
      { source: '/programs/psat/live-bootcamp-course', destination: '/sat-bootcamp-courses', permanent: true },
      { source: '/psat/math', destination: '/sat-math', permanent: true },
      { source: '/psat/reading-writing', destination: '/sat-reading-writing', permanent: true },
      { source: '/psat/bootcamp-courses', destination: '/sat-bootcamp-courses', permanent: true },
      { source: '/psat/individual-tutoring', destination: '/sat-individual-tutoring', permanent: true },
      { source: '/psat-study-guide', destination: '/sat-study-guide', permanent: true },
      { source: '/free-psat-diagnostic-test', destination: '/free-sat-diagnostic-test', permanent: true },
      { source: '/free-psat-mock-test', destination: '/free-sat-mock-test', permanent: true },
      { source: '/free-psat-practice-test', destination: '/free-sat-practice-test', permanent: true },
      // Any other old PSAT address goes home
      { source: '/programs/psat', destination: '/', permanent: true },
      { source: '/programs/psat/:path*', destination: '/', permanent: true },
      { source: '/psat', destination: '/', permanent: true },
      { source: '/psat/:path*', destination: '/', permanent: true },
      // Blog URL redirects
      {
        source: '/blog/digital-sat-study-plan-8-weeks',
        destination: '/blog/8-weeks-digital-sat-study-plan',
        permanent: true,
      },
      {
        source: '/blog/digital-sat-math-mistakes',
        destination: '/blog/10-common-digital-sat-math-mistakes',
        permanent: true,
      },
      {
        source: '/blog/digital-sat-reading-strategies',
        destination: '/blog/digital-sat-reading-writing-strategies',
        permanent: true,
      },
    ]
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self'; img-src 'self' data: blob: https:; font-src 'self' data: https:; media-src 'self' https: data: blob:; connect-src 'self' https: ws: wss:; script-src 'self' 'unsafe-inline' 'unsafe-eval' https: blob:; style-src 'self' 'unsafe-inline' https:; frame-src https:; upgrade-insecure-requests",
          },
        ],
      },
      {
        source: '/_next/static/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self'; img-src 'self' data: blob: https:; font-src 'self' data: https:; media-src 'self' https: data: blob:; connect-src 'self' https: ws: wss:; script-src 'self' 'unsafe-inline' 'unsafe-eval' https: blob:; style-src 'self' 'unsafe-inline' https:; frame-src https:; upgrade-insecure-requests",
          },
        ],
      },
    ]
  },
}

module.exports = nextConfig
