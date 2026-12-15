import ProgramJsonLd from '../components/ProgramJsonLd'

export const metadata = {
  title: 'SAT Math Prep | Practice Questions & Review',
  description:
    'Explore SAT math with practice questions, detailed answers, structured review, and online math training designed to strengthen core concepts.',
  alternates: { canonical: '/sat-math' },
}

export default function SatMathLayout({ children }) {
  return (
    <>
      <ProgramJsonLd slug="sat-math" />
      {children}
    </>
  )
}
