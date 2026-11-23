/**
 * The audit trail for a live class: what each person clicked and typed.
 *
 * ── What it records ──────────────────────────────────────────────────────────
 *
 *   click   every button, tab and control, by the label a human would read
 *   key     every key press, including the ones that delete what was typed
 *   mic/cam/share/board/chat   the meeting actions themselves
 *   tab     leaving the tab and coming back
 *   join/leave
 *
 * The deletions matter as much as the typing. Someone who types a phone number
 * into the chat and then backspaces it away has still shown it on their own
 * screen - and in a screen share, to everyone.
 *
 * ── What it will not record, ever ────────────────────────────────────────────
 *
 * Keys pressed in a password field, and the contents of one. That check
 * happens HERE, before anything is queued, so a password cannot reach the
 * network even if the server were careless. There is no audit question worth
 * holding someone's password to answer.
 *
 * ── Why it batches ───────────────────────────────────────────────────────────
 *
 * A person typing produces events faster than any sane request rate. Events go
 * into an array and leave every few seconds, or when the array fills, or when
 * the page goes away - that last one with `keepalive`, because an ordinary
 * fetch is cancelled on unload and the end of a session is exactly the part
 * worth keeping.
 */

const FLUSH_MS = 5000
const FLUSH_AT = 40
const MAX_QUEUE = 500          // a network outage must not grow without bound
const MAX_DETAIL = 80

/** True for a field whose contents must never be logged. */
function isSecret(el) {
  if (!el) return false
  const type = String(el.type || '').toLowerCase()
  if (type === 'password') return true
  const name = String(el.name || el.id || '').toLowerCase()
  if (/pass|pwd|otp|secret|token|card|cvv|cvc/.test(name)) return true
  const auto = String(el.autocomplete || '').toLowerCase()
  if (auto.includes('password') || auto.includes('cc-')) return true
  return false
}

/** What a human would call the thing that was clicked. */
function labelFor(target) {
  let el = target
  for (let i = 0; el && i < 5; i++) {
    if (el.dataset && el.dataset.log) return el.dataset.log
    const role = el.getAttribute ? el.getAttribute('role') : null
    const tag = String(el.tagName || '').toLowerCase()
    if (tag === 'button' || tag === 'a' || role === 'button' || tag === 'input' || tag === 'select') {
      const aria = el.getAttribute('aria-label')
      const title = el.getAttribute('title')
      const text = (el.innerText || el.value || '').trim().replace(/\s+/g, ' ')
      const name = aria || title || text || el.getAttribute('name') || tag
      return String(name).slice(0, MAX_DETAIL)
    }
    el = el.parentElement
  }
  // Nothing interactive. Rather than record "div" - which tells a reader
  // nothing - look for the nearest thing that was given a name, so a click on
  // the board or a video tile still says where it landed.
  el = target
  for (let i = 0; el && i < 6; i++) {
    const named = (el.dataset && el.dataset.log)
      || (el.getAttribute && (el.getAttribute('aria-label') || el.getAttribute('title')))
      || el.id
    if (named) return String(named).slice(0, MAX_DETAIL)
    el = el.parentElement
  }
  const tag = String(target && target.tagName ? target.tagName : 'unknown').toLowerCase()
  return tag
}

/** Which field something was typed into, so a key has context. */
function fieldFor(el) {
  if (!el) return ''
  // Only name a field when something was actually being typed INTO. Focus
  // usually sits on whatever was clicked last, so naming it unconditionally
  // produced lines like "button: [Alt]" - which reads as though Alt were
  // typed into a button, when nothing was being typed at all.
  const tag = String(el.tagName || '').toLowerCase()
  const typeable = tag === 'input' || tag === 'textarea' || tag === 'select'
    || el.isContentEditable === true
  if (!typeable) return ''
  const n = el.getAttribute?.('aria-label')
    || el.getAttribute?.('placeholder')
    || el.getAttribute?.('name')
    || el.id
    || tag
  return String(n || '').slice(0, 40)
}

const newSessionId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

/**
 * Start recording. Returns the handle the meeting holds on to.
 *
 * @param {object} opts
 * @param {string} opts.roomName
 * @param {string} opts.meetingTitle
 * @param {string} opts.authKey     localStorage key holding the JWT
 * @param {string} opts.userName    fallback name, used for guests
 * @param {boolean} opts.isHost
 */
