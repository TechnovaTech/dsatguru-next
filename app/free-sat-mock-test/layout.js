import ProgramJsonLd from '../components/ProgramJsonLd'

export const metadata = {
  title: 'Free SAT Mock Test Online | Real Exam Simulation',
  description:
    'Try our free SAT mock test online featuring real exam simulation, full-length digital exams, smart analytics, and detailed performance reports.',
  alternates: { canonical: '/free-sat-mock-test' },
}

export default function FreeSatMockTestLayout({ children }) {
  return (
    <>
      <ProgramJsonLd slug="free-sat-mock-test" />
      {children}
    </>
  )
}
