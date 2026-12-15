import ProgramJsonLd from '../components/ProgramJsonLd'

export const metadata = {
  title: 'SAT Boot Camp | Summer SAT Prep Course',
  description:
    'Join our SAT bootcamp online with intensive summer SAT prep courses, expert-led classes, and focused strategies to build confidence and test-day readiness.',
  alternates: { canonical: '/sat-bootcamp-courses' },
}

const COURSE_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Course',
  name: 'Digital SAT Boot Camp',
  description:
    'Intensive online Digital SAT boot camp with expert-led live classes and focused strategies to build confidence and test-day readiness.',
  url: 'https://dsatguru.com/sat-bootcamp-courses',
  provider: { '@id': 'https://dsatguru.com/#organization' },
  educationalLevel: 'High School',
  inLanguage: 'en',
  hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online' },
}

export default function SatBootcampCoursesLayout({ children }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(COURSE_JSON_LD) }} />
      <ProgramJsonLd slug="sat-bootcamp-courses" />
      {children}
    </>
  )
}
