import ProgramJsonLd from '../components/ProgramJsonLd'

export const metadata = {
  title: 'SAT Reading & Writing Prep | Practice Questions',
  description:
    'Prepare for the SAT reading and writing test with practice questions, reading passages, writing prompts, and structured test prep strategies.',
  alternates: { canonical: '/sat-reading-writing' },
}

export default function SatReadingWritingLayout({ children }) {
  return (
    <>
      <ProgramJsonLd slug="sat-reading-writing" />
      {children}
    </>
  )
}
