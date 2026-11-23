import { NextResponse } from 'next/server'
import { RoomServiceClient } from 'livekit-server-sdk'
import { connectDB } from '../../../../lib/db'
import { verifyToken, getTokenFromRequest } from '../../../../lib/auth'
import { scanText, verdictFor } from '../../../../lib/contactGuard'
import { suspendUser } from '../../../../lib/suspension'
import { feedSnapshot, clearBuffer } from '../../../../lib/guardBuffer'
import { readHandwriting, takeVisionBudget } from '../../../../lib/meetingVision'
import GuardIncident from '../../../../lib/models/GuardIncident'
import User from '../../../../lib/models/User'

/**
 * Contact-sharing guard for live classes.
 *
 * The room reports here whenever anyone types in the chat, puts text on the
 * whiteboard, or produces a caption line. The decision is made HERE and not in
 * the browser: the browser is the thing being policed, so a tutor who wants to
 * get around a client-side check only has to open dev tools. The client's job
 * is to report; this route decides and acts.
 *
 * The text is re-scanned server-side for the same reason — a report that
 * arrived with `clean: true` attached would be trivially forgeable.
 */

export const dynamic = 'force-dynamic'

const SOURCES = new Set(['chat', 'whiteboard', 'speech', 'screenshare'])

function lk() {
  const url = process.env.LIVEKIT_WS_URL || ''
  const key = process.env.LIVEKIT_API_KEY
  const secret = process.env.LIVEKIT_API_SECRET
  if (!url || !key || !secret) return null
  return new RoomServiceClient(url.replace(/^ws/, 'http'), key, secret)
}

