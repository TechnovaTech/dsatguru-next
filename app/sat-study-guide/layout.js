import ProgramJsonLd from '../components/ProgramJsonLd'

export const metadata = {
  title: 'Digital SAT Study Guide: 6 Steps to Plan Your DSAT Prep',
  description:
    'A six-step Digital SAT study guide: take a diagnostic, set a target score, build a weekly plan, practise by domain and take timed full-length tests.',
  alternates: { canonical: '/sat-study-guide' },
}

export default function SatStudyGuideLayout({ children }) {
  return (
    <>
      <ProgramJsonLd slug="sat-study-guide" />
      {children}
    </>
  )
}
