import { NextResponse } from 'next/server'
import { connectDB } from '../../../../lib/db'
import { requireRole } from '../../../../lib/auth'
import { ADMIN_ROLES } from '../../../../lib/constants/roles'
import MeetingLog from '../../../../lib/models/MeetingLog'

/**
 * Reading a class back.
 *
 * Three shapes, because they answer three questions and their sizes are
 * nothing alike:
 *
 *   (default)   who has been in classes at all - one row per PERSON
 *   ?person=    that person's sessions, one row each
 *   ?id=        one session's timeline, events and all
 *
 * The people list exists because the session list did not scale as a landing
 * page: one tutor running seven classes filled the screen with seven identical
 * names and no way to see anyone else. The events are only ever loaded for the
 * one session that was opened - a single row can hold twenty thousand.
 *
 * Admin only, like the guard incidents: this holds every key a tutor pressed,
 * and teaching staff are who it watches.
 */

export const dynamic = 'force-dynamic'

const PAGE = 40

/** A person's stable handle. Guests have no account, so they go by name. */
const keyOf = (userId, userName) => (userId ? String(userId) : `guest:${userName || 'unknown'}`)

function searchFilter(q) {
  if (!q) return null
  const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
  return { $or: [{ userName: rx }, { userEmail: rx }, { roomName: rx }, { meetingTitle: rx }] }
}

export async function GET(request) {
  try {
    const auth = requireRole(request, ADMIN_ROLES)
    if (auth.error) return auth.error

    await connectDB()
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    const person = searchParams.get('person')
    const q = (searchParams.get('q') || '').trim()
    const skip = Math.max(0, parseInt(searchParams.get('skip') || '0', 10) || 0)

    // ── one session, with its events ──
    if (id) {
      const kind = searchParams.get('kind') || 'all'
      const doc = await MeetingLog.findById(id).lean()
      if (!doc) return NextResponse.json({ error: 'No such session.' }, { status: 404 })
      const events = kind === 'all' ? doc.events : (doc.events || []).filter((e) => e.k === kind)
      // What each kind would cost to show, so the screen can offer the filter
      // without a second request.
      const byKind = {}
      for (const e of doc.events || []) byKind[e.k] = (byKind[e.k] || 0) + 1
      return NextResponse.json({ success: true, session: { ...doc, events }, byKind })
    }

    // ── one person's sessions ──
    if (person) {
      const query = person.startsWith('guest:')
        ? { userId: null, userName: person.slice(6) }
        : { userId: person }

      const [rows, total] = await Promise.all([
        MeetingLog.find(query)
          // events excluded on purpose - see the note above
          .select('-events')
          .sort({ startedAt: -1 })
          .skip(skip)
          .limit(PAGE)
          .lean(),
        MeetingLog.countDocuments(query),
      ])
      return NextResponse.json({ success: true, total, skip, pageSize: PAGE, sessions: rows })
    }

    // ── everyone ──
    const match = searchFilter(q)
    const people = await MeetingLog.aggregate([
      ...(match ? [{ $match: match }] : []),
      {
        $group: {
          // Guests have no id, so they are grouped by the name they gave -
          // which is not an identity, and the screen says so.
          _id: { userId: '$userId', userName: '$userName' },
          userEmail: { $first: '$userEmail' },
          userRole: { $first: '$userRole' },
          verified: { $first: '$verified' },
          everHost: { $max: '$isHost' },
          sessions: { $sum: 1 },
          events: { $sum: '$eventCount' },
          lastAt: { $max: '$lastAt' },
          firstAt: { $min: '$startedAt' },
        },
      },
      { $sort: { lastAt: -1 } },
      { $limit: 200 },
    ])

    return NextResponse.json({
      success: true,
      people: people.map((p) => ({
        key: keyOf(p._id.userId, p._id.userName),
        userName: p._id.userName,
        userEmail: p.userEmail,
        userRole: p.userRole,
        verified: p.verified,
        everHost: p.everHost,
        sessions: p.sessions,
        events: p.events,
        lastAt: p.lastAt,
        firstAt: p.firstAt,
      })),
    })
  } catch (e) {
    console.error('GET /api/admin/meeting-logs', e?.message)
    return NextResponse.json({ error: 'Could not load the logs.' }, { status: 500 })
  }
}
