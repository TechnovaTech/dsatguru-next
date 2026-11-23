/**
 * Catching a number that is never on screen all at once.
 *
 * ── The evasion ──────────────────────────────────────────────────────────────
 *
 * Write "9" on the board. Rub it out. Write "8". Rub it out. Carry on. No
 * single frame ever holds more than one digit, so a snapshot — at any interval
 * — sees nothing. The student watching, of course, has the whole number.
 *
 * So the digits are accumulated across snapshots and the accumulation is what
 * gets scanned.
 *
 * ── Why this cannot simply concatenate everything ────────────────────────────
 *
 * This is a maths course. Concatenating every digit that appears during a
 * lesson produces a 10+ digit string within a minute of anybody doing algebra,
 * and then every tutor on the platform is suspended by lunchtime.
 *
 * What separates the two is not the digits, it is the SHAPE of what is on
 * screen. The drip feed shows a board that is nearly empty, holding one or two
 * characters, over and over. A lesson shows full expressions. So only
 * snapshots that are short and almost entirely digits are accumulated, and a
 * run only counts if enough of them arrive close together.
 *
 * ── Why on the server ────────────────────────────────────────────────────────
 *
 * The browser is the thing being policed. A buffer kept in the page is one
 * dev-tools window away from being emptied.
 */

import { isSatScore } from './contactGuard.js'

const WINDOW_MS = 3 * 60 * 1000   // a drip feed spread wider than this is not one
const MAX_SNAPSHOT_CHARS = 6      // "9", "98", "98765" - not "3x^2 - 14x + 8"
const MIN_FRAGMENTS = 3           // fewer than this is not a pattern, it is a coincidence
// ...unless two fragments already make a whole dialable number between them.
// Four characters used to be the cap, which let the simplest evasion of all
// straight through: write "98765", wipe it, write "43210". Each half is too
// short to flag on its own (seven digits is the floor) and used to be too long
// to buffer, so nothing happened at all.
//
// Allowing a pair is the relaxation that carries risk, so it is bounded: a
// pair only counts once it totals a full number. Two fragments adding up to
// seven or eight digits - which a lesson can produce - still do nothing.
const MIN_DIGITS_FOR_PAIR = 10
// A fragment with no punctuation and no letters in it at all may run this
// long. Twelve covers a number dictated in two or three breaths; beyond it
// the run is long enough to be flagged on its own without any assembling.
const MAX_DIGIT_FRAGMENT = 12
const MIN_DIGITS = 7              // the shortest thing anyone can dial
const MIN_DISTINCT = 5            // a real number uses more than a few digits
const MAX_DIGITS = 24
const SWEEP_MS = 60 * 1000

/** key -> { digits, fragments: [{ at, text }], updatedAt } */
const buffers = new Map()

let sweeper = null
function ensureSweeper() {
  if (sweeper || typeof setInterval !== 'function') return
  sweeper = setInterval(() => {
    const cutoff = Date.now() - WINDOW_MS
    for (const [k, b] of buffers) if (b.updatedAt < cutoff) buffers.delete(k)
  }, SWEEP_MS)
  // Never hold the process open for a cache.
  sweeper.unref?.()
}

/**
 * True when the string is one short block repeated — "512512512", "1212121".
 * Teaching produces these; dialling codes do not.
 */
function hasShortCycle(d) {
  for (let len = 1; len <= 4; len++) {
    if (d.length < len * 3) continue
    const unit = d.slice(0, len)
    let repeats = true
    for (let i = 0; i < d.length; i += len) {
      if (!d.startsWith(unit, i) && d.length - i >= len) { repeats = false; break }
    }
    if (repeats) return true
  }
  return false
}

/**
 * A four-digit number alone on a board that a lesson routinely produces.
 *
 * Scores on the real scale, and years. Without this, a tutor writing 1340,
 * clearing, 1480, clearing, 1200 - three results, one at a time - assembles to
 * twelve digits and is suspended mid-lesson, and so does 2024 / 2025 / 2026
 * while talking about test dates.
 *
 * It costs almost nothing on the catching side. A phone number would have to
 * break into pieces that each land in 400-1600 on a ten, or in 1900-2100, over
 * and over, and dropping such a piece usually takes the total below the ten
 * digits that suspend anyone anyway.
 */
function isBareReference(digits) {
  if (isSatScore(digits)) return true
  const v = Number(digits)
  return digits.length === 4 && Number.isFinite(v) && v >= 1900 && v <= 2100
}

const keyFor = (userId, roomName) => `${userId}::${roomName || '-'}`

/**
 * Feed one snapshot in.
 *
 * @returns {{assembled: string|null, fragments: number}} the digit string built
 *   up so far, once there are enough fragments for it to mean anything.
 */
