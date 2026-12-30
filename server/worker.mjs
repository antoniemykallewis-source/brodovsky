// Optional Cloudflare Worker. Set all credentials on the Worker, never in Vite.
const byteLimit = 8192
const zone = 'America/Los_Angeles'
const times = ['Flexible', '9 am – noon', 'Noon – 3 pm', '3 pm – 5 pm']
const fields = new Set([
  'name',
  'kind',
  'phone',
  'email',
  'subject',
  'message',
  'companyWebsite',
  'preferredDate',
  'preferredTime',
  'timeZone',
])

function line(value, max) {
  return (
    typeof value === 'string' &&
    value.length <= max &&
    !!value.trim() &&
    !/[\p{Cc}\p{Zl}\p{Zp}]/u.test(value)
  )
}

function address(value) {
  return line(value, 254) && /^[a-z\d.!#$%&'*+/=?^_`{|}~-]+@[a-z\d-]+(?:\.[a-z\d-]+)+$/i.test(value)
}

function phone(value) {
  if (!line(value, 32) || !/^\+?[\d ().-]+$/.test(value)) return false
  const digits = value.replace(/\D/g, '').length
  return digits >= 10 && digits <= 15
}

function valid(input) {
  if (!input || typeof input !== 'object' || Object.keys(input).some((key) => !fields.has(key)))
    return false
  if (
    input.companyWebsite !== '' ||
    !line(input.name, 100) ||
    !['question', 'callback', 'tour'].includes(input.kind) ||
    (input.kind === 'callback' ? !phone(input.phone) : !!input.phone && !phone(input.phone)) ||
    ((input.kind !== 'callback' || input.email !== '') && !address(input.email)) ||
    !line(input.subject, 180)
  )
    return false
  if (typeof input.message !== 'string' || !input.message.trim() || input.message.length > 1600)
    return false
  const { preferredDate: day, preferredTime, timeZone } = input
  if (input.kind === 'question')
    return day === undefined && preferredTime === undefined && timeZone === undefined
  if (
    timeZone !== zone ||
    !times.includes(preferredTime) ||
    typeof day !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(day)
  )
    return false
  const date = new Date(day + 'T00:00:00Z')
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: zone }).format(new Date())
  return Number.isFinite(date.valueOf()) && date.toISOString().startsWith(day) && day >= today
}

async function readForm(request) {
  if (!request.body) return null
  const reader = request.body.getReader()
  const bytes = new Uint8Array(byteLimit)
  let length = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    if (length + value.byteLength > byteLimit) {
      await reader.cancel()
      return null
    }
    bytes.set(value, length)
    length += value.byteLength
  }
  return JSON.parse(new TextDecoder().decode(bytes.subarray(0, length)))
}

export async function handle(request, env, send = fetch) {
  const headers = new Headers({ 'Cache-Control': 'no-store', Vary: 'Origin' })
  const reply = (status) => Response.json({ ok: status === 200 }, { status, headers })
  if (new URL(request.url).pathname !== '/inquiry') return reply(404)
  const origin = request.headers.get('Origin')
  if (!origin || origin !== env.SITE_ORIGIN || !origin.startsWith('https://')) return reply(403)
  headers.set('Access-Control-Allow-Origin', origin)
  if (request.method === 'OPTIONS') {
    headers.set('Access-Control-Allow-Methods', 'POST')
    headers.set('Access-Control-Allow-Headers', 'Content-Type')
    return new Response(null, { status: 204, headers })
  }
  if (request.method !== 'POST') return reply(405)
  if (!/^application\/json(?:;|$)/i.test(request.headers.get('Content-Type') || '')) return reply(415)
  if (Number(request.headers.get('Content-Length')) > byteLimit) return reply(413)
  if (!env.RESEND_API_KEY || !address(env.INQUIRY_FROM) || !address(env.INQUIRY_TO)) return reply(503)
  try {
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown'
    const result = await env.INQUIRY_LIMITER.limit({ key: ip })
    if (!result.success) return reply(429)
  } catch {
    return reply(503)
  }

  const input = await readForm(request).catch(() => null)
  if (!valid(input)) return reply(400)
  const requested = input.preferredDate
    ? '\nRequested ' +
      (input.kind === 'callback' ? 'call' : 'tour') +
      ': ' +
      input.preferredDate +
      ', ' +
      input.preferredTime +
      ' (Pacific)'
    : ''
  try {
    const response = await send('https://api.resend.com/emails', {
      method: 'POST',
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
      headers: { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.INQUIRY_FROM,
        to: [env.INQUIRY_TO],
        ...(input.email && { reply_to: input.email }),
        subject: 'Brodovsky inquiry — ' + input.subject.trim(),
        text:
          'From: ' +
          input.name.trim() +
          (input.email ? ' <' + input.email + '>' : '') +
          (input.phone ? '\nPhone: ' + input.phone : '') +
          requested +
          '\n\n' +
          input.message.trim(),
      }),
    })
    if (!response.ok || !(await response.json()).id) return reply(502)
    return reply(200)
  } catch {
    return reply(502)
  }
}

export default { fetch: (request, env) => handle(request, env) }
