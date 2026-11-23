import { NextResponse } from 'next/server'
import { connectDB } from '../../../../lib/db'
import { requireRole } from '../../../../lib/auth'
import { ADMIN_ROLES } from '../../../../lib/constants/roles'
import GuardIncident from '../../../../lib/models/GuardIncident'
import User from '../../../../lib/models/User'
import { reinstateUser, suspendUser } from '../../../../lib/suspension'

/**
 * The audit trail behind an automatic suspension.
 *
 * An account can now be closed by a machine reading a whiteboard, and the
 * person it happens to will dispute it. Without the exact words, where they
 * appeared, which rule fired and whether a model read them out of a picture,
 * there is no way to tell a real violation from a misread maths answer - and
 * an unauditable automatic suspension is worse than none.
 *
 * Admin only. A TutorAdmin is teaching staff, and staff are exactly who this
 * watches; letting them clear their own colleagues' records would hollow it
 * out. This matches ADMIN_ROLES being Admin-only.
 */

export const dynamic = 'force-dynamic'

const PAGE = 50

export async function GET(request) {
  try {
    const auth = requireRole(request, ADMIN_ROLES)
    if (auth.error) return auth.error

    await connectDB()

    const { searchParams } = new URL(request.url)
    const action = searchParams.get('action') || 'all'
    const q = (searchParams.get('q') || '').trim()
    const userId = searchParams.get('userId') || ''
    const skip = Math.max(0, parseInt(searchParams.get('skip') || '0', 10) || 0)

    const query = {}
    if (['suspended', 'review', 'logged'].includes(action)) query.action = action
    if (userId) query.userId = userId
    if (q) {
      // Escaped: a name is user input and a stray ( or * would otherwise throw
      // or scan far more than intended.
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
      query.$or = [{ userName: rx }, { userEmail: rx }, { text: rx }, { meetingTitle: rx }]
    }

    const [rows, total, counts] = await Promise.all([
      GuardIncident.find(query).sort({ createdAt: -1 }).skip(skip).limit(PAGE).lean(),
      GuardIncident.countDocuments(query),
      GuardIncident.aggregate([{ $group: { _id: '$action', n: { $sum: 1 } } }]),
    ])

    // Whether each account is still closed. The incident records what was done
    // at the time; this is the state now, which is what staff need in order to
    // act - a row saying "suspended" next to an account already reinstated is
    // how people undo the same thing twice.
    const ids = [...new Set(rows.map((r) => String(r.userId)).filter(Boolean))]
    const users = ids.length
      ? await User.find({ _id: { $in: ids } }).select('_id isActive suspendedReason').lean()
      : []
    const liveState = new Map(users.map((u) => [String(u._id), u]))

    return NextResponse.json({
      success: true,
      total,
      skip,
      pageSize: PAGE,
      counts: counts.reduce((a, c) => ({ ...a, [c._id || 'none']: c.n }), {}),
      incidents: rows.map((r) => ({
        ...r,
        accountActive: liveState.get(String(r.userId))?.isActive ?? null,
      })),
    })
  } catch (e) {
    console.error('GET /api/admin/guard-incidents', e?.message)
    return NextResponse.json({ error: 'Could not load the incidents.' }, { status: 500 })
  }
}

/**
 * Record a decision on an incident.
 *
 * `overturned` reopens the account, because that is the whole point of the
 * button - a decision that leaves the person locked out is not a decision.
 * `upheld` on an incident whose account has since been reopened closes it
 * again, so the record and reality cannot drift apart.
 */
export async function PATCH(request) {
  try {
    const auth = requireRole(request, ADMIN_ROLES)
    if (auth.error) return auth.error
    const { decoded } = auth

    const body = await request.json().catch(() => ({}))
    const id = String(body?.id || '')
    const outcome = body?.outcome
    const note = String(body?.note || '').slice(0, 1000)

    if (!id || !['upheld', 'overturned'].includes(outcome)) {
      return NextResponse.json({ error: 'An incident and an outcome are required.' }, { status: 400 })
    }

    await connectDB()
    const incident = await GuardIncident.findById(id)
    if (!incident) return NextResponse.json({ error: 'No such incident.' }, { status: 404 })

    const reviewerId = String(decoded.userId || decoded.id || '')

    let accountActive = null
    if (incident.userId) {
      if (outcome === 'overturned') {
        const u = await reinstateUser(incident.userId)
        accountActive = u ? u.isActive : null
      } else {
        const u = await User.findById(incident.userId).select('isActive').lean()
        if (u && u.isActive) {
          const re = await suspendUser(incident.userId, {
            reason: `Upheld on review: ${incident.source} - ` +
              incident.hits.map((h) => `${h.kind} "${h.match}"`).join(', '),
            by: reviewerId,
          })
          accountActive = re ? re.isActive : null
        } else {
          accountActive = u ? u.isActive : null
        }
      }
    }

    incident.outcome = outcome
    incident.note = note
    incident.reviewedBy = reviewerId || null
    incident.reviewedAt = new Date()
    await incident.save()

    return NextResponse.json({ success: true, incident: incident.toObject(), accountActive })
  } catch (e) {
    console.error('PATCH /api/admin/guard-incidents', e?.message)
    return NextResponse.json({ error: 'Could not save that decision.' }, { status: 500 })
  }
}
