export const metadata = {
  // Account pages should not appear in search results.
  robots: { index: false, follow: true },
  alternates: { canonical: '/register' },
  title: 'Create your DSATGURU account',
  description: 'Create your DSATGURU account to unlock personalized SAT prep, adaptive practice tests, expert strategies, and powerful study tools to boost your score.',
}

export default function RegisterLayout({ children }) {
  return children
}
