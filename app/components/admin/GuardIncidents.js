'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  FiShield, FiSearch, FiLoader, FiInbox, FiEdit3, FiMessageSquare, FiMic,
  FiMonitor, FiAlertTriangle, FiCheck, FiRotateCcw, FiEye, FiLayers,
} from 'react-icons/fi'
import { useToast } from '../ui/UIProvider'

/**
 * Why an account was closed, with the evidence that closed it.
 *
 * An account can now be suspended by a machine reading a whiteboard, and the
 * person it happens to will dispute it. This screen exists to answer one
 * question without ambiguity: what exactly did they write, where, and which
 * rule fired.
 *
 * The verbatim text is shown with the matched fragment marked, rather than the
 * fragment alone, because the words around it are usually what separates a
 * real violation from a maths answer that happened to look like one.
 */

const SOURCE_META = {
  whiteboard:  { label: 'Whiteboard',   Icon: FiEdit3 },
  chat:        { label: 'Chat',         Icon: FiMessageSquare },
  speech:      { label: 'Spoken aloud', Icon: FiMic },
  screenshare: { label: 'Screen share', Icon: FiMonitor },
}

const ACTION_META = {
  suspended: { label: 'Suspended',    cls: 'bg-rose-50 text-rose-700' },
  review:    { label: 'Needs review', cls: 'bg-amber-50 text-amber-700' },
  logged:    { label: 'Logged',       cls: 'bg-slate-100 text-slate-600' },
}

const CONFIDENCE_CLS = {
  high:   'bg-rose-50 text-rose-700',
  medium: 'bg-amber-50 text-amber-700',
  low:    'bg-slate-100 text-slate-600',
}

const TABS = [
  { id: 'all',       label: 'All' },
  { id: 'suspended', label: 'Suspended' },
  { id: 'review',    label: 'Needs review' },
  { id: 'logged',    label: 'Logged' },
]

const PAGE = 50

function fmtTime(d) {
  if (!d) return ''
  try {
    return new Date(d).toLocaleString([], {
      day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
    })
  } catch { return '' }
}

/** Split the evidence into plain and matched runs so the hit can be marked. */
function highlight(text, hits) {
  const src = String(text || '')
  const spans = []
  for (const h of hits || []) {
    const needle = String(h?.match || '')
    if (!needle) continue
    const hay = src.toLowerCase()
    const nd = needle.toLowerCase()
    let from = 0
    for (;;) {
      const at = hay.indexOf(nd, from)
      if (at < 0) break
      spans.push([at, at + needle.length])
      from = at + needle.length
    }
  }
  if (!spans.length) return [{ t: src, hit: false }]
  spans.sort((a, b) => a[0] - b[0])
  // Two rules can match overlapping stretches of the same string; drawing both
  // would nest the marks and double the highlight.
  const merged = []
  for (const s of spans) {
    const last = merged[merged.length - 1]
    if (last && s[0] <= last[1]) last[1] = Math.max(last[1], s[1])
    else merged.push([s[0], s[1]])
  }
  const out = []
  let pos = 0
  for (const [a, b] of merged) {
    if (a > pos) out.push({ t: src.slice(pos, a), hit: false })
    out.push({ t: src.slice(a, b), hit: true })
    pos = b
  }
  if (pos < src.length) out.push({ t: src.slice(pos), hit: false })
  return out
}

function Stat({ label, value, tone }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
      <div className={`text-3xl font-semibold ${tone}`}>{value}</div>
      <div className="text-sm text-slate-500 mt-1">{label}</div>
    </div>
  )
}

