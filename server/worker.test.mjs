import test from 'node:test'
import assert from 'node:assert/strict'
import { handle } from './worker.mjs'

const config = {
  SITE_ORIGIN: 'https://site.example',
  INQUIRY_FROM: 'sender@example.test',
  INQUIRY_TO: 'broker@example.test',
  RESEND_API_KEY: 'mock',
  INQUIRY_LIMITER: { limit: async () => ({ success: true }) },
}
const sample = {
  name: 'Test',
  email: 'visitor@example.test',
  subject: 'Property inquiry',
  message: 'Sample message',
  companyWebsite: '',
}
const tour = { preferredDate: '2099-09-09', preferredTime: 'Flexible', timeZone: 'America/Los_Angeles' }
function request(data = {}, opts = {}) {
  return new Request('https://worker.example/inquiry', {
    method: 'POST',
    headers: { Origin: config.SITE_ORIGIN, 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...sample, ...data }),
    ...opts,
  })
}
const unexpected = async () => {
  throw new Error('Unexpected mail call')
}

test('allows only configured web origin and supports preflight', async () => {
  const preflight = await handle(request({}, { method: 'OPTIONS', body: null }), config, unexpected)
  assert.equal(preflight.status, 204)
  assert.equal(preflight.headers.get('Access-Control-Allow-Origin'), config.SITE_ORIGIN)
  assert.equal(
    (await handle(request({}, { headers: { Origin: 'https://other.example' } }), config, unexpected))
      .status,
    403,
  )
})
test('rejects invalid fields, honeypot, dates, forged recipients and header injection', async () => {
  for (const item of [
    { email: 'bad' },
    { subject: 'Hi\nCc: other@example.test' },
    { companyWebsite: 'spam' },
    { name: '  ' },
    { message: 'x'.repeat(901) },
    { to: 'other@example.test' },
    { ...tour, preferredDate: '2099-02-30' },
    { ...tour, preferredDate: '2000-01-01' },
    { preferredTime: 'noon' },
  ]) {
    assert.equal((await handle(request(item), config, unexpected)).status, 400)
  }
})
test('blocks unconfigured or rate-limited requests', async () => {
  assert.equal((await handle(request(), { ...config, RESEND_API_KEY: '' }, unexpected)).status, 503)
  assert.equal(
    (
      await handle(
        request(),
        { ...config, INQUIRY_LIMITER: { limit: async () => ({ success: false }) } },
        unexpected,
      )
    ).status,
    429,
  )
})
test('uses fixed recipients and waits for a provider acknowledgement', async () => {
  for (const item of [{}, tour]) {
    let mail
    const result = await handle(request(item), config, async (_, opts) => {
      mail = JSON.parse(opts.body)
      return Response.json({ id: 'fake' })
    })
    assert.deepEqual(await result.json(), { ok: true })
    assert.deepEqual(mail.to, [config.INQUIRY_TO])
    assert.equal(mail.from, config.INQUIRY_FROM)
    assert.equal(mail.reply_to, sample.email)
    assert.equal(mail.text.includes(tour.preferredDate), item === tour)
  }
  const rejected = await handle(request(), config, async () => Response.json({ error: 'not accepted' }))
  assert.equal(rejected.status, 502)
  assert.deepEqual(await rejected.json(), { ok: false })
})
