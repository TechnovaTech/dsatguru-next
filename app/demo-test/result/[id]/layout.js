// One student's demo test result: keep it out of search, and stop it pointing its
// canonical at /demo-test (inherited from the parent layout).
export function generateMetadata({ params }) {
  return {
    title: 'Your demo test result | DSATGURU',
    robots: { index: false, follow: true },
    alternates: { canonical: `/demo-test/result/${params.id}` },
  }
}

export default function DemoResultLayout({ children }) {
  return children
}
