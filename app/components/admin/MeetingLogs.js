'use client'

import { useCallback, useEffect, useState } from 'react'
import {
  FiActivity, FiSearch, FiLoader, FiInbox, FiArrowLeft, FiMousePointer, FiType,
  FiMic, FiMicOff, FiVideo, FiMonitor, FiEdit3, FiMessageSquare, FiEye, FiEyeOff,
  FiLogIn, FiLogOut, FiShield, FiClock, FiUser, FiChevronRight, FiLayers,
} from 'react-icons/fi'
import { useToast } from '../ui/UIProvider'

/**
 * What each person did in a live class, key by key.
 *
 * Three levels, because the question narrows as you go and the data gets very
 * much bigger: everyone who has been in a class, then one person's sessions,
 * then one session's events. A single session can hold twenty thousand events,
 * so they are only ever fetched for the one that was opened.
 *
 * The people level exists because a flat session list did not work as a
 * landing page - one tutor running seven classes filled the screen with seven
 * identical names and pushed everybody else out of sight.
 */

const KIND_META = {
  click: { label: 'Clicks',       Icon: FiMousePointer, cls: 'text-slate-600' },
  key:   { label: 'Keys',         Icon: FiType,         cls: 'text-indigo-600' },
  mic:   { label: 'Microphone',   Icon: FiMic,          cls: 'text-emerald-600' },
  cam:   { label: 'Camera',       Icon: FiVideo,        cls: 'text-emerald-600' },
  share: { label: 'Screen share', Icon: FiMonitor,      cls: 'text-blue-600' },
  board: { label: 'Whiteboard',   Icon: FiEdit3,        cls: 'text-blue-600' },
  chat:  { label: 'Chat',         Icon: FiMessageSquare, cls: 'text-blue-600' },
  tab:   { label: 'Tab',          Icon: FiEye,          cls: 'text-amber-600' },
  join:  { label: 'Join',         Icon: FiLogIn,        cls: 'text-emerald-600' },
  leave: { label: 'Leave',        Icon: FiLogOut,       cls: 'text-rose-600' },
  speech:{ label: 'Voice',        Icon: FiMic,          cls: 'text-violet-600' },
  guard: { label: 'Guard',        Icon: FiShield,       cls: 'text-rose-600' },
}

const PAGE = 40

function fmtTime(d) {
  if (!d) return ''
  try {
    return new Date(d).toLocaleString([], {
      day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit',
    })
  } catch { return '' }
}

