import mongoose from 'mongoose'

/**
 * Everything one person did in one live class.
 *
 * ── Why one document per session, not per event ──────────────────────────────
 *
 * This records clicks and key presses, so a single hour produces thousands of
 * entries per person. A document each would mean millions of rows a week, an
 * index larger than the data, and an admin screen that has to page through
 * noise to answer the only question anyone actually asks: "what did this
 * person do in this class?"
 *
 * So the unit is a SESSION - one person, one room, one page load - and the
 * events live in an array inside it. Reading a session back is one query, and
 * the timeline is already in order.
 *
 * ── Why the fields are one letter ────────────────────────────────────────────
 *
 * Mongo stores the key names in every single sub-document. `timestamp` across
 * 20,000 events is 180KB of the word "timestamp". `t` is 20KB.
 *
 *   t  milliseconds since the session started, not a Date - a Date per event
 *      is 8 bytes plus the key, and the offset is what a timeline needs anyway
 *   k  kind: click | key | mic | cam | share | board | chat | tab | join | leave
 *   d  detail: which button, which key, which tool
 *
 * ── What is deliberately NOT recorded ────────────────────────────────────────
 *
 * Anything typed into a password field, and the field's contents. The client
 * drops those before they are ever sent; see lib/meetingLog.js. A log that
 * captures credentials is a breach waiting to happen, and no amount of audit
 * value is worth holding them.
 */

const MAX_EVENTS = 20000

const meetingLogSchema = new mongoose.Schema(
  {
    // Where.
    roomName: { type: String, index: true, required: true },
    meetingTitle: { type: String, default: '' },

    // Who. A guest has no account, so the name is whatever they typed on the
    // way in and `verified` is false - staff need to see that difference
    // rather than read an unverified name as an identity.
    userId: { type: mongoose.Schema.Types.ObjectId, index: true, default: null },
    userName: { type: String, default: '' },
    userEmail: { type: String, default: '' },
    userRole: { type: String, default: '' },
    verified: { type: Boolean, default: true },
    isHost: { type: Boolean, default: false },

    // One page load. A rejoin is a new session, which is the honest shape:
    // their connection genuinely broke and came back.
    sessionId: { type: String, index: true, required: true },

    startedAt: { type: Date, default: Date.now },
    lastAt: { type: Date, default: Date.now, index: true },
    endedAt: { type: Date, default: null },

    ip: { type: String, default: '' },
    userAgent: { type: String, default: '' },

    events: [
      {
        _id: false,
        t: Number,
        k: String,
        d: String,
      },
    ],
    eventCount: { type: Number, default: 0 },
    // Hit the ceiling. The client opens a fresh session and carries on, so the
    // record continues rather than silently stopping.
    full: { type: Boolean, default: false },
  },
  { timestamps: true },
)

meetingLogSchema.index({ roomName: 1, startedAt: -1 })
meetingLogSchema.index({ userId: 1, startedAt: -1 })

export const MAX_EVENTS_PER_SESSION = MAX_EVENTS

export default mongoose.models.MeetingLog || mongoose.model('MeetingLog', meetingLogSchema)
