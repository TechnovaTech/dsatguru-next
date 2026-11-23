'use client'
import Link from 'next/link'
import { useEffect, useState, useRef } from 'react'
import { useAuth } from '../components/AuthContext'
import { logActivity, prettyPath } from '../../lib/clientActivity'
import { usePathname, useRouter } from 'next/navigation'
import {
  FiGrid, FiUsers, FiBookOpen, FiDatabase, FiClipboard, FiCheckSquare, FiList, FiSettings,
  FiLogOut, FiChevronDown, FiMenu, FiX, FiSun, FiMoon, FiVideo,
} from 'react-icons/fi'

const ADMIN_SECTIONS = [
  { id: 'dashboard', label: 'Dashboard', icon: FiGrid, path: '/admin/dashboard' },
  {
    id: 'students', label: 'Students', icon: FiUsers, items: [
      { label: 'Master Dashboard', path: '/admin/master-dashboard' },
      { label: 'Students Observation', path: '/admin/students-observation' },
      { label: 'Student Analysis', path: '/admin/student-analysis' },
      { label: 'User Management', path: '/admin/users' },
      { label: 'User Activity', path: '/admin/user-activity' },
      { label: 'User Result Management', path: '/admin/user-results' },
    ],
  },
  {
    id: 'courses', label: 'Courses', icon: FiBookOpen, items: [
      { label: 'Manage Courses', path: '/admin/manage-courses' },
      { label: 'Course & Question Bank', path: '/admin/courses' },
      { label: 'Study Plan Management', path: '/admin/study-plan' },
    ],
  },
  {
    id: 'questions', label: 'Questions', icon: FiDatabase, items: [
      { label: 'SAT Question Upload', path: '/admin/sat-question-upload' },
      { label: 'Question Bank Management', path: '/admin/question-bank' },
    ],
  },
  {
    id: 'tests', label: 'Adaptive Tests', icon: FiClipboard, items: [
      { label: 'Adaptive Test Management', path: '/admin/test-management' },
      { label: 'Adaptive Test Results', path: '/admin/adaptive-tests/results' },
      { label: 'Demo Test', path: '/admin/demo-test' },
      { label: 'Test Session Monitoring', path: '/admin/test-sessions' },
    ],
  },
  {
    id: 'tutor', label: 'Tutor', icon: FiCheckSquare, items: [
      { label: 'Tutor Question Bank', path: '/admin/tutor/question-bank' },
      { label: 'Tutor Test Creation', path: '/admin/tutor/create-test' },
      { label: 'Tutor Test Sheets', path: '/admin/tutor/tests' },
      { label: 'Tutor & Students', path: '/admin/tutor/users' },
      { label: 'Tutor Test Results', path: '/admin/tutor/results' },
      { label: 'Create Module Test', path: '/admin/tutor/module-tests/create' },
      { label: 'Module Test Sheets', path: '/admin/tutor/module-tests' },
      { label: 'Module Test Results', path: '/admin/tutor/module-tests/results' },
    ],
  },
  {
    id: 'admin-tests', label: 'Admin Tests', icon: FiList, align: 'right', items: [
      { label: 'Question Bank', path: '/admin/admin-tests/question-bank' },
      { label: 'Create Test', path: '/admin/admin-tests/create-test' },
      { label: 'Test Sheets', path: '/admin/admin-tests/test-sheets' },
      { label: 'Result Analysis', path: '/admin/admin-tests/results' },
    ],
  },
  {
    id: 'more', label: 'More', icon: FiSettings, align: 'right', items: [
      { label: 'Communication', path: '/admin/communication' },
      { label: 'Messages', path: '/admin/messages' },
      { label: 'Bug Reports', path: '/admin/bug-reports' },
      { label: 'Class Guard', path: '/admin/guard-incidents' },
      { label: 'Class Activity Log', path: '/admin/meeting-logs' },
      { label: 'Comparison Table', path: '/admin/comparison' },
      { label: 'Payments', path: '/admin/payments' },
      { label: 'Settings', path: '/admin/settings' },
    ],
  },
]

const TUTOR_SECTIONS = [
  // A TutorAdmin runs classes but has no Courses menu, so the live-class
  // screen is reachable here rather than through the full course editor.
  { id: 'live', label: 'Live Classes', icon: FiVideo, path: '/tutor/live-classes' },

  {
    id: 'tutor', label: 'Tutor Tests', icon: FiCheckSquare, items: [
      { label: 'Tutor Question Bank', path: '/admin/tutor/question-bank' },
      { label: 'Tutor Test Creation', path: '/admin/tutor/create-test' },
      { label: 'Tutor Test Sheets', path: '/admin/tutor/tests' },
      { label: 'Tutor & Students', path: '/admin/tutor/users' },
      { label: 'Tutor Test Results', path: '/admin/tutor/results' },
    ],
  },
  {
    id: 'module', label: 'Module Tests', icon: FiList, items: [
      { label: 'Create Module Test', path: '/admin/tutor/module-tests/create' },
      { label: 'Module Test Sheets', path: '/admin/tutor/module-tests' },
      { label: 'Module Test Results', path: '/admin/tutor/module-tests/results' },
    ],
  },
]