export async function POST(request) {
  try {
    const decoded = verifyToken(getTokenFromRequest(request))
    if (!decoded) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json().catch(() => ({}))
    const source = SOURCES.has(body?.source) ? body.source : null
    let text = String(body?.text || '').slice(0, 4000)
    const roomName = String(body?.roomName || '').slice(0, 200)
    // Set when the text came out of an image rather than a keystroke. A board
    // snapshot sets it here, server-side, rather than trusting the client's.
    let fromOcr = body?.ocr === true
    const meetingTitle = String(body?.meetingTitle || '').slice(0, 200)
    // A whiteboard snapshot arrives as a picture, not as text. Handwriting is
    // not something the browser can read - see lib/meetingVision.js for the
    // measurements - so the reading is done here.
    const image = typeof body?.image === 'string' ? body.image : ''

    if (!source) {
      return NextResponse.json({ error: 'A source is required.' }, { status: 400 })
    }

    const userIdEarly = String(decoded.userId || decoded.id || '')

    if (!text.trim() && image && (source === 'whiteboard' || source === 'screenshare')) {
      if (!takeVisionBudget(userIdEarly, roomName)) {
        // The ceiling is far above a real class. Reaching it means a tab left
        // running or a client calling in a loop, and either way the right
        // answer is to stop spending rather than to fail the request.
        return NextResponse.json({ ok: true, action: 'none' })
      }
      const read = await readHandwriting(image)
      // An outage must not take the class down. It is logged loudly, because
      // the alternative is a guard that quietly watches nothing.
      if (read.error) console.error('guard: could not read the board:', read.error)
      text = read.text
      fromOcr = true
    }

    if (!text.trim()) {
      // A blank board is the normal case, not a bad request.
      if (image) return NextResponse.json({ ok: true, action: 'none' })
      return NextResponse.json({ error: 'A source and some text are required.' }, { status: 400 })
    }

    // Scanned here, never trusted from the client.
    let scan = scanText(text)

    // A number sent a piece at a time is never whole in any one message, so
    // every report is also fed to a running buffer, and once enough short
    // numeric pieces have arrived close together the ASSEMBLED string is what
    // gets scanned.
    //
    // This used to run only for images, on the assumption that the evasion was
    // a whiteboard one - write a digit, rub it out, write the next. It is not.
    // The same thing works in the chat box, one message per piece ("6", "5",
    // "45", "85", "89", "25"), and in speech, one utterance per piece. Each
    // piece is far too short to flag on its own and the whole number never
    // appears anywhere, so nothing happened at all. The channel was never the
    // point; the drip is.
    let assembledFrom = null
    {
      // Only images are de-duplicated: the same ink photographed twice is one
      // fragment, but the same message sent twice is two.
      const { assembled, fragments } = feedSnapshot(userIdEarly, roomName, text, { dedupe: fromOcr })
      if (assembled) {
        const deep = scanText(assembled)
        if (!deep.clean) {
          scan = deep
          assembledFrom = { assembled, fragments }
        }
      }
    }

    if (scan.clean) return NextResponse.json({ ok: true, action: 'none' })

    let verdict = verdictFor(scan)

    // A number assembled across frames is raised, not lowered. Writing ten
    // digits one at a time and wiping between each is not something a lesson
    // or a misread produces — the buffer already rejects repeating shapes and
    // anything with too few distinct digits, so reaching this point means the
    // ACT was deliberate even where the pattern score is weak on its own.
    if (assembledFrom && verdict === 'log') verdict = 'review'

    // OCR used to be capped at `review` here, and is no longer: text read off
    // the whiteboard or a shared screen now suspends on the same terms as
    // something typed or spoken. That is the operator's call, made knowing the
    // trade - Tesseract is trained on printed text, so on handwriting it
    // misreads in both directions, and a misread equation that happens to look
    // like a phone number will end a lesson the students paid for.
    //
    // Two things keep that as small as it can be while still acting: only
    // `high` confidence ever suspends, and lib/contactGuard.js refuses to raise
    // anything to `high` that a maths lesson plausibly produces - scores,
    // question and page references, years, arithmetic, repeating digit cycles.
    // Every incident records fromOcr, so an overturned suspension is visible as
    // one and the rules can be tightened from real cases.
    await connectDB()

    const userId = String(decoded.userId || decoded.id || '')
    const user = await User.findById(userId).select('name email role').lean()

    const role = user?.role || decoded.role

    // Who can be closed automatically.
    //
    // Tutors can: they are the ones paid through the platform, and taking a
    // student off it is the thing this exists to stop.
    //
    // Students cannot. A student pasting a friend's number is a different
    // problem, and locking a paying student out over it would be its own
    // disaster. Recorded for staff instead.
    //
    // Admins cannot either, and that one is a safety rule rather than a
    // judgement: an admin who trips this would lock themselves out of the
    // panel, and if they are the only admin there is then nobody left who can
    // undo it. Their incidents are raised for review like anyone else's.
    const AUTO_SUSPENDABLE = ['Tutor', 'TutorAdmin']
    const willSuspend = verdict === 'suspend' && AUTO_SUSPENDABLE.includes(role)

    const action = willSuspend ? 'suspended' : verdict === 'suspend' || verdict === 'review' ? 'review' : 'logged'

    const incident = await GuardIncident.create({
      userId,
      userName: user?.name || decoded.name || '',
      userEmail: user?.email || decoded.email || '',
      userRole: user?.role || decoded.role || '',
      roomName,
      meetingTitle,
      source,
      text,
      fromOcr,
      hits: scan.hits,
      confidence: scan.confidence,
      // Present when the text above is a string assembled from several frames
      // rather than something that was ever on screen at once.
      assembled: assembledFrom?.assembled || '',
      assembledFrom: assembledFrom?.fragments || 0,
      action,
      autoSuspended: willSuspend,
    })

    if (!willSuspend) {
      return NextResponse.json({ ok: true, action, incidentId: String(incident._id) })
    }

    const reason =
      `Shared contact details in a live class (${source}` +
      (assembledFrom ? `, assembled from ${assembledFrom.fragments} separate frames` : '') +
      `): ` +
      scan.hits.map((h) => `${h.kind} "${h.match}"`).join(', ')

    await suspendUser(userId, { reason })
    clearBuffer(userId, roomName)

    // Closing the account stops their API calls on the next request, but they
    // are still sitting in the room with a live audio track until the server
    // removes them. Best effort: a failure here must not undo the suspension,
    // so it is caught and recorded rather than thrown.
    let removed = false
    try {
      const svc = lk()
      if (svc && roomName) {
        await svc.removeParticipant(roomName, userId)
        removed = true
      }
    } catch (e) {
      console.error('guard: could not remove participant from the room:', e?.message)
    }
    await GuardIncident.findByIdAndUpdate(incident._id, { removedFromRoom: removed })

    return NextResponse.json({
      ok: true,
      action: 'suspended',
      incidentId: String(incident._id),
      removedFromRoom: removed,
      reason,
    })
  } catch (e) {
    console.error('POST /api/meetings/guard', e?.message)
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 })
  }
}
