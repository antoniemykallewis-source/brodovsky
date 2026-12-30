import { useState, type MouseEvent } from 'react'
import {
  Bookmark,
  SlidersHorizontal,
  ArrowUpRight,
  Map as MapIcon,
  LayoutGrid,
  List,
  X,
  MapPin,
} from 'lucide-react'
import { listings, demoListings, area, detailLink, dollars, unitPrice, type Listing } from './content'
import { PropertyMap } from './Markets'
import type { Contact } from './Site'
export type SaveProps = { saved: string[]; save: (id: string) => void }
export type Open = (item: Listing) => void

const arrangements = [
  ['Grid', LayoutGrid],
  ['List', List],
  ['Map', MapIcon],
] as const
const tabs = ['All', 'For Lease', 'For Sale'] as const
const defaults = { city: '', kind: '', min: '', max: '' }

export function SaveButton({ item, saved, save }: { item: Listing } & SaveProps) {
  const on = saved.includes(item.id)
  return (
    <button
      className="bookmark"
      onClick={() => save(item.id)}
      aria-pressed={on}
      aria-label={(on ? 'Unsave ' : 'Save ') + item.name}
      title={on ? 'Remove from saved' : 'Save property'}
    >
      <Bookmark size={18} fill={on ? 'currentColor' : 'none'} />
    </button>
  )
}

export function Card({ item, open, ...saves }: { item: Listing; open: Open } & SaveProps) {
  const [peek, preview] = useState(false)
  const lease = item.deal === 'For Lease'
  function visit(e: MouseEvent) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
    e.preventDefault()
    open(item)
  }
  return (
    <article className="listing-card">
      <a
        href={detailLink(item)}
        onClick={visit}
        onPointerEnter={(e) => {
          if (e.pointerType === 'mouse' && e.currentTarget.closest('.cards')) preview(true)
        }}
        className="property"
      >
        <span className="property-image">
          <img src={item.thumbnail || item.photo} alt="" loading="lazy" />
          {peek && item.gallery.length > 0 && (
            <img
              onLoad={(e) => e.currentTarget.classList.add('loaded')}
              className="peek"
              loading="lazy"
              src={item.gallery[0].src}
              alt=""
            />
          )}
        </span>
        <span className="listing-badge">{item.deal}</span>
        <span className="card-city">
          <MapPin size={14} />
          {item.city}, CA
        </span>
        <h3>{item.name}</h3>
        <span className="card-type">{item.type}</span>
        <span className="card-size">{item.size}</span>
        <span className="card-price">
          {dollars(item.price)}
          {lease && <small> /mo</small>}
          <small>{unitPrice(item)}</small>
        </span>
        <ArrowUpRight className="detail-arrow" size={20} />
      </a>
      <SaveButton item={item} {...saves} />
    </article>
  )
}