/** Milliseconds from the start of the session, as mm:ss. */
function offset(ms) {
  const s = Math.max(0, Math.floor((ms || 0) / 1000))
  const m = Math.floor(s / 60)
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

/**
 * When a session really stopped.
 *
 * `endedAt` is only set when someone leaves properly - clicking Leave, or
 * closing the tab, which fires one last send. A crash, a killed browser or a
 * laptop going to sleep sends nothing, and the row would otherwise read as
 * still running for ever, with a duration that grows by the day.
 *
 * So silence counts. No event for a few minutes and the session is treated as
 * over at its last event, and said to have ended without a clean exit - which
 * is itself worth seeing.
 */
const STALE_MS = 3 * 60 * 1000

function sessionEnd(r) {
  if (r?.endedAt) return { at: r.endedAt, live: false, clean: true }
  const last = r?.lastAt ? new Date(r.lastAt).getTime() : 0
  if (last && Date.now() - last > STALE_MS) return { at: r.lastAt, live: false, clean: false }
  return { at: null, live: true, clean: true }
}

function duration(a, b) {
  if (!a) return ''
  const end = b ? new Date(b).getTime() : Date.now()
  const mins = Math.max(0, Math.round((end - new Date(a).getTime()) / 60000))
  return mins < 60 ? `${mins} min` : `${Math.floor(mins / 60)}h ${mins % 60}m`
}

/** "24 min", with how it finished. */
function Spell({ row }) {
  const end = sessionEnd(row)
  return (
    <>
      {duration(row.startedAt, end.at)}
      {end.live ? <span className="text-emerald-600"> &middot; in the class now</span> : null}
      {!end.live && !end.clean ? (
        <span className="text-amber-600" title="No leave event arrived - the tab was closed abruptly, crashed, or the machine slept">
          {' '}&middot; no clean exit
        </span>
      ) : null}
    </>
  )
}

function Badges({ role, host, verified }) {
  return (
    <>
      {role ? <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">{role}</span> : null}
      {host ? <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">Host</span> : null}
      {verified === false ? (
        <span className="text-xs px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">guest, name not checked</span>
      ) : null}
    </>
  )
}

const authHeaders = () => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
  return token ? { Authorization: `Bearer ${token}` } : {}
}

function Empty({ icon: Icon, title, hint }) {
  return (
    <div className="py-16 grid place-items-center text-center px-6">
      <Icon className="w-8 h-8 text-slate-300" />
      <p className="text-slate-700 font-medium mt-3">{title}</p>
      <p className="text-slate-500 text-sm mt-1">{hint}</p>
    </div>
  )
}

function Loading() {
  return (
    <div className="py-16 grid place-items-center text-slate-400">
      <FiLoader className="w-6 h-6 animate-spin" />
    </div>
  )
}

/* ── level 3: one session's timeline ────────────────────────────────────── */

function Timeline({ id }) {
  const toast = useToast()
  const [data, setData] = useState(null)
  const [byKind, setByKind] = useState({})
  const [kind, setKind] = useState('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let dead = false
    setLoading(true)
    fetch(`/api/admin/meeting-logs?id=${encodeURIComponent(id)}&kind=${kind}`, {
      headers: authHeaders(), cache: 'no-store',
    })
      .then((r) => r.json())
      .then((d) => {
        if (dead) return
        if (d.error) { toast.error(d.error); return }
        setData(d.session)
        setByKind(d.byKind || {})
      })
      .catch(() => { if (!dead) toast.error('Could not load that session.') })
      .finally(() => { if (!dead) setLoading(false) })
    return () => { dead = true }
  }, [id, kind, toast])

  const kinds = ['all', ...Object.keys(byKind).sort((a, b) => byKind[b] - byKind[a])]

  return (
    <div>
      {data ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-semibold text-slate-900">{data.userName || 'Unknown'}</span>
                <Badges role={data.userRole} host={data.isHost} verified={data.verified} />
              </div>
              <div className="text-sm text-slate-500">{data.userEmail}</div>
            </div>
            <div className="text-sm text-slate-500 text-right">
              <div className="text-slate-700 font-medium">{data.meetingTitle || data.roomName}</div>
              <div>{fmtTime(data.startedAt)} &middot; <Spell row={data} /></div>
              <div>{data.eventCount} events</div>
            </div>
          </div>

          <div className="flex gap-1.5 mt-5 flex-wrap">
            {kinds.map((k) => {
              const m = KIND_META[k]
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setKind(k)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                    kind === k ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {k === 'all' ? `Everything (${data.eventCount})` : `${m ? m.label : k} (${byKind[k]})`}
                </button>
              )
            })}
          </div>
        </div>
      ) : null}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm mt-4 overflow-hidden">
        {loading ? <Loading /> : null}
        {!loading && data && !data.events?.length ? (
          <div className="py-16 grid place-items-center text-slate-500 text-sm">Nothing of that kind.</div>
        ) : null}
        {!loading && data?.events?.length ? (
          <ul className="divide-slate-100 divide-y">
            {data.events.map((e, i) => {
              const m = KIND_META[e.k] || { Icon: FiActivity, cls: 'text-slate-600', label: e.k }
              const Icon = m.Icon
              const SpecialIcon = e.k === 'tab' && /left/.test(e.d) ? FiEyeOff
                : e.k === 'mic' && /mut/.test(e.d) ? FiMicOff : Icon
              return (
                <li key={i} className="flex items-start gap-3 px-5 py-2 hover:bg-slate-50">
                  <span className="font-mono text-xs text-slate-400 w-12 shrink-0 pt-0.5">{offset(e.t)}</span>
                  <SpecialIcon className={`w-4 h-4 shrink-0 mt-0.5 ${m.cls}`} />
                  <span className="text-xs text-slate-400 w-20 shrink-0 pt-0.5">{m.label}</span>
                  <span className="text-sm text-slate-800 break-words min-w-0 font-mono">{e.d}</span>
                </li>
              )
            })}
          </ul>
        ) : null}
      </div>
    </div>
  )
}

/* ── level 2: one person's sessions ─────────────────────────────────────── */

