// Checkout pages should not appear in search results. Without this they took the
// home page's title and canonical address.
export function generateMetadata({ params }) {
  return {
    title: 'Enroll in a course | DSATGURU',
    robots: { index: false, follow: true },
    alternates: { canonical: `/enrollment/${params.courseId}` },
  }
}

export default function EnrollmentLayout({ children }) {
  return children
}
