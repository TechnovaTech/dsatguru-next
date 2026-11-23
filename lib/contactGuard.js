/**
 * Contact-sharing detection for live classes.
 *
 * Tutors are paid through the platform, so passing a student a phone number or
 * an email in a class is how the platform gets cut out. This finds that in
 * anything a tutor types, writes on the board, or says while captions are on.
 *
 * ── Why this is not just a phone-number regex ────────────────────────────────
 *
 * This is a Digital SAT product. Numbers ARE the subject matter: scores run
 * 400–1600, questions are numbered, passages have line references, and a maths
 * answer can be any digits at all. A naive /\d{10}/ fires on a tutor writing
 * out a long calculation and suspends them mid-lesson — which also throws the
 * students who paid for that lesson out of the room.
 *
 * So every hit carries a CONFIDENCE, and the caller decides what each level is
 * worth:
 *
 *   high    Unambiguous. A full email address, a messaging handle, a long
 *           number sitting next to words like "whatsapp" or "call me".
 *           Safe to act on automatically.
 *   medium  Probably contact detail, but a maths lesson could produce it.
 *           Worth freezing and showing a human immediately.
 *   low     A bare digit run that is more likely to be coursework.
 *           Logged, never acted on alone.
 *
 * ── What it deliberately ignores ─────────────────────────────────────────────
 *
 * SAT scores, question and page references, years, and anything inside an
 * obvious arithmetic expression. These are checked BEFORE the digit rules, so
 * a tutor can write "question 12 on page 212, the answer is 1480" all day.
 */

// ── Normalisation ────────────────────────────────────────────────────────────

const SPELLED = {
  zero: '0', oh: '0', one: '1', two: '2', three: '3', four: '4', five: '5',
  six: '6', seven: '7', eight: '8', nine: '9', double: '', triple: '',
}

/**
 * Collapses the ways people hide contact details in plain sight:
 *   "nine eight seven six…"  → "9876…"
 *   "name AT gmail DOT com"  → "name@gmail.com"
 *   "9 8 7 6 - 5 4 3"        → "9876543"
 * Returns the rewritten text; the original is what gets stored as evidence.
 */
export function normalise(input) {
  let s = String(input || '').toLowerCase()

  // Spelled-out digits, only when three or more run together — otherwise
  // "I got one wrong" becomes "I got 1 wrong" and every lesson trips a rule.
  // "double" and "triple" are part of the run, not breaks in it. They used to
  // be neither - absent from the pattern, so "nine eight seven DOUBLE six five
  // four three two" split into two short runs and never read as a number at
  // all, which is how people dictate a number out loud.
  s = s.replace(
    /\b(?:double|triple|zero|oh|one|two|three|four|five|six|seven|eight|nine)(?:[\s,.-]+(?:double|triple|zero|oh|one|two|three|four|five|six|seven|eight|nine)){2,}\b/g,
    (run) => {
      let out = ''
      let times = 1
      for (const wd of run.split(/[\s,.-]+/)) {
        if (wd === 'double') { times = 2; continue }
        if (wd === 'triple') { times = 3; continue }
        const d = SPELLED[wd]
        if (d == null) continue
        out += d.repeat(times)
        times = 1
      }
      return out
    },
  )

  // "at" / "dot" obfuscation. Both sides must be word characters and the token
  // must stand alone, which is the whole difficulty here: an earlier version
  // matched the "at" INSIDE a word, so "dsatguru.com" became "ds@guru.com" and
  // the site's own domain was reported as a tutor's personal email. Every
  // common word with "at" in it — that, data, later, strategy, matter — did
  // the same. Hence a word boundary on both ends and a required separator.
  s = s.replace(/([a-z0-9_-])\s*[\(\[\{<]\s*at\s*[\)\]\}>]\s*([a-z0-9_-])/g, '$1@$2')
  s = s.replace(/([a-z0-9_-])\s+at\s+([a-z0-9_-])/g, '$1@$2')
  s = s.replace(/([a-z0-9_-])\s*[\(\[\{<]\s*dot\s*[\)\]\}>]\s*([a-z0-9_-])/g, '$1.$2')
  s = s.replace(/([a-z0-9_-])\s+dot\s+([a-z0-9_-])/g, '$1.$2')
  // A bare @ is left exactly as it is. Rewriting it used to swallow the space
  // in front, which turned "@handle" into "word@handle" and stopped the
  // social-handle rule, which needs that space, from ever matching.

  return s
}

/** Digits only, for length checks. */
const digitsOf = (s) => String(s || '').replace(/\D/g, '')

// ── The things a SAT lesson legitimately contains ───────────────────────────

