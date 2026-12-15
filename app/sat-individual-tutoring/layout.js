import ProgramJsonLd from '../components/ProgramJsonLd'

export const metadata = {
  title: 'SAT Tutoring Online | One-on-One SAT Prep',
  description:
    'Get personalized one-on-one SAT tutoring with expert SAT tutors, customized study plans, and proven strategies designed to maximize your score.',
  alternates: { canonical: '/sat-individual-tutoring' },
}

const COURSE_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Course',
  name: 'One-on-One Digital SAT Tutoring',
  description:
    'Personalized one-on-one online SAT tutoring with expert tutors, customized study plans and proven score-boosting strategies.',
  url: 'https://dsatguru.com/sat-individual-tutoring',
  provider: { '@id': 'https://dsatguru.com/#organization' },
  educationalLevel: 'High School',
  inLanguage: 'en',
  hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'online' },
}

export default function SatIndividualTutoringLayout({ children }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(COURSE_JSON_LD) }} />
      <ProgramJsonLd slug="sat-individual-tutoring" />
      {children}
    </>
  )
}
