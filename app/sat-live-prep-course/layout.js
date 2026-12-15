import ProgramJsonLd from '../components/ProgramJsonLd'

export const metadata = {
  title: 'SAT Live Online Classes | SAT Prep',
  description:
    'Enroll in live online SAT courses with expert instructors, interactive sessions, real-time doubt solving, and structured SAT exam preparation.',
  alternates: { canonical: '/sat-live-prep-course' },
}

const COURSE_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Course',
  name: 'Digital SAT Live Prep Course',
  description:
    'Live online Digital SAT classes with expert instructors, interactive sessions, real-time doubt solving and structured exam preparation.',
  url: 'https://dsatguru.com/sat-live-prep-course',
  provider: { '@id': 'https://dsatguru.com/#organization' },
  educationalLevel: 'High School',
  inLanguage: 'en',
  hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online' },
}

export default function SatLivePrepCourseLayout({ children }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(COURSE_JSON_LD) }} />
      <ProgramJsonLd slug="sat-live-prep-course" />
      {children}
    </>
  )
}
