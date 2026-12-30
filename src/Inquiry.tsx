import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, Check, Copy, Mail, Phone, X } from 'lucide-react'
import { company, type Listing, fullAddress } from './content'
import './inquiry.css'

type Props = { item?: Listing; subject: string; back?: () => void; close: () => void }
type RequestType = 'question' | 'callback' | 'tour'
type Draft = {
  name: string
  phone: string
  email: string
  message: string
  day: string
  time: string
  kind: RequestType
}
type Status = 'idle' | 'sending' | 'sent' | 'draft' | 'error'

// Keep unsent work through navigation, without writing personal details to storage.
const drafts = new Map<string, Draft>()
const endpoint = import.meta.env.VITE_INQUIRY_ENDPOINT?.trim()
const bookingURL = import.meta.env.VITE_BOOKING_URL?.trim()
const options = { question: 'Email', callback: 'Callback', tour: 'Tour' }
const requests = { question: 'Property inquiry', callback: 'Callback request', tour: 'Tour request' }
const prompts: Record<string, string> = {
  'Tenant representation': 'Where do you want to open, and how much space do you need?',
  'Landlord representation': 'Tell Mike about your property and your ideal tenant.',
  'Investment sales': 'What are you looking to buy or sell?',
  'Property management': 'What do you need help managing?',
}

function today() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Los_Angeles' }).format(new Date())
}

