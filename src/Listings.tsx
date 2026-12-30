import { useState } from 'react'
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Check,
  LayoutGrid,
  List,
  Link2,
  MapPin,
} from 'lucide-react'
import { type Listing, demoListings } from './content'
import type { Contact } from './Site'

const dollars = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})
const filters = ['All', 'For Lease', 'For Sale'] as const
export type Filter = (typeof filters)[number]
type Select = (listing: Listing) => void

function Price({ item }: { item: Listing }) {
  return (
    <span className="price">
      {dollars.format(item.price)}
      {item.deal === 'For Lease' && <small> /mo</small>}
    </span>
  )
}

export function Catalog({
  items,
  filter,
  setFilter,
  open,
}: {
  items: Listing[]
  filter: Filter
  setFilter: (filter: Filter) => void
  open: Select
}) {
  const [grid, setGrid] = useState(true)
  return (
    <section className="wrap listings" id="listings">
      <div className="listing-head">
        <h2>Current Listings</h2>
        <div className="toolbar">
          <div className="filters" role="group" aria-label="Listing type">
            {filters.map((label) => (
              <button key={label} aria-pressed={label === filter} onClick={() => setFilter(label)}>
                {label}
              </button>
            ))}
          </div>
          <div className="layout" role="group" aria-label="View">
            <button aria-label="Grid view" aria-pressed={grid} onClick={() => setGrid(true)}>
              <LayoutGrid size={20} />
            </button>
            <button aria-label="List view" aria-pressed={!grid} onClick={() => setGrid(false)}>
              <List size={22} />
            </button>
          </div>
        </div>
      </div>
      <span role="status" className="sr">
        {items.length} listings shown
      </span>
      {!grid && (
        <div className="row-labels" aria-hidden="true">
          <span>Property</span>
          <span>Location</span>
          <span>Type</span>
          <span>Size</span>
          <span>Price</span>
        </div>
      )}
      <div className={grid ? 'cards' : 'rows'}>
        {items.map((item) => (
          <button className="property" key={item.id} onClick={() => open(item)}>
            <span className="photo">
              <img src={item.photo} alt="" />
            </span>
            <span className="badge">{item.deal}</span>
            <span className="property-name">{item.name}</span>
            <span className="city">
              <MapPin size={15} />
              {item.city}, CA
            </span>
            <span className="type">{item.type}</span>
            <span className="size">{item.size}</span>
            <Price item={item} />
            <ArrowUpRight className="open-property" size={21} />
          </button>
        ))}
      </div>
      {!items.length && (
        <p>
          There are currently no matching listings.{' '}
          {filter !== 'All' && (
            <button className="text-link" onClick={() => setFilter('All')}>
              View all
            </button>
          )}
        </p>
      )}
      {demoListings && (
        <p className="notice">
          Sample listings for demonstration only. All properties are fictional and photos are
          illustrative.
        </p>
      )}
    </section>
  )
}

export function Detail({
  item,
  contact,
  items,
  change,
}: {
  item: Listing
  contact: Contact
  items: Listing[]
  change: Select
}) {
  const [copy, setCopy] = useState<'ready' | 'done' | 'manual'>('ready')
  const index = items.indexOf(item)
  const move = (step: number) => change(items[(index + step + items.length) % items.length])
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(location.href)
      setCopy('done')
    } catch {
      setCopy('manual')
    }
  }
  return (
    <>
      <div className="detail-photo">
        <img src={item.photo} alt={item.alt} />
        {items.length > 1 && (
          <div className="pager">
            <button className="circle" aria-label="Previous listing" onClick={() => move(-1)}>
              <ArrowLeft />
            </button>
            <button className="circle" aria-label="Next listing" onClick={() => move(1)}>
              <ArrowRight />
            </button>
          </div>
        )}
      </div>
      <div className="dialog-body">
        <div className="eyebrow">
          {item.deal} · {item.city}, CA
        </div>
        <h2 id="dialog-title">{item.name}</h2>
        <dl className="facts">
          <div>
            <dt>{item.deal === 'For Lease' ? 'Monthly rent' : 'Asking price'}</dt>
            <dd>{dollars.format(item.price)}</dd>
          </div>
          <div>
            <dt>Size</dt>
            <dd>{item.size}</dd>
          </div>
          <div>
            <dt>Property type</dt>
            <dd>{item.type}</dd>
          </div>
        </dl>
        <p>{item.description}</p>
        {demoListings && <small>Fictional listing · Representative photo</small>}
        <div className="detail-actions">
          <button className="primary" onClick={() => contact(item.name)}>
            Inquire <ArrowUpRight size={18} />
          </button>
          {location.protocol !== 'file:' && (
            <button className="text-link" onClick={copyLink}>
              {copy === 'done' ? (
                <>
                  <Check size={18} /> Link copied
                </>
              ) : (
                <>
                  <Link2 size={18} /> Copy link
                </>
              )}
            </button>
          )}
        </div>
        {copy === 'manual' && (
          <input
            readOnly
            aria-label="Listing link"
            onFocus={(e) => e.target.select()}
            value={location.href}
          />
        )}
      </div>
    </>
  )
}
