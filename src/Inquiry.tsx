import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowUpRight, Check, Copy, Mail, Phone, X } from 'lucide-react'
import { company, demoListings, listings } from './content'
import './inquiry.css'

type Props = { subject: string; back?: () => void; close: () => void }
type Draft = { name: string; email: string; message: string; day: string; time: string }
type Status = 'idle' | 'sending' | 'sent' | 'draft' | 'error'

// Keep unsent work across dialog changes without saving personal data to disk.
const drafts = new Map<string, Draft>()
const endpoint = import.meta.env.VITE_INQUIRY_ENDPOINT?.trim()
const servicePrompts: Record<string, string> = {
  'Tenant Representation': 'What type of space do you need, where, and by when?',
  'Landlord Representation': 'Tell Mike about your building, available space, and ideal tenant.',
  'Investment Sales': 'What are you hoping to buy or sell, and in which market?',
  'Property Management': 'Which property needs management and what would you like help with?',
}

function today() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Los_Angeles' }).format(new Date())
}

function details(subject: string) {
  if (subject.startsWith('Saved properties: ')) {
    const choices = subject.slice('Saved properties: '.length)
    return {
      tour: false,
      sample: undefined,
      title: 'Your saved properties',
      topic: choices,
      message: demoListings
        ? 'I’m looking for properties similar to these examples. Could you let me know what’s available?'
        : 'Could you confirm availability and tell me more about these properties?',
      emailSubject: 'Saved properties — ' + choices,
    }
  }
  const tour = /^(tour:|request a tour\b)/i.test(subject)
  const name = tour ? subject.replace(/^(tour:|request a tour:?)/i, '').trim() : subject
  const listing = listings.find((item) => item.name === name)
  const sample = demoListings && listing
  const title = tour
    ? sample
      ? 'Tour similar properties'
      : 'Request a tour'
    : sample
      ? 'Find a similar property'
      : 'Get in touch'
  const topic = sample ? `Properties like ${name}` : name || 'Commercial real estate'
  const request = tour ? 'I’d like to tour' : 'I’m interested in'
  const message = sample
    ? `${request} available properties in ${listing.city} similar to ${name} (${listing.size}).`
    : listing
      ? `${request} ${name}.`
      : ''
  return { tour, sample, title, topic, message, emailSubject: tour ? 'Tour request — ' + topic : topic }
}