const COURSEWORK = [
  /\bquestions?\s*(?:no\.?|number|#)?\s*\d{1,3}\b/i,
  /\bpages?\s*\d{1,4}\b/i,
  /\blines?\s*\d{1,3}(?:\s*(?:-|–|to)\s*\d{1,3})?\b/i,
  /\bmodules?\s*\d\b/i,
  /\bsections?\s*\d\b/i,
  /\b(?:19|20)\d{2}\b/,                   // years
  /\b(?:score|scored|target|got|raise|reach)\D{0,12}\d{3,4}\b/i,
  /\b\d{3,4}\s*(?:points?|pts)\b/i,
  /\d\s*[-+×÷*/^=]\s*\d/,                 // arithmetic
]

/** A score on the real 400–1600 scale, in 10-point steps. */
export const isSatScore = (n) => {
  const v = Number(n)
  return Number.isFinite(v) && v >= 400 && v <= 1600 && v % 10 === 0
}

// ── Signals ─────────────────────────────────────────────────────────────────

const EMAIL = /\b[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}\b/gi

const CHANNELS =
  /\b(whats\s?app|wa\.me|telegram|t\.me|signal|snapchat|snap\s?chat|instagram|insta|discord|skype|zoom\s*id|messenger|viber|wechat|imo)\b/gi

const INTENT =
  /\b(call|text|whats\s?app|message|msg|dm|ping|contact|reach)\s*(me|us|him|her|directly|personally|outside|privately)?\b|\b(my|personal|direct)\s*(number|no\.?|mobile|cell|contact|email|mail|id)\b|\boutside\s+(this\s+)?(platform|site|app|class)\b|\b(off|outside)\s*platform\b/gi

const SOCIAL_HANDLE = /(?:^|\s)@[a-z0-9._]{3,30}\b/gi

const URL = /\b(?:https?:\/\/|www\.)[^\s]{4,}|\b[a-z0-9-]+\.(?:com|net|org|in|io|me|co|link)\b(?:\/[^\s]*)?/gi

// A run of 7–15 digits once separators are stripped. Separators allowed inside
// so "98765 43210" and "+91-98765-43210" are one run.
const DIGIT_RUN = /(?:\+?\d[\d\s().\-]{5,18}\d)/g

/**
 * Scan one piece of text.
 * @returns {{clean: boolean, confidence: 'high'|'medium'|'low'|null, hits: Array}}
 */
export function scanText(raw) {
  const original = String(raw || '')
  if (!original.trim()) return { clean: true, confidence: null, hits: [] }

  const text = normalise(original)
  const hits = []
  const add = (kind, match, confidence) => {
    const m = String(match).trim()
    if (m && !hits.some((h) => h.kind === kind && h.match === m)) hits.push({ kind, match: m, confidence })
  }

  // Context flags, read once.
  const hasChannel = CHANNELS.test(text); CHANNELS.lastIndex = 0
  const hasIntent = INTENT.test(text); INTENT.lastIndex = 0

  // 1. Email — never ambiguous.
  for (const m of text.matchAll(EMAIL)) add('email', m[0], 'high')

  // 2. A named messaging channel.
  for (const m of text.matchAll(CHANNELS)) add('channel', m[0], hasIntent ? 'high' : 'medium')

  // 3. Links off the platform.
  for (const m of text.matchAll(URL)) {
    const host = m[0].replace(/^https?:\/\//, '').replace(/^www\./, '')
    if (/^dsatguru\.com/i.test(host) || /^localhost/i.test(host)) continue
    add('link', m[0], /wa\.me|t\.me|instagram|telegram|discord/i.test(host) ? 'high' : 'medium')
  }

  // 4. A social handle.
  for (const m of text.matchAll(SOCIAL_HANDLE)) add('handle', m[0], hasChannel || hasIntent ? 'high' : 'medium')

  // 5. Digit runs — the part that needs the coursework guard.
  const courseworkHere = COURSEWORK.some((re) => re.test(text))
  for (const m of text.matchAll(DIGIT_RUN)) {
    const run = m[0]
    const d = digitsOf(run)
    if (d.length < 7 || d.length > 15) continue
    if (isSatScore(d)) continue
    // A decimal is a maths answer, never a number anyone dials.
    if (/^\s*\d+\.\d+\s*$/.test(run)) continue
    // A run that sits inside a question/page/score phrase is coursework.
    if (courseworkHere && d.length <= 9) continue

    let confidence = 'low'
    // Ten or more digits in a row is a dialling number's shape. SAT answers do
    // not run that long - scores are four digits, question and line references
    // two or three - and the coursework guard above has already removed the
    // cases that do. Seven to nine stays below `high`, because that range is
    // where a long calculation can land.
    if (d.length >= 10) confidence = 'high'
    if (hasIntent || hasChannel) confidence = 'high'
    // A leading + is an international dialling code; nothing in a lesson has one.
    if (/^\s*\+/.test(run) && d.length >= 10) confidence = 'high'
    add('phone', run, confidence)
  }

  // 6. Intent raises whatever else was found.
  if (hasIntent && hits.length) {
    for (const h of hits) if (h.confidence === 'low') h.confidence = 'medium'
  }

  // 7. Explicitly proposing to move off the platform is worth a human look on
  //    its own — the number usually arrives in the next sentence, and by then
  //    the student has it.
  if (!hits.length) {
    const OFF_PLATFORM = /\b(outside|off)\s+(of\s+)?(this\s+)?(platform|site|app|class|here)\b|\bmy\s+(personal|own|direct)\s+(number|contact|email|mail|id)\b|\bcontact\s+me\s+(directly|personally|outside)\b/i
    if (OFF_PLATFORM.test(text)) add('off-platform', text.slice(0, 140), 'medium')
  }

  const rank = { high: 3, medium: 2, low: 1 }
  const confidence = hits.reduce(
    (best, h) => (rank[h.confidence] > rank[best || 'low'] || !best ? h.confidence : best),
    null,
  )

  return { clean: hits.length === 0, confidence, hits }
}

/**
 * What to do about a scan. Kept here so the room, the board and the server all
 * reach the same verdict from the same rules.
 *
 *   suspend  cut the session now — the evidence speaks for itself
 *   review   freeze nothing, alert staff immediately, keep the recording
 *   log      store it and move on
 */
export function verdictFor(scan) {
  if (!scan || scan.clean) return 'none'
  if (scan.confidence === 'high') return 'suspend'
  if (scan.confidence === 'medium') return 'review'
  return 'log'
}

export const GUARD_SOURCES = ['chat', 'whiteboard', 'speech', 'board-text']
