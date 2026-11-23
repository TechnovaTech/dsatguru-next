import mongoose from 'mongoose'

/**
 * One detected attempt to pass contact details inside a live class.
 *
 * The evidence is the point of this record. An automatic suspension that a
 * human cannot audit is worse than no suspension: the tutor will dispute it,
 * and without the exact words, where they appeared and what rule fired, there
 * is no way to tell a genuine violation from a false positive on a maths
 * answer. So every row stores the original text verbatim, untouched.
 */
const guardIncidentSchema = new mongoose.Schema(
  {
    // Who said it.
    userId: { type: mongoose.Schema.Types.ObjectId, index: true },
    userName: String,
    userEmail: String,
    userRole: String,

    // Where.
    roomName: { type: String, index: true },
    meetingTitle: String,
    // chat | whiteboard | speech
    source: { type: String, enum: ['chat', 'whiteboard', 'speech', 'screenshare'], required: true },
    // Read out of an image rather than typed. Staff need to know, because the
    // text in `text` below is Tesseract's guess, not a transcript.
    fromOcr: { type: Boolean, default: false },

    // What. `text` is exactly what was typed, written or transcribed — never
    // normalised, because the normalised form is a guess and the raw form is
    // the evidence.
    text: { type: String, required: true },
    hits: [
      {
        kind: String,      // email | phone | channel | link | handle | off-platform
        match: String,     // the fragment that fired
        confidence: String,
      },
    ],
    confidence: { type: String, enum: ['high', 'medium', 'low'], index: true },
    // When a number was written one digit at a time and wiped between each,
    // `text` holds the last frame and this holds the string the frames built
    // up to. Staff need both: the assembled value is the evidence, the frame
    // count is why it was never visible in a screenshot.
    assembled: { type: String, default: '' },
    assembledFrom: { type: Number, default: 0 },

    // What was done about it.
    // suspended | review | logged
    action: { type: String, enum: ['suspended', 'review', 'logged'], index: true },
    autoSuspended: { type: Boolean, default: false },
    removedFromRoom: { type: Boolean, default: false },

    // Staff follow-up.
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, default: null },
    reviewedAt: { type: Date, default: null },
    // upheld = it was a real violation. overturned = false positive, account
    // reinstated. Recording overturns is what makes the detector improvable.
    outcome: { type: String, enum: ['upheld', 'overturned', null], default: null },
    note: { type: String, default: '' },
  },
  { timestamps: true },
)

guardIncidentSchema.index({ createdAt: -1 })
guardIncidentSchema.index({ action: 1, createdAt: -1 })

export default mongoose.models.GuardIncident || mongoose.model('GuardIncident', guardIncidentSchema)
