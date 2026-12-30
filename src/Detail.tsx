import { useState, useRef, useEffect } from 'react'
import { ArrowLeft, ArrowRight, Phone, ArrowUpRight, Download, Share2, Maximize2, X } from 'lucide-react'
import {
  listings,
  company,
  unitPrice,
  priceLabel,
  detailLink,
  photoSet,
  type Listing,
  demoListings,
} from './content'
import { Card, SaveButton, type SaveProps, type Open } from './Listings'
import type { Contact } from './Site'
import './detail.css'

function Gallery({ item }: { item: Listing }) {
  const photos = photoSet(item)
  const [index, set] = useState(0)
  const start = useRef<{ x: number; y: number } | null>(null)
  const viewer = useRef<HTMLDialogElement>(null)
  const move = (step: number) => set((i) => (i + photos.length + step) % photos.length)
  function photo(full: boolean) {
    return (
      <div className={'gallery-photo' + (full ? ' fullscreen' : '')}>
        <img
          key={photos[index].src}
          src={photos[index].src}
          alt={photos[index].alt}
          onTouchStart={(e) => {
            const finger = e.touches[0]
            start.current = e.touches.length === 1 ? { x: finger.clientX, y: finger.clientY } : null
          }}
          onTouchCancel={() => {
            start.current = null
          }}
          onTouchEnd={(e) => {
            const origin = start.current
            start.current = null
            if (!origin || e.touches.length > 0) return
            const finger = e.changedTouches[0]
            const dx = finger.clientX - origin.x,
              dy = finger.clientY - origin.y
            if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1)
          }}
        />
        <button
          className="expand-photo"
          aria-label={full ? 'Close gallery' : 'Enlarge photo'}
          onClick={() => (full ? viewer.current?.close() : viewer.current?.showModal())}
        >
          {full ? <X /> : <Maximize2 size={18} />}
        </button>
        {photos.length > 1 && (
          <div className="photo-nav">
            <button aria-label="Previous photo" onClick={() => move(-1)}>
              <ArrowLeft size={20} />
            </button>
            <span aria-live="polite">
              {index + 1} / {photos.length}
            </span>
            <button aria-label="Next photo" onClick={() => move(1)}>
              <ArrowRight size={20} />
            </button>
          </div>
        )}
      </div>
    )
  }
  return (
    <div
      className="gallery"
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') move(-1)
        if (e.key === 'ArrowRight') move(1)
      }}
    >
      {photo(false)}
      {photos.length > 1 && (
        <div className="filmstrip">
          {photos.map((p, i) => (
            <button key={p.src} onClick={() => set(i)} aria-label={p.alt} aria-pressed={i === index}>
              <img src={p.src} alt="" />
            </button>
          ))}
        </div>
      )}
      <dialog className="full-gallery" aria-label="Property photos" ref={viewer}>
        {photo(true)}
      </dialog>
    </div>
  )
}