export function createMeetingLogger({ roomName, meetingTitle, authKey, userName, isHost }) {
  if (typeof window === 'undefined') return null

  let sessionId = newSessionId()
  const startedAt = Date.now()
  let queue = []
  let timer = null
  let sending = false
  let stopped = false
  let detached = []

  const push = (k, d) => {
    if (stopped) return
    queue.push({ t: Date.now() - startedAt, k, d: String(d == null ? '' : d).slice(0, MAX_DETAIL) })
    // Drop the OLDEST on overflow. The recent past is what an incident is
    // about, and keeping the first 500 events of a dead connection is useless.
    if (queue.length > MAX_QUEUE) queue = queue.slice(-MAX_QUEUE)
    if (queue.length >= FLUSH_AT) void flush()
  }

  async function flush(final = false) {
    if (sending || !queue.length) return
    sending = true
    const batch = queue
    queue = []
    try {
      const token = window.localStorage.getItem(authKey)
      const res = await fetch('/api/meetings/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({
          roomName,
          meetingTitle: meetingTitle || '',
          sessionId,
          name: userName || '',
          isHost: !!isHost,
          startedAt,
          events: batch,
          final,
        }),
        keepalive: final,
      })
      const data = await res.json().catch(() => ({}))
      // The session document is at its ceiling; continue in a fresh one rather
      // than quietly dropping the rest of the class.
      if (data && data.full) sessionId = newSessionId()
    } catch {
      // Put them back so a blip does not lose the trail, but never let the
      // backlog outgrow the cap.
      queue = batch.concat(queue).slice(-MAX_QUEUE)
    } finally {
      sending = false
    }
  }

  const on = (target, type, fn, opts) => {
    target.addEventListener(type, fn, opts)
    detached.push(() => target.removeEventListener(type, fn, opts))
  }

  /** How a key press reads, modifiers and all: "a", "[Shift]", "[Ctrl+v]". */
  function keyLabel(e) {
    const key = e.key
    if (!key) return ''
    const mods = []
    if (e.ctrlKey && key !== 'Control') mods.push('Ctrl')
    if (e.altKey && key !== 'Alt') mods.push('Alt')
    if (e.shiftKey && key !== 'Shift' && key.length !== 1) mods.push('Shift')
    if (e.metaKey && key !== 'Meta') mods.push('Win')
    // A lone printable character with no modifier is recorded as itself, so a
    // typed word reads as a typed word rather than a column of brackets.
    // Space is the exception: it is one character wide and would be logged as
    // a blank, which reads as nothing at all.
    if (!mods.length && key.length === 1 && key !== ' ') return key
    const base = key === ' ' ? 'Space' : key
    return `[${mods.concat(base).join('+')}]`
  }

  /**
   * Start watching.
   *
   * Everything hangs off `document` and `window`, not off the meeting's own
   * element. That was the bug in the first version: a keydown goes to whatever
   * has FOCUS, and when focus is not inside a field it never passes through
   * the meeting div at all - so most key presses were simply never seen. The
   * logger only exists while the meeting is mounted, so document scope is the
   * meeting's scope anyway.
   */
  function attach() {
    on(document, 'click', (e) => push('click', labelFor(e.target)), true)
    on(document, 'contextmenu', (e) => push('click', `right-click on ${labelFor(e.target)}`), true)

    on(document, 'keydown', (e) => {
      // Holding a key down repeats it dozens of times a second. That is one
      // press, not fifty.
      if (e.repeat) return
      if (isSecret(e.target)) return
      const what = keyLabel(e)
      if (!what) return
      const field = fieldFor(e.target)
      push('key', field ? `${field}: ${what}` : what)
    }, true)

    // Pasting is how a number arrives without being typed at all.
    for (const type of ['copy', 'cut', 'paste']) {
      on(document, type, (e) => {
        if (isSecret(e.target)) { push('key', `[${type}] in a hidden field`); return }
        let text = ''
        try {
          text = type === 'paste'
            ? String(e.clipboardData?.getData('text') || '')
            : String(window.getSelection?.() || '')
        } catch { /* a clipboard the page may not read */ }
        push('key', text ? `[${type}] "${text.slice(0, 60)}"` : `[${type}]`)
      }, true)
    }

    // Switching browser TABS. Fires on both leaving and returning.
    on(document, 'visibilitychange', () => {
      push('tab', document.hidden ? 'switched to another browser tab' : 'came back to the class')
    })

    // Leaving the BROWSER - another application, Alt+Tab, a second monitor.
    // Alt+Tab itself cannot be read as a key press: Windows takes it before
    // the page sees it. Losing the window is the part that can be seen, and it
    // is the part that actually answers "did they go somewhere else".
    //
    // Guarded on `document.hidden` so a tab switch is not recorded twice -
    // that fires blur as well, and visibilitychange above already named it.
    on(window, 'blur', () => {
      if (!document.hidden) push('tab', 'left the browser window (another app or window)')
    })
    on(window, 'focus', () => {
      if (!document.hidden) push('tab', 'came back to the browser window')
    })
    // The end of a session is the part worth keeping, and an ordinary fetch is
    // cancelled on unload - hence keepalive and a final flag.
    on(window, 'pagehide', () => { push('leave', 'page closed'); void flush(true) })
  }

  timer = setInterval(() => { void flush() }, FLUSH_MS)

  push('join', isHost ? 'joined as host' : 'joined')

  return {
    attach,
    /** Record a meeting action: logger.log('mic', 'muted') */
    log: push,
    flush: () => flush(),
    stop() {
      if (stopped) return
      push('leave', 'left the meeting')
      clearInterval(timer)
      detached.forEach((off) => { try { off() } catch {} })
      detached = []
      // Only `push` is gated on this, so the last send still goes.
      stopped = true
      void flush(true)
    },
  }
}
