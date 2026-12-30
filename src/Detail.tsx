import { useState, useRef } from 'react'
import { ArrowLeft, ArrowRight, Phone, Download, Share2, Maximize2, X, MapPin } from 'lucide-react'
import { listings, company, detailLink, photoSet, fullAddress, dateText, type Listing } from './content'
import { SaveButton, type Saves } from './Listings'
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
  contact,
  ...saves
}: { item: Listing; contact: Contact } & Saves) {
  const [share, setShare] = useState<'copy' | 'copied' | 'manual'>('copy')
  const tour = () => contact('Tour: ' + item.name)
  const lease = item.deal === 'For Lease'
  const address = fullAddress(item)
  async function copy() {
    try {
      await navigator.clipboard.writeText(location.href)
      setShare('copied')
    } catch {
      setShare('manual')
    }
  }
  const others = listings.filter((i) => i.deal === item.deal)
  const next = others[(others.indexOf(item) + 1) % others.length]
  return (
    <article className="wrap details">
      <div className="trail">
        <a className="back" href="./#listings">
          <ArrowLeft size={18} />
          All properties
        </a>
        <div>
          <button onClick={copy}>
            <Share2 size={17} />
            {share === 'copied' ? 'Link copied' : 'Copy link'}
          </button>
          <SaveButton {...saves} item={item} />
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
        <div>
          {item.deal} · {item.type}
        </div>
        <h1>{item.name}</h1>
        <a
          href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(address)}
          rel="noreferrer"
          target="_blank"
        >
          <MapPin size={18} />
          {address}
        </a>
      </div>
      <div className="property-layout">
        <Gallery item={item} />
        <aside className="sheet">
          <span>{lease ? 'Lease rate' : 'Asking price'}</span>
          <strong>{item.price}</strong>
          <dl>
            <div>
              <dt>{lease ? 'Space offered' : 'Building area'}</dt>
              <dd>{item.size}</dd>
            </div>
            <div>
              <dt>{lease ? 'Availability' : 'Status'}</dt>
              <dd>{item.available}</dd>
            </div>
          </dl>
          <button className="primary" onClick={tour}>
            Request a tour
          </button>
          <button className="outline" onClick={() => contact(item.name)}>
            Ask about this property
          </button>
          <div className="advisor">
            <img src="./photos/mike.webp" alt="" />
            <div>
              Mike Brodovsky
              <a href={company.call}>
                <Phone size={16} />
                {company.phone}
              </a>
            </div>
          </div>
        </aside>
        <div className="property-info">
          <p>{item.description}</p>
          <h2>{lease ? 'Lease details' : 'Property details'}</h2>
          <dl>
            {Object.entries(item.specs).map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          {item.plans.length > 0 && (
            <>
              <h2>Plans</h2>
              <div className="plans">
                {item.plans.map((p) => (
                  <a key={p.url} href={p.url} target="_blank" rel="noreferrer">
                    <img src={p.url} alt="" loading="lazy" />
                    {p.label}
                    <Maximize2 size={15} />
                  </a>
                ))}
              </div>
            </>
          )}
          <h2>{lease ? 'Leasing materials' : 'Sales information'}</h2>
          <div className="documents">
            {item.brochures.map((b) => (
              <a href={b.url} key={b.url} download>
                <Download size={18} /> {b.label} (PDF)
              </a>
            ))}
            {!lease && (
              <button className="inline" onClick={() => contact('Offering memorandum for ' + item.name)}>
                Request offering memorandum
              </button>
            )}
            {!item.plans.length && (
              <button className="inline" onClick={() => contact('Floor plan for ' + item.name)}>
                Request floor plan
              </button>
            )}
          </div>
          <p className="verify">
            <a href={item.source} target="_blank" rel="noreferrer">
              LoopNet listing
            </a>{' '}
            updated {dateText(item.updated)}. Confirm{' '}
            {lease ? 'availability and lease terms' : 'price and financial details'} with Mike before
            making an offer.
          </p>
        </div>
      </div>
      {others.length > 1 && (
        <a href={detailLink(next)} className="next-property">
          <img src={next.thumbnail} alt="" loading="lazy" />
          <div>
            Also {item.deal.toLowerCase()} in {next.city}
            <h2>{next.name}</h2>
          </div>
          <ArrowRight size={26} />
        </a>
      )}
    </article>
  )
}
