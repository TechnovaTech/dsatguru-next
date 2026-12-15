import ProgramJsonLd from '../components/ProgramJsonLd'

export const metadata = {
  title: 'Free SAT Practice Test Online | Digital SAT Tests',
  description:
    'Start your free SAT practice test online with realistic exams, full-length tests, targeted practice questions, and detailed answer explanations.',
  alternates: { canonical: '/free-sat-practice-test' },
}

export default function FreeSatPracticeTestLayout({ children }) {
  return (
    <>
      <ProgramJsonLd slug="free-sat-practice-test" />
      {children}
    </>
  )
}
