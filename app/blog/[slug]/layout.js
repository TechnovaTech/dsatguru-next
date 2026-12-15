import { getAllPosts, getPostBySlug } from '../data'

const BASE_URL = 'https://dsatguru.com'

// Only the slugs in the post data are built. Any other /blog/... address returns
// a real 404 instead of a "not found" page with a 200 status.
export const dynamicParams = false

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }))
}

// Posts store dates like 'Jan 12, 2026'; structured data wants ISO 8601.
function toIsoDate(value) {
  const d = new Date(`${value} 12:00:00 UTC`)
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString()
}

// Server-rendered <title> / description / canonical for each post, so they are in
// the HTML rather than patched in client-side. Indexing is inherited from
// app/blog/layout.js (index, follow).
export async function generateMetadata({ params }) {
  const post = getPostBySlug(params?.slug)
  if (!post) {
    return { title: 'Blog post not found | DSATGURU', robots: { index: false, follow: false } }
  }
  const title = post.metaTitle || post.title
  const description = post.metaDescription || post.summary
  const published = toIsoDate(post.date)
  return {
    title,
    description,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: 'article',
      siteName: 'DSATGURU',
      url: `/blog/${post.slug}`,
      title,
      description,
      publishedTime: published,
      authors: [post.author],
      images: post.image ? [{ url: post.image, alt: post.imageAlt || title }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: post.image ? [post.image] : undefined,
    },
  }
}

export default function BlogPostLayout({ children, params }) {
  const post = getPostBySlug(params?.slug)
  let jsonLd = null

  if (post) {
    const url = `${BASE_URL}/blog/${post.slug}`
    const published = toIsoDate(post.date)
    const graph = [
      {
        '@type': 'Article',
        '@id': `${url}#article`,
        headline: post.title,
        description: post.metaDescription || post.summary,
        image: post.image ? `${BASE_URL}${post.image}` : undefined,
        datePublished: published,
        dateModified: published,
        author: { '@type': 'Organization', name: post.author || 'DSATGURU Academic Team', url: BASE_URL },
        publisher: { '@id': `${BASE_URL}/#organization` },
        mainEntityOfPage: url,
        articleSection: post.category,
        inLanguage: 'en',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: `${BASE_URL}/blog` },
          { '@type': 'ListItem', position: 3, name: post.title, item: url },
        ],
      },
    ]
    if (post.faqs && post.faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: post.faqs.map((f) => ({
          '@type': 'Question',
          name: f.question,
          acceptedAnswer: { '@type': 'Answer', text: f.answer },
        })),
      })
    }
    jsonLd = { '@context': 'https://schema.org', '@graph': graph }
  }

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      {children}
    </>
  )
}
