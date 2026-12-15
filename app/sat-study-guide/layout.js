import ProgramJsonLd from '../components/ProgramJsonLd'

export const metadata = {
  title: 'SAT Study Guide | Complete Prep Resources',
  description:
    'Access comprehensive SAT study guide with structured prep plans, practice materials, test strategies, and expert tips for exam success.',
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
