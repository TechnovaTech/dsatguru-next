import { NextResponse } from 'next/server'
import { connectDB } from '../../../../lib/db'
import { requireRole } from '../../../../lib/auth'
import { STAFF_ROLES } from '../../../../lib/constants/roles'
import Course from '../../../../lib/models/Course'
import { MEETING_TYPES, DEFAULT_TYPE } from '../../../../lib/meetingStatus'

/**
 * Live classes for teaching staff.
 *
 * Admins create meetings from /admin/manage-courses, which is the whole course
 * editor: pricing, enrolments, syllabus, materials, assignments. Tutors need
 * exactly one thing off that screen — the meetings — and handing them the rest
 * to get it would be a far larger grant than anyone asked for.
 *
 * So this route does meetings and nothing else. It is open to all teaching
 * staff, and the only field it will ever write on a Course is `meetings`.
 *
 * Note on scope: there is no tutor↔course link in the schema (a tutor is
 * assigned to STUDENTS, through User.assignedTutors), so every member of staff
 * sees every course here. Narrowing that needs a `tutors` field on Course and
 * an admin screen to populate it; until then this is deliberately no wider
 * than what a tutor could already reach by being handed a room link.
 */

export const dynamic = 'force-dynamic'

// What a member of staff is allowed to set on a meeting. Everything else on
// the subdocument — attendance, transcript, startedAt, hostName, status — is
// written by the system during a class and must survive an edit untouched.
const EDITABLE = ['title', 'scheduledAt', 'roomName', 'link', 'allowedStudentIds', 'guestAccess']

export async function GET(request) {
  try {
    const auth = requireRole(request, STAFF_ROLES)
    if (auth.error) return auth.error

    await connectDB()
    const courses = await Course.find({})
      .select('_id title meetings')
      .sort({ createdAt: -1 })
      .lean()

    return NextResponse.json({ success: true, courses })
  } catch (e) {
    console.error('GET /api/tutor/meetings', e?.message)
    return NextResponse.json({ error: 'Could not load the classes.' }, { status: 500 })
  }
}

export async function PUT(request) {
  try {
    const auth = requireRole(request, STAFF_ROLES)
    if (auth.error) return auth.error

    const body = await request.json().catch(() => ({}))
    const courseId = String(body?.courseId || '')
    const incoming = Array.isArray(body?.meetings) ? body.meetings : null
    if (!courseId || !incoming) {
      return NextResponse.json({ error: 'A course and its meetings are required.' }, { status: 400 })
    }

    await connectDB()
    const course = await Course.findById(courseId).select('meetings').lean()
    if (!course) return NextResponse.json({ error: 'No such course.' }, { status: 404 })

    const existing = new Map((course.meetings || []).map((m) => [String(m._id), m]))

    const merged = incoming.slice(0, 200).map((m) => {
      const prev = existing.get(String(m?._id)) || null

      // Start from whatever is already stored, so a class that has already run
      // keeps its transcript, its attendance and its live status. Only the
      // fields staff own are taken from the request.
      const next = prev ? { ...prev } : {
        type: DEFAULT_TYPE,
        durationMinutes: MEETING_TYPES[DEFAULT_TYPE].defaultDuration,
        status: 'scheduled',
        transcript: '',
        transcriptSummary: '',
      }

      for (const f of EDITABLE) {
        if (!(f in (m || {}))) continue
        if (f === 'allowedStudentIds') {
          next.allowedStudentIds = Array.isArray(m.allowedStudentIds)
            ? m.allowedStudentIds.map(String).slice(0, 500)
            : []
        } else if (f === 'guestAccess') {
          // Only the switch. The code is minted server-side by the guest route;
          // letting a client set it would let anyone choose their own.
          next.guestAccess = { ...(prev?.guestAccess || {}), enabled: !!m.guestAccess?.enabled }
        } else if (f === 'scheduledAt') {
          next.scheduledAt = m.scheduledAt ? new Date(m.scheduledAt) : null
        } else {
          next[f] = String(m[f] ?? '').slice(0, 300)
        }
      }

      // A meeting with no duration is treated as zero minutes long, which shuts
      // students out half an hour after it starts. The form no longer asks, so
      // the default is applied here rather than left empty.
      if (!Number(next.durationMinutes)) {
        next.durationMinutes = MEETING_TYPES[next.type || DEFAULT_TYPE]?.defaultDuration
          || MEETING_TYPES[DEFAULT_TYPE].defaultDuration
      }
      if (!next.type) next.type = DEFAULT_TYPE

      return next
    })

    // The ONLY field this route writes.
    await Course.updateOne({ _id: courseId }, { $set: { meetings: merged } })

    const updated = await Course.findById(courseId).select('_id title meetings').lean()
    return NextResponse.json({ success: true, course: updated })
  } catch (e) {
    console.error('PUT /api/tutor/meetings', e?.message)
    return NextResponse.json({ error: 'Could not save the classes.' }, { status: 500 })
  }
}
