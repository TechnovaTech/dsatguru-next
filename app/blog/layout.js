// The blog was set to noindex/nofollow (Mar 2026), which kept all posts out of
// Google. Re-enabled for SEO. The blog index also gets its own title, description
// and canonical - before this it inherited the homepage's canonical, so Google
// treated /blog as a duplicate of the homepage.
export const metadata = {
  title: 'SAT Prep Blog | Digital SAT Study Plans, Tips & Strategies',
  description:
    'Free Digital SAT study plans, Math and Reading & Writing strategies, and test-day tips from the DSATGURU academic team.',
  alternates: { canonical: '/blog' },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: 'website',
    siteName: 'DSATGURU',
    url: '/blog',
    title: 'SAT Prep Blog | Digital SAT Study Plans, Tips & Strategies',
    description:
      'Free Digital SAT study plans, Math and Reading & Writing strategies, and test-day tips from the DSATGURU academic team.',
    images: [{ url: '/logo-dsg-square.png', width: 1400, height: 1400, alt: 'DSATGURU - Score higher, dream bigger' }],
  },
}

export default function BlogLayout({ children }) {
  return children
}
