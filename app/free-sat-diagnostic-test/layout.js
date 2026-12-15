import ProgramJsonLd from '../components/ProgramJsonLd'

export const metadata = {
  title: 'Free SAT Diagnostic Test Online | Detailed Analysis',
  description:
    'Identify your strengths and weaknesses with a free SAT diagnostic test online, gain performance insights, and plan a personalized SAT prep strategy.',
  alternates: { canonical: '/free-sat-diagnostic-test' },
}

export default function FreeSatDiagnosticTestLayout({ children }) {
  return (
    <>
      <ProgramJsonLd slug="free-sat-diagnostic-test" />
      {children}
    </>
  )
}