export function Inquiry({ subject, back, close }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const controller = useRef<AbortController | null>(null)
  const { tour, sample, title, topic, message, emailSubject } = details(subject)
  const [draft, setDraft] = useState<Draft>(
    () =>
      drafts.get(subject) ?? {
        name: '',
        email: '',
        message,
        day: '',
        time: 'Flexible',
      },
  )
  const [status, setStatus] = useState<Status>('idle')
  const [copy, setCopy] = useState<'ready' | 'copied' | 'manual'>('ready')
  const sending = status === 'sending'
  const when = tour ? `\n\nPreferred tour date: ${draft.day}\nTime (Pacific): ${draft.time}` : ''
  const body = `Hi Mike,\n\n${draft.message.trim()}${when}\n\n${draft.name.trim()}\n${draft.email.trim()}`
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

  function update(key: keyof Draft, value: string) {
    const next = { ...draft, [key]: value }
    drafts.set(subject, next)
    setDraft(next)
    setStatus('idle')
    setCopy('ready')
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    if (sending || new FormData(form).get('companyWebsite')) return
    for (const field of form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[required]')) {
      field.setCustomValidity(field.value.trim() ? '' : 'Please fill out this field.')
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
          name: draft.name.trim(),
          email: draft.email.trim(),
          subject: emailSubject,
          message: draft.message.trim(),
          companyWebsite: '',
          ...(tour && {
            preferredDate: draft.day,
            preferredTime: draft.time,
            timeZone: 'America/Los_Angeles',
          }),
        }),
        redirect: 'error',
        signal: request.signal,
      })
      // Require explicit acknowledgement so a site fallback page cannot mimic a delivery.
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
      aria-labelledby="inquiry-title"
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
              <ArrowLeft size={16} /> Back to listing
            </button>
          ) : (
            <span className="eyebrow">Brodovsky CRE</span>
          )}
          <button type="button" onClick={close} aria-label="Close inquiry">
            <X size={21} />
          </button>
        </div>
        <h2 id="inquiry-title">{status === 'sent' ? 'Request received' : title}</h2>
        {status === 'sent' ? (
          <div className="inq-receipt" role="status">
            <p>
              Thanks, {draft.name}. Mike can reply at {draft.email}.
              {tour && ' Your tour time still needs confirmation.'}
            </p>
            <button className="primary" onClick={close}>
              Done <Check size={18} />
            </button>
          </div>
        ) : (
          <>
            {sample ? (
              <p className="inq-context">
                {sample.name} is a sample listing. Ask Mike about available alternatives.
              </p>
            ) : (
              subject && <p className="inq-context">{topic}</p>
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
                <label>
                  Your name
                  <input
                    required
                    name="name"
                    autoComplete="name"
                    value={draft.name}
                    maxLength={100}
                    onChange={(e) => update('name', e.target.value)}
                  />
                </label>
                <label>
                  Email address
                  <input
                    required
                    type="email"
                    name="email"
                    autoComplete="email"
                    value={draft.email}
                    maxLength={254}
                    onChange={(e) => update('email', e.target.value)}
                  />
                </label>
                {tour && (
                  <>
                    <label>
                      Preferred date
                      <input
                        required
                        type="date"
                        name="day"
                        min={today()}
                        value={draft.day}
                        onChange={(e) => update('day', e.target.value)}
                      />
                    </label>
                    <label>
                      Time (Pacific)
                      <select
                        name="time"
                        value={draft.time}
                        onChange={(e) => update('time', e.target.value)}
                      >
                        {['Flexible', '9 am – noon', 'Noon – 3 pm', '3 pm – 5 pm'].map((time) => (
                          <option key={time}>{time}</option>
                        ))}
                      </select>
                    </label>
                  </>
                )}
                <label className="inq-wide">
                  Message
                  <textarea
                    required
                    name="message"
                    rows={3}
                    value={draft.message}
                    placeholder={servicePrompts[subject] || 'What can Mike help you with?'}
                    maxLength={900}
                    onChange={(e) => update('message', e.target.value)}
                  />
                </label>
                <input
                  className="inq-trap"
                  name="companyWebsite"
                  aria-hidden="true"
                  tabIndex={-1}
                  autoComplete="off"
                />
                <button type="submit" className="primary inq-wide">
                  {sending ? 'Sending…' : endpoint ? 'Send inquiry' : 'Open email draft'}
                  <ArrowUpRight size={18} />
                </button>
              </fieldset>
              <div className="inq-help" role="status">
                {status === 'error' ? (
                  <p>
                    Delivery couldn’t be confirmed. <a href={mailto}>Open an email draft</a> or copy your
                    message.
                  </p>
                ) : (
                  !endpoint && (
                    <p>
                      {status === 'draft'
                        ? 'Send from your email app. If it didn’t open, copy your message below.'
                        : 'You’ll review and send this in your email app.'}
                    </p>
                  )
                )}
                {['draft', 'error'].includes(status) && (
                  <button type="button" onClick={copyMessage}>
                    {copy === 'copied' ? (
                      <>
                        <Check size={15} /> Message copied
                      </>
                    ) : (
                      <>
                        <Copy size={15} /> Copy message
                      </>
                    )}
                  </button>
                )}
                {copy === 'manual' && (
                  <textarea
                    readOnly
                    rows={4}
                    aria-label="Select and copy your message"
                    onFocus={(e) => e.target.select()}
                    value={body}
                  />
                )}
              </div>
            </form>
          </>
        )}
        <div className="inq-direct">
          <a href={company.call}>
            <Phone size={16} />
            {company.phone}
          </a>
          <a href={email}>
            <Mail size={17} />
            {company.email}
          </a>
        </div>
      </div>
    </dialog>
  )
}
