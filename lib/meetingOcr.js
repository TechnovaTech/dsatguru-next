/**
 * Reading text out of pictures in a live class.
 *
 * ── What this handles, and what it does not ──────────────────────────────────
 *
 * This is Tesseract, and Tesseract is trained on printed type. On a SHARED
 * SCREEN - rendered text on a flat background - it is reliable, free, and runs
 * locally, so nothing leaves the machine. That is what it is used for.
 *
 * It is NOT used for the whiteboard any more. On handwriting it does not work
 * at all: a phone number written with the pen tool, cropped to the ink and
 * thresholded to pure black on white, came back as "Ths H I) AL". Handwriting
 * is read server-side by lib/meetingVision.js instead.
 *
 * ── Consequences ─────────────────────────────────────────────────────────────
 *
 * Text found here is reported with `ocr: true`. That flag no longer caps the
 * outcome - a number read off a shared screen can suspend, on the same terms
 * as one that was typed - so it is recorded on every incident instead, which
 * is what makes an overturned case traceable back to a misread.
 *
 * ── Cost ────────────────────────────────────────────────────────────────────
 *
 * The worker and its language data are ~15MB, fetched once, lazily, and only
 * on the machine doing the sharing. Nothing is downloaded for a student who is
 * just watching. Recognition runs in a worker, so it never blocks the call.
 */

let workerPromise = null

/** One worker for the page, created the first time something needs reading. */
async function getWorker() {
  if (workerPromise) return workerPromise
  workerPromise = (async () => {
    const { createWorker } = await import('tesseract.js')
    const worker = await createWorker('eng')
    // Everything that could carry a number or an address. Restricting the set
    // cuts the misreads that come from Tesseract reaching for rare glyphs.
    await worker.setParameters({
      tessedit_char_whitelist:
        '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ@._+-() ',
    })
    return worker
  })().catch((e) => {
    // A failed load must not be retried on every frame.
    console.error('OCR worker failed to load:', e?.message)
    workerPromise = null
    return null
  })
  return workerPromise
}

/**
 * Read a canvas, image or video frame.
 * @returns {Promise<string>} the text found, or '' if nothing / unavailable
 */
export async function readImage(source) {
  try {
    const worker = await getWorker()
    if (!worker || !source) return ''
    const { data } = await worker.recognize(source)
    const text = String(data?.text || '').replace(/\s+/g, ' ').trim()
    // Tesseract returns noise for an empty board: a handful of stray marks it
    // reads as punctuation. Anything with no digit and no @ cannot be a
    // contact detail, so it is dropped before it reaches the network.
    if (!/[0-9@]/.test(text)) return ''
    return text
  } catch (e) {
    console.error('OCR failed:', e?.message)
    return ''
  }
}

/**
 * Copy a canvas onto an opaque white background, scaled to `maxWidth`.
 *
 * A drawing canvas is TRANSPARENT where nothing has been drawn. The white a
 * viewer sees is the element's CSS background, which is not part of the
 * bitmap. Hand that bitmap to a recogniser and the transparent pixels come
 * through as black, so a board of black ink arrives as black on black and
 * reads as nothing - which is exactly why writing on the board never tripped
 * the guard.
 *
 * @returns {HTMLCanvasElement|null}
 */
export function flattenToWhite(source, maxWidth = 1100) {
  if (!source || !source.width || !source.height) return null
  const scale = Math.min(1, maxWidth / source.width)
  const c = document.createElement('canvas')
  c.width = Math.max(1, Math.round(source.width * scale))
  c.height = Math.max(1, Math.round(source.height * scale))
  const ctx = c.getContext('2d')
  if (!ctx) return null
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, c.width, c.height)
  ctx.drawImage(source, 0, 0, c.width, c.height)
  return c
}

/**
 * Is there enough ink on this canvas to be worth reading?
 *
 * Sampled on a grid rather than per-pixel: a full scan of a board-sized canvas
 * every few seconds is real work on a laptop that is also encoding video.
 * Blank and near-blank boards are the common case and are rejected here,
 * before anything is encoded or sent.
 */
export function hasInk(canvas, minPixels = 40) {
  try {
    const ctx = canvas.getContext('2d')
    if (!ctx) return false
    const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height)
    let found = 0
    const step = 3
    for (let y = 0; y < height; y += step) {
      const row = y * width * 4
      for (let x = 0; x < width; x += step) {
        const i = row + x * 4
        // Opaque and darker than near-white.
        if (data[i + 3] > 128 && (data[i] + data[i + 1] + data[i + 2]) < 600) {
          if (++found >= minPixels) return true
        }
      }
    }
    return false
  } catch {
    // A tainted canvas throws here. Assume there is something to read rather
    // than silently going blind.
    return true
  }
}

/** Draw a video track's current frame to a canvas, at a size OCR can read. */
export function frameFromVideo(video, maxWidth = 1280) {
  if (!video || !video.videoWidth) return null
  const scale = Math.min(1, maxWidth / video.videoWidth)
  const c = document.createElement('canvas')
  c.width = Math.round(video.videoWidth * scale)
  c.height = Math.round(video.videoHeight * scale)
  const ctx = c.getContext('2d')
  if (!ctx) return null
  ctx.drawImage(video, 0, 0, c.width, c.height)
  return c
}

/**
 * Run `fn` no more often than `everyMs`, and never while the previous run is
 * still going. OCR takes a second or more; without this a 10s interval on a
 * slow machine would queue up behind itself until the tab died.
 */
export function makePacer(everyMs) {
  let busy = false
  let lastRun = 0
  return async (fn) => {
    const now = Date.now()
    if (busy || now - lastRun < everyMs) return
    busy = true
    try {
      await fn()
    } finally {
      busy = false
      lastRun = Date.now()
    }
  }
}

/** Release the worker. Called when the meeting closes. */
export async function disposeOcr() {
  const p = workerPromise
  workerPromise = null
  try {
    const worker = await p
    await worker?.terminate()
  } catch { /* already gone */ }
}