export function Catalog({ open, contact, ...saves }: { open: Open; contact: Contact } & SaveProps) {
  const [deal, setDeal] = useState<(typeof tabs)[number]>('All')
  const [savedOnly, only] = useState(false)
  const [mode, setMode] = useState('Grid')
  const [expanded, expand] = useState(false)
  const [fields, setFields] = useState(defaults)
  const count = Object.values(fields).filter(Boolean).length
  function field(k: keyof typeof fields, v: string) {
    setFields({ ...fields, [k]: v })
  }
  function clear() {
    setDeal('All')
    setFields(defaults)
    only(false)
  }
  const items = listings.filter(
    (i) =>
      (!savedOnly || saves.saved.includes(i.id)) &&
      (deal === 'All' || deal === i.deal) &&
      (!fields.city || fields.city === i.city) &&
      (!fields.kind || fields.kind === i.type) &&
      (!fields.min || area(i) >= Number(fields.min)) &&
      (!fields.max || i.price <= Number(fields.max)),
  )
  return (
    <section className="wrap listings" id="listings">
      <div className="catalog-head">
        <div className="catalog-title">
          <h2 tabIndex={-1}>Properties</h2>
          {demoListings && <span>Sample listings</span>}
        </div>
        <div className="catalog-controls">
          <div className="deals" role="group" aria-label="Transaction">
            {tabs.map((d) => (
              <button
                key={d}
                aria-pressed={deal === d}
                onClick={() => {
                  if (deal !== d) field('max', '')
                  setDeal(d)
                  only(false)
                }}
              >
                {d}
              </button>
            ))}
            <button
              aria-pressed={savedOnly}
              onClick={() => {
                only(!savedOnly)
              }}
            >
              <Bookmark size={15} fill={savedOnly ? 'currentColor' : 'none'} />
              Saved{saves.saved.length ? ' (' + saves.saved.length + ')' : ''}
            </button>
          </div>
          <div className="view-controls">
            <button className="filter-toggle" aria-expanded={expanded} onClick={() => expand(!expanded)}>
              <SlidersHorizontal size={17} />
              Filters{count ? ' (' + count + ')' : ''}
            </button>
            <div className="modes" role="group" aria-label="Property views">
              {arrangements.map(([key, Icon]) => (
                <button
                  aria-label={key + ' view'}
                  title={key + ' view'}
                  key={key}
                  aria-pressed={mode === key}
                  onClick={() => setMode(key)}
                >
                  <Icon size={19} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      {expanded && (
        <div className="filters">
          <label>
            Location
            <select value={fields.city} onChange={(e) => field('city', e.target.value)}>
              <option value="">All cities</option>
              {[...new Set(listings.map((i) => i.city))].sort().map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Property type
            <select value={fields.kind} onChange={(e) => field('kind', e.target.value)}>
              <option value="">All types</option>
              {[...new Set(listings.map((i) => i.type))].sort().map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Min. size (SF)
            <input
              value={fields.min}
              type="number"
              inputMode="numeric"
              placeholder="Any"
              min="0"
              onChange={(e) => field('min', e.target.value)}
            />
          </label>
          <label>
            {deal === 'For Lease'
              ? 'Max. rent /mo ($)'
              : deal === 'For Sale'
                ? 'Max. price ($)'
                : 'Max. price or rent /mo ($)'}
            <input
              value={fields.max}
              type="number"
              inputMode="numeric"
              placeholder="Any"
              min="0"
              onChange={(e) => field('max', e.target.value)}
            />
          </label>
          <button onClick={clear}>Reset all</button>
          <button className="apply" aria-label="Close filters" onClick={() => expand(false)}>
            <X size={19} />
          </button>
        </div>
      )}
      <p role="status" className="sr">
        {items.length} results
      </p>
      {items.length === 0 ? (
        <div className="nothing">
          <h3>
            {savedOnly && !saves.saved.length
              ? 'No saved properties yet.'
              : 'No properties match these filters.'}
          </h3>
          <p>
            {savedOnly && !saves.saved.length
              ? 'Use the bookmark on a property to keep it on this device.'
              : 'Try another city, property type or budget.'}
          </p>
          <button className="under" onClick={clear}>
            See all properties
          </button>
        </div>
      ) : mode === 'Map' ? (
        <PropertyMap items={items} open={open} />
      ) : (
        <div className={mode === 'Grid' ? 'cards' : 'rows'}>
          {mode === 'List' && (
            <div className="column-names" aria-hidden="true">
              <span>Property</span>
              <span>Location</span>
              <span>Type</span>
              <span>Size</span>
              <span>Price</span>
            </div>
          )}
          {items.map((item) => (
            <Card key={item.id} item={item} open={open} {...saves} />
          ))}
        </div>
      )}
      {savedOnly && items.length > 0 && (
        <button
          className="under ask-saved"
          onClick={() => contact('Saved properties: ' + items.map((i) => i.name).join(', '))}
        >
          {items.length === 1 ? 'Ask about this property' : 'Ask about these properties'}{' '}
          <ArrowUpRight size={17} />
        </button>
      )}
      {demoListings && (
        <p className="disclosure">
          These properties are fictional examples. Photos are illustrative.{' '}
          <button onClick={() => contact('Current availability')}>
            Ask about current availability.
          </button>
        </p>
      )}
    </section>
  )
}
