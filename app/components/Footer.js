'use client'
import Link from 'next/link'
import { FaFacebookF, FaInstagram, FaPinterestP, FaWhatsapp } from 'react-icons/fa'
import { FaXTwitter } from 'react-icons/fa6'
import { LuMail, LuMapPin, LuPhone } from 'react-icons/lu'
import { useCourses } from './CourseContext'
import { Button, Container, Logo } from './site/ui'

const MAPS_URL = 'https://maps.app.goo.gl/1u9TRFga5tZzcW276'

// Official profiles. Keep in step with `sameAs` in app/layout.js (Organization JSON-LD).
const SOCIAL_LINKS = [
  { label: 'DSAT Guru on Facebook', href: 'https://www.facebook.com/dsatguru', icon: FaFacebookF },
  { label: 'DSAT Guru on Instagram', href: 'https://www.instagram.com/dsatguru_/', icon: FaInstagram },
  { label: 'DSAT Guru on X', href: 'https://x.com/DsatGuru_', icon: FaXTwitter },
  { label: 'DSAT Guru on Pinterest', href: 'https://www.pinterest.com/DsatGuru_/', icon: FaPinterestP },
]

// Study and course pages, linked from every page. The header menu only adds its
// links to the page once it is opened, so search engines do not see them there.
const STUDY_LINKS = [
  { label: 'What is the DSAT?', href: '/blog/what-is-the-dsat' },
  { label: 'SAT Study Guide', href: '/sat-study-guide' },
  { label: 'SAT Math', href: '/sat-math' },
  { label: 'SAT Reading & Writing', href: '/sat-reading-writing' },
  { label: 'Free Diagnostic Test', href: '/free-sat-diagnostic-test' },
  { label: 'Free Practice Test', href: '/free-sat-practice-test' },
  { label: 'Free Mock Test', href: '/free-sat-mock-test' },
  { label: 'Live Bootcamp', href: '/sat-bootcamp-courses' },
  { label: 'Live Prep Course', href: '/sat-live-prep-course' },
  { label: '1-on-1 Tutoring', href: '/sat-individual-tutoring' },
]

export default function Footer() {
  const { courses } = useCourses()

  const columns = [
    {
      title: 'Courses',
      // As before: every course except the last one in the list (individual tutoring).
      links: courses.filter((_, i) => i !== courses.length - 1).map((c) => ({ label: c.title, href: `/enrollment/${c.courseId || c.id}` })),
    },
    {
      title: 'Quick Links',
      links: [
        { label: 'About Us', href: '/about' },
        { label: 'Blog', href: '/blog' },
        { label: 'Our Guarantee' },
        { label: 'Privacy Policy' },
        { label: 'Terms of Service' },
      ],
    },
    {
      title: 'Get in Touch',
      links: [
        { label: '1-329-239-8577', href: 'tel:+13292398577', icon: LuPhone },
        { label: 'info@dsatguru.com', href: 'mailto:info@dsatguru.com', icon: LuMail },
        { label: 'Visit our office', href: MAPS_URL, icon: LuMapPin, external: true },
        { label: 'Chat on WhatsApp', href: 'https://wa.me/13292398577', icon: FaWhatsapp, external: true },
      ],
    },
  ]

  return (
    <footer className="relative border-t border-line bg-page">
      <Container className="py-16">
        {/* Ready to score higher? */}
        <div className="flex flex-col justify-between gap-8 border-b border-line pb-12 md:flex-row md:items-end">
          <div>
            <h2 className="display text-[clamp(2rem,3.4vw,2.8rem)] leading-tight">
              Ready to <em className="accent">score higher?</em>
            </h2>
            <p className="mt-3 max-w-[480px] text-[16px] text-muted">
              Start with a free demo test or talk to an advisor. Your dream score is closer than you think.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button href="/demo-test" variant="brand" arrow>
              Try free demo
            </Button>
            <Button href="/contact" variant="outline">
              Talk to an advisor
            </Button>
          </div>
        </div>

        <div className="grid gap-10 pt-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-[320px] text-[14.5px] leading-relaxed text-muted">
              Empowering students with cutting-edge test preparation tools and strategies for academic success.
            </p>
            <ul className="mt-5 flex gap-2.5">
              {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    aria-label={label}
                    title={label}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex size-9 items-center justify-center rounded-full border border-line text-ink-2 transition-colors hover:border-brand hover:text-brand"
                  >
                    <Icon className="size-4" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <h2 className="font-code text-[12px] uppercase tracking-[0.14em] text-muted">{col.title}</h2>
              <ul className="mt-5 space-y-3">
                {col.links.map((l) => {
                  const Icon = l.icon
                  const cls = `group inline-flex min-h-6 items-center py-0.5 text-[14.5px] text-ink-2 transition-colors hover:text-brand ${Icon ? 'gap-2' : ''}`
                  const inner = (
                    <>
                      {Icon ? <Icon className="size-4 text-brand" /> : <span className="h-px w-0 bg-brand transition-all duration-300 group-hover:mr-1.5 group-hover:w-3" />}
                      {l.label}
                    </>
                  )
                  return (
                    <li key={l.label}>
                      {!l.href ? (
                        <span className="text-[14.5px] text-ink-2">{l.label}</span>
                      ) : /^(https?:|tel:|mailto:)/.test(l.href) ? (
                        <a href={l.href} className={cls} {...(l.external && { target: '_blank', rel: 'noopener noreferrer' })}>
                          {inner}
                        </a>
                      ) : (
                        <Link href={l.href} className={cls}>
                          {inner}
                        </Link>
                      )}
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>

        <nav aria-label="Digital SAT study pages" className="mt-12 border-t border-line pt-8">
          <h2 className="font-code text-[12px] uppercase tracking-[0.14em] text-muted">Digital SAT prep</h2>
          <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            {STUDY_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-flex min-h-6 items-center py-0.5 text-[14.5px] text-ink-2 transition-colors hover:text-brand">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>

      <div className="border-t border-line">
        <Container className="flex flex-col justify-between gap-3 py-6 text-[13px] text-muted sm:flex-row sm:items-center">
          <p>© 2026 DSATGURU. All rights reserved.</p>
          <p className="flex flex-wrap gap-x-5 gap-y-1">
            <span>Terms of Service</span>
            <span>Refund Policy</span>
            <span>Privacy Policy</span>
          </p>
        </Container>
      </div>

      {/* The sign-off: a giant clipped wordmark, as on the big editorial sites.
          On hover the italic half catches the brand colour and the whole mark
          leans forward a touch; reduced-motion users just get the colour. */}
      <Link
        href="/"
        aria-label="DSAT Guru — back to the top of the home page"
        className="group/mark block overflow-hidden outline-none"
      >
        <p
          aria-hidden="true"
          className="display -mb-[0.21em] select-none whitespace-nowrap px-3 text-[14vw] leading-[0.82] text-ink transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover/mark:-translate-y-[0.04em] sm:px-6 lg:text-[13vw]"
        >
          DSAT{' '}
          <em className="not-italic">
            <span className="accent transition-colors duration-500 group-hover/mark:text-brand">Guru</span>
          </em>
          <span className="inline-block text-brand transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover/mark:translate-x-[0.12em] group-hover/mark:-translate-y-[0.1em]">
            .
          </span>
        </p>
      </Link>
    </footer>
  )
}
