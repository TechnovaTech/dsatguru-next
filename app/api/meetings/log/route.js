import { NextResponse } from 'next/server'
import { connectDB } from '../../../../lib/db'
import { verifyToken, getTokenFromRequest } from '../../../../lib/auth'
import { rateLimit, clientIp } from '../../../../lib/rateLimit'
import MeetingLog, { MAX_EVENTS_PER_SESSION } from '../../../../lib/models/MeetingLog'
import User from '../../../../lib/models/User'

/**
 * Where a live class's audit trail arrives.
 *
 * The client batches; this appends. One document per person per page load, so
 * an append is a single `$push` with no read first - which matters, because
 * every participant in every class is sending one of these every few seconds.
 *
 * Guests have no account. They are recorded with `verified: false` and the
 * name they typed on the way in, because a name nobody checked must not read
 * back as an identity. Their batches are capped by IP instead of by user.
 */

export const dynamic = 'force-dynamic'

const MAX_BATCH = 500
const KINDS = new Set([
  'click', 'key', 'mic', 'cam', 'share', 'board', 'chat', 'tab', 'join', 'leave', 'guard',
  'speech',
])

export async function POST(request) {
  try {
    const decoded = verifyToken(getTokenFromRequest(request))
    const ip = clientIp(request)

    const body = await request.json().catch(() => ({}))
    const roomName = String(body?.roomName || '').slice(0, 200)
    const sessionId = String(body?.sessionId || '').slice(0, 64)
    const raw = Array.isArray(body?.events) ? body.events : []

    if (!roomName || !sessionId) {
      return NextResponse.json({ ok: false }, { status: 400 })
    }

    // A batch every five seconds is 12 a minute. This leaves room for retries
    // and a busy room without letting a scripted client flood the collection.
    const who = decoded ? `u:${decoded.userId || decoded.id}` : `ip:${ip}`
    const rl = rateLimit(`mlog:${who}:${roomName}`, { max: 90, windowMs: 60000 })
    if (!rl.ok) return NextResponse.json({ ok: true, skipped: true })

    const events = raw.slice(0, MAX_BATCH).map((e) => ({
      t: Number.isFinite(Number(e?.t)) ? Math.max(0, Math.round(Number(e.t))) : 0,
      k: KINDS.has(e?.k) ? e.k : 'click',
      d: String(e?.d == null ? '' : e.d).slice(0, 120),
    }))
    if (!events.length && !body?.final) return NextResponse.json({ ok: true })

    await connectDB()

    const userId = decoded ? String(decoded.userId || decoded.id || '') : ''
    // Looked up rather than taken from the token so the log carries the name
    // and role as they are now, not as they were when the token was signed.
    const user = userId ? await User.findById(userId).select('name email role').lean() : null

    const now = new Date()
    const startedAt = Number(body?.startedAt)
    const update = {
      $setOnInsert: {
        roomName,
        meetingTitle: String(body?.meetingTitle || '').slice(0, 200),
        userId: userId || null,
        userName: user?.name || String(body?.name || '').slice(0, 120),
        userEmail: user?.email || '',
        userRole: user?.role || '',
        verified: !!decoded,
        isHost: !!body?.isHost,
        startedAt: Number.isFinite(startedAt) ? new Date(startedAt) : now,
        ip,
        userAgent: (request.headers.get('user-agent') || '').slice(0, 300),
      },
      $set: { lastAt: now, ...(body?.final ? { endedAt: now } : {}) },
      $push: { events: { $each: events } },
      $inc: { eventCount: events.length },
    }

    const doc = await MeetingLog.findOneAndUpdate({ roomName, sessionId }, update, {
      upsert: true,
      new: true,
      projection: { eventCount: 1 },
    })

    // At the ceiling the client rotates to a new session and keeps going, so
    // the trail continues in a second document instead of stopping.
    const full = (doc?.eventCount || 0) >= MAX_EVENTS_PER_SESSION
    if (full) await MeetingLog.updateOne({ _id: doc._id }, { $set: { full: true } })

    return NextResponse.json({ ok: true, full })
  } catch (e) {
    // Logging must never break a class, and never tell the client why.
    console.error('POST /api/meetings/log', e?.message)
    return NextResponse.json({ ok: false }, { status: 200 })
  }
}