function Sessions({ person, onOpen }) {
  const toast = useToast()
  const [rows, setRows] = useState([])
  const [total, setTotal] = useState(0)
  const [skip, setSkip] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let dead = false
    setLoading(true)
    fetch(`/api/admin/meeting-logs?person=${encodeURIComponent(person.key)}&skip=${skip}`, {
      headers: authHeaders(), cache: 'no-store',
    })
      .then((r) => r.json())
      .then((d) => {
        if (dead) return
        if (d.error) { toast.error(d.error); return }
        setRows(d.sessions || [])
        setTotal(d.total || 0)
      })
      .catch(() => { if (!dead) toast.error('Could not load those sessions.') })
      .finally(() => { if (!dead) setLoading(false) })
    return () => { dead = true }
  }, [person.key, skip, toast])

  const pages = Math.max(1, Math.ceil(total / PAGE))
  const page = Math.floor(skip / PAGE) + 1

  return (
    <>
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? <Loading /> : null}
        {!loading && !rows.length ? (
          <Empty icon={FiInbox} title="No sessions" hint="This person has not been in a class yet." />
        ) : null}
        {!loading && rows.length ? (
          <ul className="divide-slate-100 divide-y">
            {rows.map((r) => (
              <li key={r._id}>
                <button
                  type="button"
                  onClick={() => onOpen(r._id)}
                  className="w-full text-left px-5 py-4 hover:bg-slate-50 flex flex-wrap items-center gap-x-4 gap-y-2"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-slate-900 truncate">
                      {r.meetingTitle || r.roomName}
                    </span>
                    <span className="block text-sm text-slate-500">{fmtTime(r.startedAt)}</span>
                  </span>
                  <span className="text-sm text-slate-500 flex items-center gap-1.5 shrink-0">
                    <FiClock className="w-4 h-4" /> <Spell row={r} />
                  </span>
                  <span className="text-sm text-slate-500 shrink-0 w-28 text-right">{r.eventCount} events</span>
                  <FiChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {!loading && total > PAGE ? (
        <div className="flex items-center justify-between mt-6 text-sm">
          <button
            type="button"
            disabled={skip === 0}
            onClick={() => setSkip(Math.max(0, skip - PAGE))}
            className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-slate-500">Page {page} of {pages}</span>
          <button
            type="button"
            disabled={page >= pages}
            onClick={() => setSkip(skip + PAGE)}
            className="px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      ) : null}
    </>
  )
}

/* ── level 1: everyone ──────────────────────────────────────────────────── */

export default function MeetingLogs() {
  const toast = useToast()
  const [people, setPeople] = useState([])
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [person, setPerson] = useState(null)
  const [openId, setOpenId] = useState(null)

  // Typing should not fire a request per keystroke.
  useEffect(() => {
    const t = setTimeout(() => setQuery(search.trim()), 350)
    return () => clearTimeout(t)
  }, [search])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const url = '/api/admin/meeting-logs' + (query ? `?q=${encodeURIComponent(query)}` : '')
      const res = await fetch(url, { headers: authHeaders(), cache: 'no-store' })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) { toast.error(data.error || 'Could not load the logs.'); return }
      setPeople(data.people || [])
    } catch {
      toast.error('Could not reach the server.')
    } finally {
      setLoading(false)
    }
  }, [query, toast])

  // Only reload the people list while it is the thing on screen.
  useEffect(() => { if (!person) load() }, [load, person])

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-700 grid place-items-center">
            <FiActivity className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Class Activity Log</h1>
            <p className="text-slate-500 text-sm">Every click and key press, per person, per class.</p>
          </div>
        </div>

        {/* where you are, and the way back */}
        {person ? (
          <div className="flex flex-wrap items-center gap-2 mt-6 text-sm">
            <button
              type="button"
              onClick={() => { setPerson(null); setOpenId(null) }}
              className="inline-flex items-center gap-1.5 text-slate-600 hover:text-slate-900"
            >
              <FiArrowLeft className="w-4 h-4" /> Everyone
            </button>
            <FiChevronRight className="w-4 h-4 text-slate-300" />
            {openId ? (
              <>
                <button
                  type="button"
                  onClick={() => setOpenId(null)}
                  className="text-slate-600 hover:text-slate-900"
                >
                  {person.userName || 'Unknown'}
                </button>
                <FiChevronRight className="w-4 h-4 text-slate-300" />
                <span className="text-slate-900 font-medium">this session</span>
              </>
            ) : (
              <span className="text-slate-900 font-medium">
                {person.userName || 'Unknown'} &middot; {person.sessions} session{person.sessions === 1 ? '' : 's'}
              </span>
            )}
          </div>
        ) : null}

        <div className="mt-6">
          {openId ? (
            <Timeline id={openId} />
          ) : person ? (
            <Sessions person={person} onOpen={setOpenId} />
          ) : (
            <>
              <div className="relative">
                <FiSearch className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name, email, class or room..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 shadow-sm"
                />
              </div>

              <div className="mt-6 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                {loading ? <Loading /> : null}
                {!loading && !people.length ? (
                  <Empty
                    icon={FiInbox}
                    title={query ? 'Nobody matches that' : 'No sessions yet'}
                    hint={query
                      ? 'Try a different name, email or class.'
                      : 'A person appears here as soon as they join a class.'}
                  />
                ) : null}
                {!loading && people.length ? (
                  <ul className="divide-slate-100 divide-y">
                    {people.map((p) => (
                      <li key={p.key}>
                        <button
                          type="button"
                          onClick={() => { setPerson(p); setOpenId(null) }}
                          className="w-full text-left px-5 py-4 hover:bg-slate-50 flex flex-wrap items-center gap-x-4 gap-y-2"
                        >
                          <span className="w-9 h-9 rounded-full bg-slate-100 text-slate-600 grid place-items-center shrink-0">
                            <FiUser className="w-4 h-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-2 flex-wrap">
                              <span className="font-medium text-slate-900">{p.userName || 'Unknown'}</span>
                              <Badges role={p.userRole} host={p.everHost} verified={p.verified} />
                            </span>
                            <span className="block text-sm text-slate-500 truncate">{p.userEmail}</span>
                          </span>
                          <span className="text-sm text-slate-500 flex items-center gap-1.5 shrink-0">
                            <FiLayers className="w-4 h-4" />
                            {p.sessions} class{p.sessions === 1 ? '' : 'es'}
                          </span>
                          <span className="text-sm text-slate-500 shrink-0 w-28 text-right">{p.events} events</span>
                          <span className="text-sm text-slate-400 shrink-0 w-32 text-right">{fmtTime(p.lastAt)}</span>
                          <FiChevronRight className="w-4 h-4 text-slate-300 shrink-0" />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
