import { useState, useEffect, useRef, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowLeft, ArrowUpRight, X, Phone, Mail } from 'lucide-react'
import { company, listings, type Listing } from './content'
import { About, Header, Hero, Services } from './Site'
import { Catalog, Detail, type Filter } from './Listings'
import './style.css'

function Modal({ children, close }: { children: ReactNode; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  useEffect(() => {
    const el = ref.current!
    el.scrollTop = 0
    if (!el.contains(document.activeElement)) el.querySelector('button')?.focus({ preventScroll: true })
  }, [children])
  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="modal-content">
        <button className="close circle" aria-label="Close" onClick={close}>
          <X size={20} />
        </button>
        {children}
      </div>
    </dialog>
  )
}

function Inquiry({ subject, back }: { subject: string; back?: () => void }) {
  const [draft, setDraft] = useState('')
  return (
    <div className="dialog-body contact">
      {back && (
        <button className="text-link back" onClick={back}>
          <ArrowLeft size={15} /> Back to listing
        </button>
      )}
      <div className="eyebrow">Brodovsky CRE</div>
      <h2 id="dialog-title">Get in touch</h2>
      <p>Reach Mike Brodovsky directly.</p>
      <div className="direct">
        <a href={company.call}>
          <Phone size={17} />
          {company.phone}
        </a>
        <a href={'mailto:' + company.email}>
          <Mail size={18} />
          {company.email}
        </a>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const form = new FormData(e.currentTarget)
          const body = `Hi Mike,\n\n${form.get('message')}\n\n${form.get('name')}\n${form.get('email')}`
          const url =
            'mailto:' +
            company.email +
            '?subject=' +
            encodeURIComponent(subject || 'Commercial real estate inquiry') +
            '&body=' +
            encodeURIComponent(body)
          setDraft(body)
          window.location.href = url
        }}
        onChange={() => setDraft('')}
      >
        <label>
          Your name
          <input type="text" name="name" autoComplete="name" required maxLength={100} />
        </label>
        <label>
          Email address
          <input type="email" name="email" autoComplete="email" required maxLength={254} />
        </label>
        <label>
          Message
          <textarea
            name="message"
            rows={4}
            required
            maxLength={900}
            defaultValue={subject ? `I’d like to learn more about ${subject}. ` : ''}
          />
        </label>
        <button className="primary">
          Open email draft <ArrowUpRight size={18} />
        </button>
        {draft ? (
          <div role="status">
            <p>
              Send the draft in your email app. If it didn’t open, copy the message and email{' '}
              {company.email} directly.
            </p>
            <textarea
              aria-label="Email draft"
              value={draft}
              readOnly
              onFocus={(e) => e.target.select()}
              rows={5}
            />
          </div>
        ) : (
          <small>You’ll review and send it in your email app.</small>
        )}
      </form>
    </div>
  )
}

function readListing() {
  const id = new URLSearchParams(window.location.search).get('listing')
  return listings.find((item) => item.id === id)
}
function App() {
  const [selected, setSelected] = useState(
    location.pathname.endsWith('/tenant-representation.html') ? 'tenant' : 'landlord',
  )
  const [filter, setFilter] = useState<Filter>('All')
  const [listing, setListing] = useState(readListing)
  const [subject, setSubject] = useState<string | null>(null)
  const items = listings.filter((item) => filter === 'All' || item.deal === filter)
  const contact = (name = '') => setSubject(name)
  const select = (item?: Listing) => {
    if (location.protocol === 'file:') {
      setListing(item)
      return
    }
    if (!item && history.state?.fromCatalog) {
      history.back()
      return
    }
    const url = new URL(window.location.href)
    if (item) url.searchParams.set('listing', item.id)
    else url.searchParams.delete('listing')
    if (item && !listing) history.pushState({ fromCatalog: true }, '', url)
    else history.replaceState(history.state, '', url)
    setListing(item)
  }
  const close = () => {
    setSubject(null)
    if (listing) select()
  }
  useEffect(() => {
    const legacy: Record<string, string> = {
      '/tenant-representation.html': 'services',
      '/landlord-representation.html': 'services',
      '/attorneys.html': 'about',
    }
    const section = location.hash.slice(1) || legacy[location.pathname.slice(location.pathname.lastIndexOf('/'))]
    if (section) document.getElementById(section)?.scrollIntoView({ behavior: 'instant' })
    if (location.pathname.endsWith('/contact-us.html') && !section && !readListing()) setSubject('')
    function restore() {
      const item = readListing()
      if (item) setFilter((current) => (current === item.deal ? current : 'All'))
      setListing(item)
      setSubject(null)
    }
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])
  return (
    <>
      <Header contact={contact} select={setSelected} />
      <main>
        <Hero />
        <Catalog filter={filter} setFilter={setFilter} items={items} open={select} />
        <Services selected={selected} select={setSelected} contact={contact} />
        <About contact={contact} />
      </main>
      {(subject !== null || listing) && (
        <Modal close={close}>
          {subject !== null ? (
            <Inquiry subject={subject} back={listing ? () => setSubject(null) : undefined} />
          ) : (
            listing && (
              <Detail key={listing.id} change={select} item={listing} items={items} contact={contact} />
            )
          )}
        </Modal>
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
