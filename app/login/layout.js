export const metadata = {
  // Account pages should not appear in search results.
  robots: { index: false, follow: true },
  alternates: { canonical: '/login' },
  title: 'Log in to your DSATGURU account',
  description: 'Log in to your DSATGURU account to continue SAT practice, track progress, access adaptive tests, and improve your score with personalized learning tools.',
}

export default function LoginLayout({ children }) {
  return children
}