export function Inquiry({ item, subject, back, close }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const controller = useRef<AbortController | null>(null)
  const topic = subject.replace(/^(call:|tour:|request a tour\b:?)/i, '').trim()
  const [draft, setDraft] = useState<Draft>(
    () =>
      drafts.get(subject) ?? {
        name: '',
        phone: '',
        email: '',
        message: '',
        day: '',
        time: 'Flexible',
        kind: /^call:/i.test(subject)
          ? 'callback'
          : /^(tour:|request a tour\b)/i.test(subject)
            ? 'tour'
            : 'question',
      },
  )
  const [status, setStatus] = useState<Status>('idle')
  const [copy, setCopy] = useState<'ready' | 'copied' | 'manual'>('ready')
  const { kind } = draft
  const scheduled = kind !== 'question'
  const callback = kind === 'callback'
  const sending = status === 'sending'
  const title = callback ? 'Request a callback' : scheduled ? 'Request a tour' : 'Ask Mike a question'
  const emailSubject = [requests[kind], topic].filter(Boolean).join(' — ').slice(0, 180)
  const details = topic ? 'Regarding ' + topic + '\n\n' : ''
  const message =
    details +
    (draft.message.trim() || (callback ? 'Please call me.' : 'I’d like to arrange a property tour.'))
  const when = scheduled
    ? '\n\nPreferred ' +
      (callback ? 'call' : 'tour') +
      ' date: ' +
      draft.day +
      '\nPacific time: ' +
      draft.time
    : ''
  const signOff = [draft.name, draft.phone, draft.email]
    .map((s) => s.trim())
    .filter(Boolean)
    .join('\n')
  const body = 'Hi Mike,\n\n' + message + when + '\n\n' + signOff
  const email = 'mailto:' + company.email + '?subject=' + encodeURIComponent(emailSubject)
  const mailto = email + '&body=' + encodeURIComponent(body)

  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => {
      controller.current?.abort()
      el.close()
    }
  }, [])

  function update(values: Partial<Draft>) {
    if (values.kind)
      dialog.current
        ?.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input,textarea')
        .forEach((el) => el.setCustomValidity(''))
    const next = { ...draft, ...values }
    drafts.set(subject, next)
    setDraft(next)
    setStatus('idle')
    setCopy('ready')
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    if (sending || new FormData(form).get('companyWebsite')) return
    const phone = draft.phone.trim()
    const number = phone.replace(/\D/g, '')
    const invalid = phone && (!/^\+?[\d ().-]+$/.test(phone) || number.length < 10 || number.length > 15)
    for (const field of form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
      'input,textarea',
    )) {
      field.setCustomValidity(
        field.required && !field.value.trim()
          ? 'Please fill out this field.'
          : field.name === 'phone' && invalid
            ? 'Enter a phone number including the area code.'
            : '',
      )
      if (!field.reportValidity()) return
    }
    if (!endpoint) {
      setStatus('draft')
      window.location.href = mailto
      return
    }
    setStatus('sending')
    const request = new AbortController()
    controller.current = request
    const timeout = window.setTimeout(() => request.abort(), 15000)
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          kind,
          name: draft.name.trim(),
          email: draft.email.trim(),
          phone,
          subject: emailSubject,
          message,
          companyWebsite: '',
          ...(scheduled && {
            preferredDate: draft.day,
            preferredTime: draft.time,
            timeZone: 'America/Los_Angeles',
          }),
        }),
        redirect: 'error',
        signal: request.signal,
      })
      if (!response.ok || (await response.json()).ok !== true) throw new Error('Unconfirmed')
      drafts.delete(subject)
      setStatus('sent')
      dialog.current?.scrollTo(0, 0)
    } catch {
      setStatus('error')
    } finally {
      window.clearTimeout(timeout)
    }
  }

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(body)
      setCopy('copied')
    } catch {
      setCopy('manual')
    }
  }

  return (
    <dialog
      ref={dialog}
      className="inquiry"
      aria-labelledby="inq-heading"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="inq-body">
        <div className="inq-top">
          {back ? (
            <button type="button" onClick={back}>
              <ArrowLeft size={17} />
              Back
            </button>
          ) : (
            <span>Mike Brodovsky</span>
          )}
          <button type="button" onClick={close} aria-label="Close inquiry">
            <X size={23} />
          </button>
        </div>
        <h2 id="inq-heading">{status === 'sent' ? 'Request sent' : title}</h2>
        <div className="inq-contact">
          <a href={company.call}>
            <Phone size={16} />
            {company.phone}
          </a>
          <a href={email}>
            <Mail size={17} />
            {company.email}
          </a>
          {!endpoint && (
            <a className="inq-online" href={company.online} target="_blank" rel="noreferrer">
              916CRE web form
            </a>
          )}
        </div>
        {status === 'sent' ? (
          <div className="inq-receipt" role="status">
            <p>
              Thanks, {draft.name}. Mike can reach you at {callback ? draft.phone : draft.email}.
              {scheduled ? ' Please wait for Mike to confirm your preferred time.' : ''}
            </p>
            <button className="inq-submit" onClick={close}>
              Done <Check size={18} />
            </button>
          </div>
        ) : (
          <>
            <div role="group" aria-label="Request type" className="inq-tabs">
              {(Object.keys(options) as RequestType[]).map((type) => (
                <button
                  type="button"
                  key={type}
                  disabled={sending}
                  aria-pressed={kind === type}
                  onClick={() => update({ kind: type })}
                >
                  {options[type]}
                </button>
              ))}
            </div>
            {item && topic.includes(item.name) ? (
              <div className="inq-property">
                <img src={item.thumbnail} alt="" />
                <div>
                  <strong>{topic}</strong>
                  <span>{fullAddress(item)}</span>
                </div>
              </div>
            ) : (
              topic && <p className="inq-topic">{topic}</p>
            )}
            {scheduled && bookingURL?.startsWith('https://') && (
              <a className="inq-book" href={bookingURL} target="_blank" rel="noopener noreferrer">
                View available times
              </a>
            )}
            <form
              onSubmit={submit}
              aria-busy={sending}
              onInput={(event) => {
                if (
                  event.target instanceof HTMLInputElement ||
                  event.target instanceof HTMLTextAreaElement
                )
                  event.target.setCustomValidity('')
              }}
            >
              <fieldset disabled={sending}>
                <label className="inq-wide">
                  Your name
                  <input
                    required
                    name="name"
                    autoComplete="name"
                    value={draft.name}
                    maxLength={100}
                    onChange={(e) => update({ name: e.target.value })}
                  />
                </label>
                <label>
                  Email {callback && <span>(optional)</span>}
                  <input
                    type="email"
                    name="email"
                    autoComplete="email"
                    required={!callback}
                    value={draft.email}
                    maxLength={254}
                    onChange={(e) => update({ email: e.target.value })}
                  />
                </label>
                <label>
                  Phone {!callback && <span>(optional)</span>}
                  <input
                    type="tel"
                    name="phone"
                    autoComplete="tel"
                    required={callback}
                    value={draft.phone}
                    maxLength={32}
                    onChange={(e) => update({ phone: e.target.value })}
                  />
                </label>
                {scheduled && (
                  <>
                    <label>
                      Preferred date
                      <input
                        required
                        type="date"
                        min={today()}
                        name="day"
                        value={draft.day}
                        onChange={(e) => update({ day: e.target.value })}
                      />
                    </label>
                    <label>
                      Time (Pacific)
                      <select
                        name="time"
                        value={draft.time}
                        onChange={(e) => update({ time: e.target.value })}
                      >
                        {['Flexible', '9 am – noon', 'Noon – 3 pm', '3 pm – 5 pm'].map((slot) => (
                          <option key={slot}>{slot}</option>
                        ))}
                      </select>
                    </label>
                  </>
                )}
                <label className="inq-wide">
                  Message {scheduled && <span>(optional)</span>}
                  <textarea
                    required={!scheduled}
                    name="message"
                    rows={scheduled ? 2 : 3}
                    value={draft.message}
                    maxLength={900}
                    placeholder={
                      prompts[topic] ||
                      (kind === 'tour'
                        ? 'Which property or area would you like to see?'
                        : 'How can Mike help?')
                    }
                    onChange={(e) => update({ message: e.target.value })}
                  />
                </label>
                <input
                  className="inq-trap"
                  name="companyWebsite"
                  aria-hidden="true"
                  tabIndex={-1}
                  autoComplete="off"
                />
                <button type="submit" className="inq-submit inq-wide">
                  {sending
                    ? 'Sending…'
                    : !endpoint
                      ? 'Open email draft'
                      : scheduled
                        ? 'Send request'
                        : 'Send message'}
                </button>
              </fieldset>
              <div className="inq-help" role="status">
                {status === 'error' ? (
                  <p>
                    Delivery couldn’t be confirmed. <a href={mailto}>Open an email draft</a> or call
                    Mike.
                  </p>
                ) : (
                  !endpoint && (
                    <p>
                      {status === 'draft'
                        ? 'Send the draft in your email app. If it didn’t open, copy your message below.'
                        : 'Review and send the draft in your email app.'}
                    </p>
                  )
                )}
                {scheduled && <p>Mike will need to confirm the time.</p>}
                {['draft', 'error'].includes(status) && (
                  <button type="button" onClick={copyMessage}>
                    {copy === 'copied' ? (
                      <>
                        <Check size={16} /> Message copied
                      </>
                    ) : (
                      <>
                        <Copy size={16} /> Copy message
                      </>
                    )}
                  </button>
                )}
                {copy === 'manual' && (
                  <textarea
                    aria-label="Select and copy your message"
                    readOnly
                    rows={4}
                    value={body}
                    onFocus={(e) => e.target.select()}
                  />
                )}
              </div>
            </form>
          </>
        )}
      </div>
    </dialog>
  )
}
