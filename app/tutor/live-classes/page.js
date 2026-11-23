'use client'
import { useState, useEffect, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { FiVideo, FiPlus, FiTrash2, FiSave, FiCopy, FiLink, FiArrowLeft, FiChevronRight, FiCalendar } from 'react-icons/fi'
import { meetingState, meetingRoom } from '../../../lib/meetingStatus'

const LiveKitMeeting = dynamic(() => import('../../components/LiveKitMeeting'), { ssr: false })

/*
 * Live classes for teaching staff.
 *
 * Two steps: pick a course, then work on that course's classes. The first
 * version put every course in a <select> and the classes underneath, which
 * meant the page opened on whichever course happened to be first and gave no
 * sense of where the classes actually were. A list that says how many classes
 * each course has, and which one is live, answers that before you click.
 *
 * Admins do the same thing inside /admin/manage-courses, which is the whole
 * course editor. This talks to /api/tutor/meetings, which will only ever write
 * the `meetings` field — a tutor gets the class, not the pricing.
 */

const blankMeeting = () => ({
  title: '',
  scheduledAt: '',
  roomName: '',
  link: '',
  guestAccess: { enabled: false },
})

// <input type="datetime-local"> wants local time with no zone, which is not
// what toISOString gives.
const toLocalInput = (v) => {
  if (!v) return ''
  const d = new Date(v)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const prettyDate = (v) => {
  if (!v) return 'No date set'
  const d = new Date(v)
  if (Number.isNaN(d.getTime())) return 'No date set'
  return d.toLocaleString([], { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
}

export default function TutorLiveClassesPage() {
  const [courses, setCourses] = useState([])
  const [courseId, setCourseId] = useState(null)   // null = the course list
  const [meetings, setMeetings] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [active, setActive] = useState(null)

  const authHeaders = useCallback(() => {
    const t = typeof window !== 'undefined' ? localStorage.getItem('token') : null
    return { 'Content-Type': 'application/json', ...(t ? { Authorization: `Bearer ${t}` } : {}) }
  }, [])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const res = await fetch('/api/tutor/meetings', { headers: authHeaders() })
        const data = await res.json().catch(() => ({}))
        if (cancelled) return
        if (!res.ok) throw new Error(data?.error || 'Could not load your classes.')
        setCourses(data.courses || [])
      } catch (e) {
        if (!cancelled) setError(e.message)
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => { cancelled = true }
  }, [authHeaders])

  const openCourse = (c) => {
    setCourseId(String(c._id))
    setMeetings(c.meetings || [])
    setError(''); setNotice('')
  }

  const backToCourses = () => {
    setCourseId(null)
    setMeetings([])
    setError(''); setNotice('')
  }

  const patch = (i, changes) =>
    setMeetings((prev) => prev.map((m, idx) => (idx === i ? { ...m, ...changes } : m)))

  // One string for both fields. Two different names meant a transcript was
  // filed under a room the host was never in.
  const generateRoom = (i) => {
    const room = `DSATGuru-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    patch(i, { roomName: room, link: room })
  }

  const save = async () => {
    setSaving(true); setError(''); setNotice('')
    try {
      const res = await fetch('/api/tutor/meetings', {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({ courseId, meetings }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error || 'Could not save.')
      setMeetings(data.course?.meetings || [])
      setCourses((prev) => prev.map((c) => (String(c._id) === String(courseId) ? data.course : c)))
      setNotice('Saved.')
    } catch (e) {
      setError(e.message)
    } finally {
      setSaving(false)
    }
  }

  const copyLink = async (room) => {
    const url = `${window.location.origin}/join/${room}`
    try {
      await navigator.clipboard.writeText(url)
      setNotice('Student link copied.')
    } catch {
      setNotice(url)
    }
  }

  if (active) {
    return (
      <LiveKitMeeting
        roomName={meetingRoom(active)}
        meetingTitle={active.title}
        meeting={active}
        isAdmin
        onClose={() => setActive(null)}
      />
    )
  }

  const course = courses.find((c) => String(c._id) === String(courseId))

  const banner = (
    <>
      {error && <p className="mb-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}
      {notice && <p className="mb-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{notice}</p>}
    </>
  )

  // ── Step 1 · pick a course ───────────────────────────────────────────────
  if (!courseId) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 lg:px-6">
        <h1 className="flex items-center gap-2.5 text-2xl font-bold text-slate-900">
          <FiVideo /> Live Classes
        </h1>
        <p className="mb-8 mt-1 text-sm text-slate-600">Choose a course to see and schedule its classes.</p>

        {banner}

        {loading ? (
          <p className="text-sm text-slate-500">Loading…</p>
        ) : courses.length === 0 ? (
          <p className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            There are no courses yet. An admin creates those.
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {courses.map((c) => {
              const list = c.meetings || []
              const live = list.filter((m) => meetingState(m).state === 'live').length
              const next = list
                .filter((m) => m.scheduledAt && new Date(m.scheduledAt) > new Date())
                .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))[0]
              return (
                <li key={c._id}>
                  <button
                    onClick={() => openCourse(c)}
                    className="group flex w-full items-center gap-4 rounded-xl border border-slate-200 bg-white px-5 py-4 text-left transition-colors hover:border-indigo-300 hover:bg-indigo-50/40"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-slate-900">{c.title}</p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                        <span>{list.length} {list.length === 1 ? 'class' : 'classes'}</span>
                        {live > 0 && (
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> {live} live now
                          </span>
                        )}
                        {next && (
                          <span className="inline-flex items-center gap-1">
                            <FiCalendar size={11} /> next {prettyDate(next.scheduledAt)}
                          </span>
                        )}
                      </p>
                    </div>
                    <FiChevronRight className="flex-shrink-0 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-600" />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    )
  }

  // ── Step 2 · that course's classes ───────────────────────────────────────
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 lg:px-6">
      <button
        onClick={backToCourses}
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700"
      >
        <FiArrowLeft size={15} /> All courses
      </button>

      <div className="mb-8 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-bold text-slate-900">{course?.title}</h1>
          <p className="mt-1 text-sm text-slate-600">Create a class, generate its room, and send students the link.</p>
        </div>
        <button
          onClick={save}
          disabled={saving}
          className="inline-flex flex-shrink-0 items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          <FiSave size={15} /> {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>

      {banner}

      <div className="grid gap-4 xl:grid-cols-2">
        {meetings.length === 0 && (
          <p className="rounded-xl border border-dashed border-slate-200 p-10 text-center text-sm text-slate-500">
            No classes on this course yet.
          </p>
        )}

        {meetings.map((m, i) => {
          const room = meetingRoom(m)
          const state = meetingState(m)
          return (
            <div key={m._id || i} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <input
                value={m.title || ''}
                onChange={(e) => patch(i, { title: e.target.value })}
                placeholder="Class title"
                className="mb-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium"
              />

              <input
                type="datetime-local"
                value={toLocalInput(m.scheduledAt)}
                onChange={(e) => patch(i, { scheduledAt: e.target.value })}
                className="mb-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <p className="mb-3 text-xs text-slate-500">
                Students can join from 15 min before the start until 30 min after it ends.
              </p>

              <div className="mb-3 flex flex-wrap items-center gap-2">
                <input
                  value={room}
                  onChange={(e) => patch(i, { roomName: e.target.value, link: e.target.value })}
                  placeholder="Room"
                  className="min-w-[13rem] flex-1 rounded-lg border border-slate-300 px-3 py-2 font-mono text-xs"
                />
                <button
                  onClick={() => generateRoom(i)}
                  className="rounded-lg bg-violet-50 px-3 py-2 text-sm text-violet-700 hover:bg-violet-100"
                >
                  Generate Room
                </button>
                {room && (
                  <>
                    <button
                      onClick={() => setActive(m)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700 hover:bg-emerald-100"
                    >
                      <FiVideo size={14} /> Join
                    </button>
                    <button
                      onClick={() => copyLink(room)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <FiCopy size={14} /> Copy link
                    </button>
                  </>
                )}
              </div>

              {room && (
                <p className="mb-3 flex items-center gap-1.5 break-all rounded-lg bg-slate-50 px-3 py-2 font-mono text-[11px] text-slate-600">
                  <FiLink size={12} className="flex-shrink-0" />
                  {typeof window !== 'undefined' ? `${window.location.origin}/join/${room}` : `/join/${room}`}
                </p>
              )}

              <label className="mb-3 flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={!!m.guestAccess?.enabled}
                  onChange={(e) => patch(i, { guestAccess: { ...(m.guestAccess || {}), enabled: e.target.checked } })}
                />
                Allow guests (no account) — demo / trial / parents
              </label>

              <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <span className="text-xs font-medium text-slate-500">{state.label}</span>
                <button
                  onClick={() => setMeetings((prev) => prev.filter((_, idx) => idx !== i))}
                  className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                >
                  <FiTrash2 size={13} /> Remove
                </button>
              </div>
            </div>
          )
        })}

        <button
          onClick={() => setMeetings((prev) => [...prev, blankMeeting()])}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 py-3 text-sm font-semibold text-slate-600 hover:border-indigo-300 hover:text-indigo-700"
        >
          <FiPlus size={15} /> Add Meeting
        </button>
      </div>
    </div>
  )
}