// Every path a TutorAdmin is allowed to open, taken straight from their menu so
// adding a section grants it automatically and removing one revokes it.
const TUTOR_ADMIN_PATHS = TUTOR_SECTIONS.flatMap((s) => [s.path, ...(s.items || []).map((i) => i.path)]).filter(Boolean)
function tutorAdminMayOpen(pathname) {
  if (!pathname) return false
  return TUTOR_ADMIN_PATHS.some((p) => pathname === p || pathname.startsWith(p + '/'))
}

export default function AdminLayout({ children }) {
  const { user, logout, loading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()
  const [openMenu, setOpenMenu] = useState(null)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dark, setDark] = useState(false)
  const [bugUnread, setBugUnread] = useState(0)

  useEffect(() => {
    if (loading) return
    if (!user || !['Admin', 'TutorAdmin'].includes(user.role)) {
      router.push('/login')
      return
    }
    // A TutorAdmin's menu only ever showed their own screens, but the pages
    // themselves were reachable by typing the URL. The APIs behind them now
    // refuse a TutorAdmin, so the page would load empty rather than leak
    // anything — but an admin screen that half-renders and then fails is a
    // worse answer than not opening it. The allowed paths are read off
    // TUTOR_SECTIONS so this can never drift out of step with the menu.
    if (user.role === 'TutorAdmin' && !tutorAdminMayOpen(pathname)) {
      router.replace(TUTOR_SECTIONS[0]?.path || TUTOR_SECTIONS[0]?.items?.[0]?.path || '/tutor/live-classes')
    }
  }, [user, loading, router, pathname])

  useEffect(() => { setMobileOpen(false); setOpenMenu(null) }, [pathname])

  // Record every admin page visit.
  const lastPath = useRef(null)
  useEffect(() => {
    if (user && pathname && pathname !== lastPath.current) {
      lastPath.current = pathname
      logActivity('page_view', 'Visited ' + prettyPath(pathname), { path: pathname })
    }
  }, [pathname, user])

  // Load saved theme (admin panel only)
  useEffect(() => {
    if (typeof window !== 'undefined' && localStorage.getItem('adminTheme') === 'dark') setDark(true)
  }, [])

  // Poll the unread bug-report count for the nav badge.
  useEffect(() => {
    if (!user || !['Admin', 'TutorAdmin'].includes(user.role)) return
    let alive = true
    const load = async () => {
      try {
        const token = localStorage.getItem('token')
        if (!token) return
        const res = await fetch('/api/bug-reports/unread-count', { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' })
        if (res.ok && alive) { const d = await res.json(); setBugUnread(d.count || 0) }
      } catch { /* ignore */ }
    }
    load()
    const t = setInterval(load, 20000)
    return () => { alive = false; clearInterval(t) }
  }, [user])

  const toggleTheme = () => setDark((d) => {
    const next = !d
    if (typeof window !== 'undefined') localStorage.setItem('adminTheme', next ? 'dark' : 'light')
    return next
  })

  if (loading) return null
  if (!user || !['Admin', 'TutorAdmin'].includes(user.role)) return null

  const sections = user.role === 'TutorAdmin' ? TUTOR_SECTIONS : ADMIN_SECTIONS
  const handleLogout = async () => { await logout(); router.push('/login') }

  const isActive = (sec) => {
    if (sec.path) return pathname === sec.path
    return sec.items?.some((it) => pathname === it.path || pathname.startsWith(it.path + '/'))
  }

  const navBtn = 'flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors'

  return (
    <div className={`app-min min-h-screen bg-[#fafafa] ${dark ? 'admin-dark' : ''}`}>
      {/* ===== Top navbar ===== */}
      <header className="sticky top-0 z-50 border-b border-[#ececee] bg-[#0a0a0b]">
        <div className="mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-4 px-4 lg:px-6">
          {/* Brand */}
          <Link href="/admin/dashboard" className="flex flex-shrink-0 items-center gap-2">
            <span className="text-lg font-extrabold tracking-tight text-[#fafafa]">
              DSAT<span className="text-[#4f46e5]">GURU</span>
            </span>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] ${user.role === 'Admin' ? 'bg-[#4f46e5] text-[#fafafa]' : 'border border-[#ececee]/30 text-[#fafafa]/80'}`}>
              {user.role === 'TutorAdmin' ? 'Tutor Admin' : user.role}
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden flex-1 items-center justify-center gap-1 xl:flex">
            {sections.map((sec) => {
              const active = isActive(sec)
              if (sec.path) {
                return (
                  <Link key={sec.id} href={sec.path} className={`${navBtn} ${active ? 'bg-[#fafafa] text-[#4f46e5]' : 'text-[#fafafa]/70 hover:bg-[#fafafa]/10 hover:text-[#fafafa]'}`}>
                    <sec.icon size={15} /> {sec.label}
                  </Link>
                )
              }
              return (
                <div key={sec.id} className="relative">
                  <button
                    onClick={() => setOpenMenu((m) => (m === sec.id ? null : sec.id))}
                    className={`${navBtn} ${active || openMenu === sec.id ? 'bg-[#fafafa] text-[#4f46e5]' : 'text-[#fafafa]/70 hover:bg-[#fafafa]/10 hover:text-[#fafafa]'}`}
                  >
                    <sec.icon size={15} /> {sec.label}
                    <FiChevronDown size={13} className={`transition-transform ${openMenu === sec.id ? 'rotate-180' : ''}`} />
                    {sec.id === 'more' && bugUnread > 0 && <span className="ml-0.5 h-2 w-2 rounded-full bg-[#4f46e5]" />}
                  </button>
                  {openMenu === sec.id && (
                    <div className={`absolute top-full ${sec.align === 'right' ? 'right-0' : 'left-0'} z-[60] mt-2 w-60 overflow-hidden rounded-xl border border-[#ececee]/20 bg-[#0a0a0b] py-1.5 shadow-[0_30px_60px_-24px_#00000080]`}>
                      {sec.items.map((it) => (
                        <Link
                          key={it.path}
                          href={it.path}
                          onClick={() => setOpenMenu(null)}
                          className={`block px-4 py-2 text-sm transition-colors ${pathname === it.path ? 'bg-[#fafafa] font-semibold text-[#4f46e5]' : 'text-[#fafafa]/70 hover:bg-[#fafafa]/10 hover:text-[#fafafa]'}`}
                        >
                          {it.label}
                          {it.path === '/admin/bug-reports' && bugUnread > 0 && (
                            <span className="ml-2 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#4f46e5] px-1 text-[10px] font-bold text-[#fafafa]">{bugUnread > 99 ? '99+' : bugUnread}</span>
                          )}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </nav>

          {/* Right */}
          <div className="flex flex-shrink-0 items-center gap-3">
            <span className="hidden text-sm text-[#fafafa]/60 sm:block">Hi, <span className="font-semibold text-[#fafafa]">{user.name?.split(' ')[0]}</span></span>
            <button
              onClick={toggleTheme}
              title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label="Toggle theme"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#ececee]/25 text-[#fafafa]/80 transition-colors hover:bg-[#fafafa]/10 hover:text-[#fafafa]"
            >
              {dark ? <FiSun size={18} /> : <FiMoon size={18} />}
            </button>
            <button onClick={handleLogout} className="hidden items-center gap-1.5 rounded-lg border border-[#ececee]/25 px-3 py-2 text-sm font-semibold text-[#fafafa]/80 transition-colors hover:bg-[#4f46e5] hover:text-[#fafafa] sm:flex">
              <FiLogOut size={15} /> Logout
            </button>
            <button onClick={() => setMobileOpen((o) => !o)} className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#ececee]/25 text-[#fafafa]/80 xl:hidden">
              {mobileOpen ? <FiX size={20} /> : <FiMenu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="max-h-[80vh] overflow-y-auto border-t border-[#ececee]/20 bg-[#0a0a0b] px-4 py-4 xl:hidden">
            {sections.map((sec) => (
              <div key={sec.id} className="mb-3">
                {sec.path ? (
                  <Link href={sec.path} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-bold ${isActive(sec) ? 'bg-[#fafafa] text-[#4f46e5]' : 'text-[#fafafa]/85'}`}>
                    <sec.icon size={15} /> {sec.label}
                  </Link>
                ) : (
                  <>
                    <div className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#fafafa]/50">
                      <sec.icon size={13} /> {sec.label}
                    </div>
                    <div className="space-y-0.5">
                      {sec.items.map((it) => (
                        <Link key={it.path} href={it.path} className={`block rounded-lg py-2 pl-9 pr-3 text-sm ${pathname === it.path ? 'bg-[#fafafa] font-semibold text-[#4f46e5]' : 'text-[#fafafa]/70 hover:bg-[#fafafa]/10'}`}>
                          {it.label}
                        </Link>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ))}
            <button onClick={handleLogout} className="mt-2 flex w-full items-center gap-2 rounded-lg border border-[#ececee]/25 px-3 py-2.5 text-sm font-semibold text-[#fafafa]/80">
              <FiLogOut size={15} /> Logout
            </button>
          </div>
        )}
      </header>

      {/* click-outside backdrop for dropdowns */}
      {openMenu && <div className="fixed inset-0 z-40" onClick={() => setOpenMenu(null)} />}

      {/* Content */}
      <main>{children}</main>
    </div>
  )
}