function Incident({ row, onDecide, busy }) {
  const [note, setNote] = useState('')
  const src = SOURCE_META[row.source] || { label: row.source, Icon: FiAlertTriangle }
  const act = ACTION_META[row.action] || ACTION_META.logged
  const Icon = src.Icon
  const parts = useMemo(() => highlight(row.text, row.hits), [row.text, row.hits])
  const decided = !!row.outcome

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="p-5 sm:p-6">
        {/* who */}
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-slate-900 truncate">{row.userName || 'Unknown user'}</span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">{row.userRole}</span>
            </div>
            <div className="text-sm text-slate-500 truncate">{row.userEmail}</div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${act.cls}`}>{act.label}</span>
            {row.confidence && (
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${CONFIDENCE_CLS[row.confidence] || ''}`}>
                {row.confidence} confidence
              </span>
            )}
          </div>
        </div>

        {/* where */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-4 text-sm text-slate-500">
          <span className="inline-flex items-center gap-1.5 text-slate-700 font-medium">
            <Icon className="w-4 h-4" /> {src.label}
          </span>
          {row.fromOcr && (
            <span className="inline-flex items-center gap-1.5 text-amber-700">
              <FiEye className="w-4 h-4" /> read from a picture
            </span>
          )}
          {row.meetingTitle && <span>{row.meetingTitle}</span>}
          <span>{fmtTime(row.createdAt)}</span>
        </div>

        {/* what was said - the evidence */}
        <div className="mt-4">
          <div className="text-xs uppercase tracking-wide text-slate-400 mb-1.5">
            {row.fromOcr ? 'What the reader saw, verbatim' : 'What was sent, verbatim'}
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 font-mono text-sm text-slate-800 break-words whitespace-pre-wrap">
            {parts.map((p, i) => (p.hit
              ? <mark key={i} className="bg-rose-50 text-rose-700 rounded px-0.5 font-semibold">{p.t}</mark>
              : <span key={i}>{p.t}</span>))}
          </div>
        </div>

        {/* a number written one digit at a time */}
        {row.assembled ? (
          <div className="mt-3 bg-amber-50 border border-slate-200 rounded-xl p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700">
              <FiLayers className="w-4 h-4" />
              Built up across {row.assembledFrom} separate frames
            </div>
            <div className="font-mono text-sm text-slate-800 mt-1.5 break-words">{row.assembled}</div>
            <div className="text-xs text-slate-500 mt-1.5">
              Each piece was wiped before the next was written, so this was never on the board at once.
            </div>
          </div>
        ) : null}

        {/* which rules fired */}
        {row.hits && row.hits.length ? (
          <div className="flex flex-wrap gap-2 mt-3">
            {row.hits.map((h, i) => (
              <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700">
                {h.kind}: <span className="font-mono">{h.match}</span>
              </span>
            ))}
          </div>
        ) : null}

        {/* the account as it stands now, which is what staff act on */}
        <div className="mt-4 text-sm">
          {row.accountActive === false && <span className="text-rose-700 font-medium">Account is closed right now</span>}
          {row.accountActive === true && <span className="text-emerald-700 font-medium">Account is open right now</span>}
          {row.accountActive === null && <span className="text-slate-400">Account no longer exists</span>}
          {row.action === 'suspended' && !row.removedFromRoom ? (
            <span className="text-slate-500"> &middot; could not be removed from the room automatically</span>
          ) : null}
        </div>
      </div>

      {/* decision */}
      <div className="border-t border-slate-100 bg-slate-50 px-5 sm:px-6 py-4">
        {decided ? (
          <div className="text-sm">
            <span className={`font-semibold ${row.outcome === 'upheld' ? 'text-rose-700' : 'text-emerald-700'}`}>
              {row.outcome === 'upheld' ? 'Upheld' : 'Overturned, account reopened'}
            </span>
            <span className="text-slate-500"> &middot; {fmtTime(row.reviewedAt)}</span>
            {row.note ? <div className="text-slate-600 mt-1">{row.note}</div> : null}
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Why (optional, kept on the record)"
              className="flex-1 min-w-0 px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400"
            />
            <div className="flex gap-2 shrink-0">
              <button
                type="button"
                disabled={busy}
                onClick={() => onDecide(row._id, 'overturned', note)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-700 disabled:opacity-50"
              >
                <FiRotateCcw className="w-4 h-4" /> Overturn and reopen
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => onDecide(row._id, 'upheld', note)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
              >
                <FiCheck className="w-4 h-4" /> Uphold
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function GuardIncidents() {
  const toast = useToast()
  const [rows, setRows] = useState([])
  const [counts, setCounts] = useState({})
  const [total, setTotal] = useState(0)
  const [skip, setSkip] = useState(0)
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)

  // Typing should not fire a request per keystroke.
  useEffect(() => {
    const t = setTimeout(() => { setQuery(search.trim()); setSkip(0) }, 350)
    return () => clearTimeout(t)
  }, [search])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
      const url = `/api/admin/guard-incidents?action=${tab}&skip=${skip}`
        + (query ? `&q=${encodeURIComponent(query)}` : '')
      const res = await fetch(url, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        cache: 'no-store',
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) { toast.error(data.error || 'Could not load the incidents.'); return }
      setRows(data.incidents || [])
      setCounts(data.counts || {})
      setTotal(data.total || 0)
    } catch {
      toast.error('Could not reach the server.')
    } finally {
      setLoading(false)
    }
  }, [tab, skip, query, toast])

  useEffect(() => { load() }, [load])

  const decide = async (id, outcome, note) => {
    setBusy(true)
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
      const res = await fetch('/api/admin/guard-incidents', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ id, outcome, note }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) { toast.error(data.error || 'Could not save that.'); return }
      toast.success(outcome === 'overturned' ? 'Account reopened.' : 'Recorded as upheld.')
      load()
    } catch {
      toast.error('Could not reach the server.')
    } finally {
      setBusy(false)
    }
  }

  const pages = Math.max(1, Math.ceil(total / PAGE))
  const page = Math.floor(skip / PAGE) + 1

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-rose-50 text-rose-700 grid place-items-center">
            <FiShield className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Class Guard</h1>
            <p className="text-slate-500 text-sm">Contact details shared in a live class, and what was done about it.</p>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          <Stat label="Suspended"    value={counts.suspended || 0} tone="text-rose-700" />
          <Stat label="Needs review" value={counts.review || 0}    tone="text-amber-700" />
          <Stat label="Logged only"  value={counts.logged || 0}    tone="text-slate-700" />
          <Stat
            label="Total"
            value={(counts.suspended || 0) + (counts.review || 0) + (counts.logged || 0)}
            tone="text-slate-900"
          />
        </div>

        <div className="flex flex-col lg:flex-row gap-3 mt-6">
          <div className="flex gap-1.5 bg-white rounded-xl border border-slate-200 p-1.5 shadow-sm overflow-x-auto">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => { setTab(t.id); setSkip(0) }}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition ${
                  tab === t.id ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="relative flex-1">
            <FiSearch className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, class or what was written..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-800 placeholder:text-slate-400 shadow-sm"
            />
          </div>
        </div>

        <div className="mt-6 space-y-4">
          {loading ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm py-16 grid place-items-center text-slate-400">
              <FiLoader className="w-6 h-6 animate-spin" />
            </div>
          ) : null}

          {!loading && !rows.length ? (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm py-16 grid place-items-center text-center px-6">
              <FiInbox className="w-8 h-8 text-slate-300" />
              <p className="text-slate-700 font-medium mt-3">Nothing here</p>
              <p className="text-slate-500 text-sm mt-1">
                {query || tab !== 'all'
                  ? 'No incident matches that.'
                  : 'No one has tried to pass contact details in a class.'}
              </p>
            </div>
          ) : null}

          {!loading && rows.map((row) => (
            <Incident key={row._id} row={row} onDecide={decide} busy={busy} />
          ))}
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
      </div>
    </div>
  )
}
