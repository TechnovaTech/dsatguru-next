import { connectDB } from './db'
import User from './models/User'

/**
 * Suspension that actually ends a session.
 *
 * ── The problem this solves ──────────────────────────────────────────────────
 *
 * `User.isActive` was only ever read at login. A tutor suspended mid-class kept
 * working: their JWT is signed for seven days and `verifyToken` checks nothing
 * but the signature, so every API call still succeeded and they stayed in the
 * room. "Suspend" meant "cannot log in again", which is not what anyone means
 * by it.
 *
 * ── Why a cache instead of a database read ───────────────────────────────────
 *
 * `verifyToken` is synchronous and is called from 74 files. Making it async to
 * read the database would mean touching every one of them. Instead the set of
 * suspended ids is held in memory, refreshed on a timer, and written to the
 * instant a suspension happens — so `verifyToken` stays synchronous and one
 * change there covers every authenticated route in the product.
 *
 * The timer matters under pm2 cluster mode, where the process that performs the
 * suspension is not the one serving the tutor's next request. Worst case there
 * is one refresh interval; within a single process it is immediate.
 */

const REFRESH_MS = 20000

let suspended = new Set()
let lastLoad = 0
let loading = null

/** Synchronous, safe to call from verifyToken. */
export function isSuspended(userId) {
  const id = String(userId || '')
  if (!id) return false
  // Kick off a refresh if the cache is stale, but never wait for it — this
  // function has to stay synchronous.
  if (Date.now() - lastLoad > REFRESH_MS) void refreshSuspensions()
  return suspended.has(id)
}

/** Reload the set from the database. Collapses concurrent calls. */
export async function refreshSuspensions() {
  if (loading) return loading
  loading = (async () => {
    try {
      await connectDB()
      const rows = await User.find({ isActive: false }).select('_id').lean()
      suspended = new Set(rows.map((r) => String(r._id)))
      lastLoad = Date.now()
    } catch (e) {
      // A database blip must not unlock every suspended account, so the old
      // set is kept and the timestamp is nudged to retry soon rather than
      // hammering a database that is already struggling.
      lastLoad = Date.now() - REFRESH_MS + 3000
      console.error('suspension refresh failed:', e?.message)
    } finally {
      loading = null
    }
  })()
  return loading
}

/**
 * Suspend an account and make it take effect now.
 * Returns the updated user, or null if there was no such account.
 */
export async function suspendUser(userId, { reason, by } = {}) {
  await connectDB()
  const user = await User.findByIdAndUpdate(
    userId,
    {
      isActive: false,
      suspendedAt: new Date(),
      suspendedReason: String(reason || '').slice(0, 500),
      suspendedBy: by || null,
    },
    { new: true },
  ).select('_id name email role isActive suspendedAt suspendedReason')
  if (!user) return null
  // Immediate in this process; other workers pick it up on their next refresh.
  suspended.add(String(user._id))
  return user
}

/** Lift a suspension. */
export async function reinstateUser(userId) {
  await connectDB()
  const user = await User.findByIdAndUpdate(
    userId,
    { isActive: true, suspendedAt: null, suspendedReason: '', suspendedBy: null },
    { new: true },
  ).select('_id name email role isActive')
  if (!user) return null
  suspended.delete(String(user._id))
  return user
}