export function feedSnapshot(userId, roomName, text, { dedupe = false } = {}) {
  ensureSweeper()
  const raw = String(text || '').trim()
  if (!raw) return { assembled: null, fragments: 0 }

  // Only a nearly-empty, nearly-all-digits frame counts. Everything else is
  // somebody teaching.
  const compact = raw.replace(/\s+/g, '')
  const digits = compact.replace(/\D/g, '')
  // How long a fragment may be depends on how clean it is.
  //
  // Six characters suits a whiteboard, where a fragment is a photograph of a
  // nearly-empty board. It does not suit speech: a dictated number arrives in
  // whatever chunks the speaker pauses in, and a real one came back as
  // "6769 850" - seven digits, thrown away for being one character too long,
  // so the number either side of it was never joined up.
  //
  // A fragment that is NOTHING BUT DIGITS may be longer, because being
  // nothing but digits is itself the signal. Anything carrying punctuation or
  // a letter stays on the short cap, which is what keeps "3.14159265" and the
  // middle of a worked calculation out of the buffer.
  const pureDigits = digits.length === compact.length
  const cap = pureDigits ? MAX_DIGIT_FRAGMENT : MAX_SNAPSHOT_CHARS
  if (compact.length === 0 || compact.length > cap) return { assembled: null, fragments: 0 }
  if (!digits) return { assembled: null, fragments: 0 }
  // A score on the real scale, alone on the board, is a score. Without this a
  // tutor writing 1340, clearing, 1480, clearing, 1200 - an ordinary way to go
  // through three results - assembles to "134014801200", twelve digits, and is
  // suspended mid-lesson. A phone number broken into four-digit pieces almost
  // never lands on 400-1600 in tens three times running, so the cost of this
  // on the catching side is close to nothing.
  if (digits === compact && isBareReference(digits)) return { assembled: null, fragments: 0 }
  // A stray letter or two is fine (OCR noise); mostly-letters is not.
  if (digits.length < compact.length - 1) return { assembled: null, fragments: 0 }

  const key = keyFor(userId, roomName)
  const now = Date.now()
  const b = buffers.get(key) || { digits: '', fragments: [], updatedAt: now }

  // Drop anything that has aged out of the window.
  const cutoff = now - WINDOW_MS
  if (b.fragments.length && b.fragments[0].at < cutoff) {
    b.fragments = b.fragments.filter((f) => f.at >= cutoff)
    b.digits = b.fragments.map((f) => f.digits).join('')
  }

  // The same digit sitting on the board across two snapshots is one digit, not
  // two, so for IMAGES only a change counts as a new fragment.
  //
  // This must not apply to anything typed or spoken. A chat box is not a
  // picture of a board: sending "99" and then "99" again is two deliberate
  // messages carrying four digits, and collapsing them to one let a number
  // with a repeated pair through untouched.
  const last = dedupe ? b.fragments[b.fragments.length - 1] : null
  if (last && last.digits === digits) {
    b.updatedAt = now
    buffers.set(key, b)
    return { assembled: null, fragments: b.fragments.length }
  }

  b.fragments.push({ at: now, digits, text: raw })
  b.digits = (b.digits + digits).slice(-MAX_DIGITS)
  b.updatedAt = now
  buffers.set(key, b)

  // What matters is how many DIGITS have accumulated, not how many frames they
  // arrived in: five frames of "98" "76" "54" "32" "10" is a complete phone
  // number, and counting frames missed it entirely.
  const pairIsWhole = b.fragments.length >= 2 && b.digits.length >= MIN_DIGITS_FOR_PAIR
  if (b.fragments.length < MIN_FRAGMENTS && !pairIsWhole) {
    return { assembled: null, fragments: b.fragments.length }
  }
  if (b.digits.length < MIN_DIGITS) return { assembled: null, fragments: b.fragments.length }

  // A tutor answering "5", "12", "5", "12" builds "512512512", which is digits
  // but not a number anyone could ring. Two cheap shape tests throw those out:
  // a real phone number uses most of the digit range, and it does not repeat on
  // a short cycle.
  // Distinctness only decides anything while the run is still SHORT.
  //
  // It used to apply at every length, and it was wrong: a real number repeats
  // digits all the time. 4585458452 uses four of them and is perfectly
  // dialable; 9999911111 uses two. Both were thrown out as "not a number
  // anyone could ring", which is exactly backwards.
  //
  // Ten digits arriving as several separately-wiped fragments is a dialling
  // number whatever digits it happens to use - the ACT is the evidence by
  // then. Below that the run is weaker evidence on its own, so the shape test
  // still earns its place: it is what keeps a tutor sending 0.5, 0.25, 0.125
  // one at a time from building a nine-digit "050250125".
  if (b.digits.length < MIN_DIGITS_FOR_PAIR && new Set(b.digits).size < MIN_DISTINCT) {
    return { assembled: null, fragments: b.fragments.length }
  }
  if (hasShortCycle(b.digits)) return { assembled: null, fragments: b.fragments.length }

  return { assembled: b.digits, fragments: b.fragments.length }
}

/** Forget a room's buffers — called when someone is suspended or leaves. */
export function clearBuffer(userId, roomName) {
  buffers.delete(keyFor(userId, roomName))
}

/** Test seam. */
export function _reset() {
  buffers.clear()
}