export default function Detail({
  item,
  open,
  back,
  contact,
  ...saved
}: { item: Listing; open: Open; back: () => void; contact: Contact } & SaveProps) {
  const [share, setShare] = useState<'copy' | 'copied' | 'manual'>('copy')
  const [pdf, setPdf] = useState<'ready' | 'loading' | 'error'>('ready')
  const heading = useRef<HTMLHeadingElement>(null)
  const tour = () => contact('Tour: ' + item.name)
  useEffect(() => {
    heading.current?.focus({ preventScroll: true })
  }, [])
  async function download() {
    setPdf('loading')
    try {
      const { brochure } = await import('./brochure')
      await brochure(item)
      setPdf('ready')
    } catch {
      setPdf('error')
    }
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(location.href)
      setShare('copied')
    } catch {
      setShare('manual')
    }
  }
  const similar = listings.filter((i) => i.deal === item.deal && i.id !== item.id)
  const next = similar[0]
  return (
    <article id="property" className="wrap details">
      <div className="trail">
        <button onClick={back}>
          <ArrowLeft size={17} />
          All properties
        </button>
        <div>
          <button onClick={copy}>
            <Share2 size={16} />
            {share === 'copied' ? 'Link copied' : 'Copy link'}
          </button>
          <SaveButton {...saved} item={item} />
        </div>
      </div>
      {share === 'manual' && (
        <input
          aria-label="Property link"
          readOnly
          value={location.href}
          onFocus={(e) => e.target.select()}
        />
      )}
      <div className="property-intro">
        <div className="eyebrow">
          {item.deal} · {item.city}, CA
        </div>
        <h1 tabIndex={-1} ref={heading}>
          {item.name}
        </h1>
        {demoListings && <p>Sample property · Fictional listing with illustrative photos</p>}
      </div>
      <div className="property-layout">
        <Gallery item={item} />
        <aside className="sheet">
          <div className="subtotal">
            <span>{item.deal === 'For Lease' ? 'Monthly rent' : 'Asking price'}</span>
            <strong>{priceLabel(item)}</strong>
          </div>
          <dl>
            {Object.entries({
              'Unit price': unitPrice(item),
              Size: item.size,
              'Property type': item.type,
              ...(item.available ? { Availability: item.available } : {}),
              ...item.specs,
            }).map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <div className="advisor">
            <img src="./photos/mike.webp" alt="" />
            <div>
              Mike Brodovsky<small>Founder &amp; Broker</small>
            </div>
            <a href={company.call}>
              <Phone size={16} />
              {company.phone}
            </a>
          </div>
          <button className="primary" onClick={tour}>
            {demoListings ? 'Tour similar properties' : 'Request a tour'} <ArrowUpRight size={17} />
          </button>
          <button className="sheet-email" onClick={() => contact(item.name)}>
            Ask Mike a question
          </button>
        </aside>
        <div className="property-info">
          <h2>Overview</h2>
          <p>{item.description}</p>
          <div className="property-links">
            <button disabled={pdf === 'loading'} onClick={download}>
              <Download size={17} />
              {pdf === 'loading'
                ? 'Preparing PDF…'
                : pdf === 'error'
                  ? 'Retry PDF'
                  : 'Download brochure'}
            </button>
            {item.floorPlan && (
              <a href={item.floorPlan} target="_blank" rel="noreferrer">
                Floor plan <ArrowUpRight size={16} />
              </a>
            )}
            <a
              href={
                'https://www.google.com/maps/search/?api=1&query=' +
                encodeURIComponent(item.address || item.city + ', CA')
              }
              target="_blank"
              rel="noreferrer"
            >
              {item.address || 'View ' + item.city + ' map'}
              <ArrowUpRight size={16} />
            </a>
          </div>
          {item.questions.length > 0 && (
            <>
              <h2>Before you tour</h2>
              <ul>
                {item.questions.map((q) => (
                  <li key={q}>{q}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
      {similar.length === 1 && (
        <div className="spotlight">
          <a
            href={detailLink(next)}
            onClick={(e) => {
              if (e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) return
              e.preventDefault()
              open(next)
            }}
          >
            <div className="next-picture">
              <img src={next.photo} alt={next.alt} loading="lazy" />
            </div>
            <div className="next-txt">
              <div className="eyebrow">
                Also {next.deal.toLowerCase()}
                {demoListings ? ' · Sample' : ''}
              </div>
              <h2>{next.name}</h2>
              <p>
                {next.city}, CA · {next.type} · {next.size}
              </p>
              <strong>
                {priceLabel(next)} <small>{unitPrice(next)}</small>
              </strong>
              <span className="under">
                View property <ArrowUpRight size={18} />
              </span>
            </div>
          </a>
          <SaveButton {...saved} item={next} />
        </div>
      )}
      {similar.length > 1 && (
        <div className="more">
          <h2>Also {item.deal.toLowerCase()}</h2>
          <div className="cards">
            {similar.slice(0, 3).map((i) => (
              <Card item={i} key={i.id} open={open} {...saved} />
            ))}
          </div>
        </div>
      )}
      <div className="dock">
        <a href={company.call}>
          <Phone size={17} />
          Call Mike
        </a>
        <button className="primary" onClick={tour}>
          {demoListings ? 'Tour similar spaces' : 'Request a tour'}
        </button>
      </div>
    </article>
  )
}
