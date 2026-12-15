import { programContent } from '../data/programContent'

const BASE_URL = 'https://dsatguru.com'

// Server component: renders FAQPage + BreadcrumbList JSON-LD for a program page
// from the same data file the page body uses, so the markup always matches the
// visible content (Google requires structured data to reflect on-page text).
export default function ProgramJsonLd({ slug }) {
  const content = programContent[slug]
  if (!content) return null

  const url = `${BASE_URL}/${slug}`
  const graph = [
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
        { '@type': 'ListItem', position: 2, name: content.crumb, item: url },
      ],
    },
  ]

  if (content.faqs && content.faqs.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: content.faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    })
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }) }}
    />
  )
}
