/**
 * Reading handwriting off a live-class whiteboard.
 *
 * ── Why this is not Tesseract ────────────────────────────────────────────────
 *
 * The board used to be read by tesseract.js in the browser, and on handwriting
 * it does not work at all. Measured on a real board — a phone number written
 * with the pen tool, cropped to the ink, thresholded to pure black on white,
 * 1240px wide, which is about as favourable as an input gets:
 *
 *     truth                        7487112376
 *     tesseract, app settings      "Ths H I) AL"   confidence 29
 *     tesseract, digits-only       "21"            confidence  0
 *
 * That is not a tuning problem. Tesseract's models are trained on printed
 * type; joined handwriting is outside what they can do. Splitting the image
 * into one glyph per character does not rescue it either — the digits touch,
 * so a column-gap split found 5 segments in a 10-digit number.
 *
 * So handwriting is read by a vision model instead. Gemini is already this
 * project's vendor for meeting content (it writes the class transcript
 * summaries in app/api/admin/meetings/save-transcript), and it reads
 * handwriting well.
 *
 * ── What is sent ─────────────────────────────────────────────────────────────
 *
 * Only the canvas bitmap: the strokes and nothing else. The tiled e-mail
 * watermark a viewer sees over the board is a DOM overlay and is not part of
 * the canvas, so it is never in the picture that leaves the server.
 *
 * The call is made HERE, on the server, and never from the browser — the
 * browser is the thing being policed, and the key would be readable in it.
 *
 * ── Printed text still uses Tesseract ────────────────────────────────────────
 *
 * A shared screen is rendered type on a flat background, which is exactly what
 * Tesseract is good at, and it is free and runs locally. See lib/meetingOcr.js.
 */

/**
 * Which model reads the board.
 *
 * Measured on a real board - a phone number written with the pen, rendered the
 * way this app sends it: 1100x600, white, the writing occupying about a third
 * of it. Three runs each, temperature 0:
 *
 *     gemini-3.5-flash-lite   3/3 exact   1.7s   1156 tokens
 *     gemini-flash-latest     2/3 exact  12.6s   (one 503)
 *     gemini-3.8-flash        3/3 exact  15.9s   2537 tokens
 *     gemini-3.1-flash-lite   0/3 exact   2.0s   (drops a digit every time)
 *
 * flash-lite wins on all three counts that matter here. The board is sampled
 * every few seconds, so a 16-second read is not usable however accurate it is,
 * and dropping one digit turns a ten-digit number into a nine-digit one, which
 * is below the threshold that acts - a silent miss.
 *
 * FALLBACK exists because this already broke once: the model this started on,
 * gemini-2.5-flash, still appears in the model list but returns 404 "no longer
 * available to new users" for a key issued recently. A retired primary must
 * degrade to a working model rather than taking the guard offline.
 */
const MODEL = 'gemini-3.5-flash-lite'
const FALLBACK = 'gemini-flash-latest'
const endpoint = (model) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`

// Set once a 404 proves the primary is gone for this key, so the cost is one
// failed call for the process rather than one on every board.
let activeModel = MODEL

// Transcribe, do not interpret. A model asked to "read the whiteboard" will
// happily summarise it; the guard needs the characters, in order, verbatim.
const PROMPT = [
  'This image is a classroom whiteboard.',
  'Transcribe every character you can see exactly as written, left to right,',
  'top to bottom. Keep digits, letters, @ and punctuation as they are.',
  'Do not solve, explain, correct or describe anything.',
  'Reply with the transcription only.',
  'If there is nothing legible, reply with exactly: NOTHING',
].join(' ')

/** Roughly 6MB of base64, which is far above anything a board produces. */
const MAX_B64 = 6_000_000

/**
 * Read the characters in a whiteboard snapshot.
 *
 * Never throws: a vision outage must not take the meeting down with it. The
 * caller gets '' and the reason, and the class carries on unwatched rather
 * than breaking.
 *
 * @param {string} dataUrl  "data:image/png;base64,…" from the board canvas
 * @returns {Promise<{ text: string, error: string }>}
 */
export async function readHandwriting(dataUrl) {
  const key = process.env.GEMINI_API_KEY
  if (!key) return { text: '', error: 'GEMINI_API_KEY is not set' }

  const m = /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/.exec(String(dataUrl || ''))
  if (!m) return { text: '', error: 'not a png, jpeg or webp data url' }
  const [, mimeType, data] = m
  if (data.length > MAX_B64) return { text: '', error: 'image too large' }

  const call = (model) =>
    fetch(`${endpoint(model)}?key=${key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: PROMPT }, { inline_data: { mime_type: mimeType, data } }] }],
        generationConfig: {
          // Transcription, not composition. Nothing here should be invented.
          temperature: 0,
          // Generous on purpose. These models think before they answer, and
          // the thinking is spent out of THIS budget - at 256 the answer came
          // back truncated ("871123" for a ten-digit number), or as a stray
          // line of the reasoning instead of the answer. Turning thinking off
          // with `thinkingConfig: { thinkingBudget: 0 }` is not an option
          // either: flash-lite rejects that field outright with a 400.
          maxOutputTokens: 2048,
        },
      }),
    })

  try {
    let res = await call(activeModel)

    // A retired model. Try the fallback once, then stay on it.
    if (res.status === 404 && activeModel !== FALLBACK) {
      console.warn(`guard: ${activeModel} returned 404, falling back to ${FALLBACK}`)
      activeModel = FALLBACK
      res = await call(activeModel)
    }

    if (!res.ok) {
      const body = await res.text().catch(() => '')
      return { text: '', error: `gemini ${res.status}: ${body.slice(0, 300)}` }
    }

    const json = await res.json()
    const parts = json?.candidates?.[0]?.content?.parts || []
    const raw = parts.map((p) => p?.text || '').join(' ')
    const text = String(raw).replace(/\s+/g, ' ').trim()

    if (!text || /^nothing[.!]?$/i.test(text)) return { text: '', error: '' }
    // An empty board still returns stray marks sometimes. Nothing without a
    // digit or an @ can be a contact detail, so it is dropped before it costs
    // a scan or an incident row.
    if (!/[0-9@]/.test(text)) return { text: '', error: '' }

    return { text: text.slice(0, 2000), error: '' }
  } catch (e) {
    return { text: '', error: `gemini request failed: ${e?.message || e}` }
  }
}

/**
 * How many board reads one person is allowed in one room.
 *
 * The board is only sampled when it has changed and only when there is ink on
 * it, so an idle board costs nothing at all. This is the ceiling for the other
 * case: somebody drawing without pause for a whole class.
 *
 * At one read every 3.5 seconds, this is about 90 minutes of UNBROKEN drawing
 * - far more than a real class - and each read is roughly a thousand input
 * tokens, so the worst case is in the region of half a dollar for one person
 * in one meeting. The ordinary case is a small fraction of that. The cap is
 * what stops a tab left open overnight, or a client edited to call this in a
 * loop, from running up a bill.
 */
const MAX_READS_PER_MEETING = 1500
const counts = new Map()

export function takeVisionBudget(userId, roomName) {
  const k = `${userId}:${roomName}`
  const n = (counts.get(k) || 0) + 1
  counts.set(k, n)
  // The process holds one small integer per person per room. Meetings end and
  // the keys stop being touched, so the map is swept rather than left to grow.
  if (counts.size > 5000) counts.clear()
  return n <= MAX_READS_PER_MEETING
}
