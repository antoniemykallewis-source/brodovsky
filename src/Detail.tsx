import { Brief } from './Brief'
import { useState, useEffect, useCallback } from 'react'
import { ArrowLeft, ArrowRight, Phone, Download, Printer, Share2, Maximize2, MapPin } from 'lucide-react'
import { listings, company, detailLink, fullAddress, dateText, type Listing } from './content'
import { SaveButton, type Saves } from './Listings'
import type { Contact } from './Site'
import { Gallery } from './Gallery'
import './detail.css'

export default function Detail({
  item,
  contact,
  ...saves
}: { item: Listing; contact: Contact } & Saves) {
  const [share, setShare] = useState<'copy' | 'copied' | 'manual'>('copy')
  const clearShare = useCallback(() => setShare('copy'), [])
  useEffect(() => {
    if (share !== 'copied') return
    const timer = window.setTimeout(clearShare, 2200)
    return () => window.clearTimeout(timer)
  }, [share, clearShare])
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
          <button
            className="print-brief"
            aria-label="Print property brief"
            title="Print or save as PDF"
            onClick={() => window.print()}
          >
            <Printer size={18} />
            <span>Print brief</span>
          </button>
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
        <Gallery item={item} onPhotoChange={clearShare} />
        <aside className="sheet">
          <span>{lease ? 'Lease rate' : 'Asking price'}</span>
          <strong>
            {item.price.split('/SF')[0]}
            {item.price.includes('/SF') && <small> /SF{item.price.split('/SF')[1]}</small>}
          </strong>
          <dl>
            <div>
              <dt>{lease ? 'Space offered' : 'Building area'}</dt>
              <dd>{item.size}</dd>
            </div>
            {item.specs['Monthly base rent'] && (
              <div>
                <dt>Monthly base rent</dt>
                <dd>{item.specs['Monthly base rent']}</dd>
              </div>
            )}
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
          <img data-property={next.id} src={next.thumbnail} alt="" loading="lazy" />
          <div>
            Also {item.deal.toLowerCase()} in {next.city}
            <h2>{next.name}</h2>
          </div>
          <ArrowRight size={26} />
        </a>
      )}
      <Brief item={item} />
    </article>
  )
}
