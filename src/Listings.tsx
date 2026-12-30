import { River } from './River'
import { flushSync } from 'react-dom'
import { useState, useEffect, useRef } from 'react'
import { Bookmark, Map as MapIcon, Grid2X2 } from 'lucide-react'
import { listings, detailLink, type Listing, company } from './content'
import { PropertyMap } from './Markets'
import type { Contact } from './Site'
import './catalog.css'

export type Saves = { saved: string[]; save: (id: string) => void }

export function SaveButton({ item, saved, save }: { item: Listing } & Saves) {
  const on = saved.includes(item.id)
  return (
    <button
      type="button"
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

export function Card({ item, ...saves }: { item: Listing } & Saves) {
  const address = item.address.startsWith(item.name)
    ? [item.address.slice(item.name.length).replace(/^, /, ''), item.city + ', CA']
        .filter(Boolean)
        .join(' · ')
    : item.address + ', ' + item.city
  const [preview, show] = useState(0)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const count = 1 + item.gallery.length
  const step = (by: number) => show((i) => (i + by + count) % count)
  return (
    <article className="listing-card">
      <a
        href={detailLink(item) + (preview ? '#photo-' + (preview + 1) : '')}
        className="property"
        onKeyDown={(e) => {
          if (count === 1 || e.metaKey || e.ctrlKey || e.altKey) return
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault()
            step(e.key === 'ArrowLeft' ? -1 : 1)
          }
        }}
        onBlur={() => show(0)}
      >
        <div
          className="card-photo"
          onPointerMove={(e) => {
            if (count === 1 || e.pointerType !== 'mouse' || e.buttons) return
            const rect = e.currentTarget.getBoundingClientRect()
            show(
              Math.max(
                0,
                Math.min(count - 1, Math.floor((count * (e.clientX - rect.left)) / rect.width)),
              ),
            )
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === 'mouse') show(0)
          }}
          onTouchStart={(e) => {
            const point = e.touches[0]
            touch.current = e.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null
          }}
          onTouchCancel={() => {
            touch.current = null
          }}
          onTouchEnd={(e) => {
            const start = touch.current
            if (!start || count === 1 || e.touches.length) return
            touch.current = null
            const dx = e.changedTouches[0].clientX - start.x
            const dy = e.changedTouches[0].clientY - start.y
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.8) step(dx > 0 ? -1 : 1)
          }}
        >
          <div className="card-picture" data-property={item.id}>
            <img src={item.thumbnail} alt={item.alt} loading="lazy" width="800" height="525" />
            {preview > 0 && (
              <img
                className="alternate"
                key={preview}
                alt={item.gallery[preview - 1].alt}
                src={item.gallery[preview - 1].src}
              />
            )}
          </div>
          {count > 1 && (
            <div className="frames" aria-hidden="true">
              {Array.from({ length: count }, (_, i) => (
                <span key={i} data-current={i === preview} />
              ))}
            </div>
          )}
          <span className={'deal ' + (item.deal === 'For Sale' ? 'sale' : '')}>{item.deal}</span>
        </div>
        <div className="card-body">
          <h3>{item.name}</h3>
          <p>{address}</p>
          <div className="card-spec">
            <span>
              {item.type} · {item.size}
            </span>
            <strong>{item.price}</strong>
          </div>
        </div>
      </a>
      <SaveButton item={item} {...saves} />
    </article>
  )
}

const tabs = ['All', 'For Lease', 'For Sale', 'Saved'] as const
type Tab = (typeof tabs)[number]
export function Catalog({ contact, ...saves }: { contact: Contact } & Saves) {
  const catalog = useRef<HTMLElement>(null)
  const [selected, set] = useState<Tab>('All')
  const [map, toggle] = useState(false)
  useEffect(() => {
    const restore = () => {
      const state = history.state?.catalog
      const params = new URLSearchParams(location.search)
      const initial =
        params.get('type') === 'lease' ? 'For Lease' : params.get('type') === 'sale' ? 'For Sale' : 'All'
      set(tabs.includes(state?.selected) ? state.selected : initial)
      toggle(!!state?.map)
    }
    restore()
    window.addEventListener('pageshow', restore)
    return () => window.removeEventListener('pageshow', restore)
  }, [])
  function choose(tab: Tab, onMap: boolean) {
    if (tab === selected && onMap === map) return
    const root = catalog.current
    const change = () => {
      set(tab)
      toggle(onMap)
    }
    // Match surviving addresses in the old and new layout. Measure the live
    // positions before interrupting a move so rapid filter changes stay smooth.
    if (root && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const before = new Map<Element, DOMRect>()
      const active = root.querySelector('.tabs [aria-pressed=true]')?.getBoundingClientRect()
      root.querySelectorAll('.listing-card').forEach((el) => before.set(el, el.getBoundingClientRect()))
      flushSync(change)
      const next = root.querySelector('.tabs [aria-pressed=true]')
      if (active && next && selected !== tab && 'pseudoElement' in KeyframeEffect.prototype) {
        const rect = next.getBoundingClientRect()
        next.animate(
          [
            {
              transform:
                'translateX(' +
                (active.left - rect.left) +
                'px) scaleX(' +
                active.width / rect.width +
                ')',
            },
            { transform: 'none' },
          ],
          { duration: 330, easing: 'cubic-bezier(.18,.78,.2,1)', pseudoElement: '::after' },
        )
      }
      const movers = root.querySelectorAll('.listing-card, .property-atlas, .finder')
      movers.forEach((el) => el.getAnimations().forEach((a) => a.cancel()))
      const layout = Array.from(movers, (el) => ({
        el,
        prev: before.get(el),
        rect: el.getBoundingClientRect(),
      }))
      for (const { el, prev, rect } of layout) {
        if (rect.top > innerHeight || rect.bottom < 0) continue
        const from =
          prev && prev.bottom > 0 && prev.top < innerHeight
            ? {
                transform:
                  'translate(' + (prev.left - rect.left) + 'px,' + (prev.top - rect.top) + 'px)',
              }
            : { transform: 'translateY(14px)', opacity: 0 }
        el.animate([from, { transform: 'none', opacity: 1 }], {
          duration: 400,
          easing: 'cubic-bezier(.18,.78,.2,1)',
        })
      }
    } else change()
    const url = new URL(location.href)
    if (tab === 'For Lease' || tab === 'For Sale')
      url.searchParams.set('type', tab === 'For Lease' ? 'lease' : 'sale')
    else url.searchParams.delete('type')
    history.replaceState({ ...history.state, catalog: { selected: tab, map: onMap } }, '', url)
  }
  const savedOnly = selected === 'Saved'
  const items = listings.filter((i) =>
    savedOnly ? saves.saved.includes(i.id) : selected === 'All' || selected === i.deal,
  )
  return (
    <section ref={catalog} className="wrap catalog" id="listings" aria-labelledby="listings-title">
      <div className="catalog-head">
        <h2 id="listings-title">Available properties</h2>
        <div className="controls">
          <div role="group" className="tabs" aria-label="Property type">
            {tabs.map(
              (t) =>
                (t !== 'Saved' || saves.saved.length > 0 || savedOnly) && (
                  <button key={t} aria-pressed={t === selected} onClick={() => choose(t, map)}>
                    {t === 'Saved'
                      ? 'Saved (' + saves.saved.length + ')'
                      : t === 'All'
                        ? 'All'
                        : t === 'For Lease'
                          ? 'For lease'
                          : 'For sale'}
                  </button>
                ),
            )}
          </div>
          <button
            type="button"
            className="map-toggle"
            aria-label={map ? 'Grid view' : 'Map view'}
            aria-pressed={map}
            onClick={() => choose(selected, !map)}
          >
            {map ? <Grid2X2 size={18} /> : <MapIcon size={18} />} {map ? 'Grid' : 'Map'}
            <span>view</span>
          </button>
        </div>
      </div>
      <p className="sr" role="status">
        {items.length} properties
      </p>
      {items.length === 0 ? (
        <div className="nothing">
          <p>No saved properties yet.</p>
          <button onClick={() => choose('All', false)}>View all properties</button>
        </div>
      ) : map ? (
        <PropertyMap items={items} />
      ) : (
        <div
          className={
            'cards' + (!savedOnly && items.length > 1 && items.length % 3 === 1 ? ' lead-pair' : '')
          }
        >
          {items.map((item) => (
            <Card item={item} key={item.id} {...saves} />
          ))}
          {!savedOnly && (
            <div className="finder">
              <River />
              <h3>
                {selected === 'For Sale'
                  ? 'Looking to buy a building?'
                  : 'Looking for a different space?'}
              </h3>
              <p>
                {selected === 'For Sale'
                  ? 'Tell Mike about your investment goals and the area you’re considering.'
                  : 'Tell Mike where you’d like to be and what you can spend each month.'}
              </p>
              <a className="phone" href={company.call}>
                Call {company.phone}
              </a>
              <a
                className="inline"
                href={
                  selected === 'For Sale' ? './investment-sales.html' : './tenant-representation.html'
                }
              >
                {selected === 'For Sale' ? 'Investment sales' : 'Tenant representation'}
              </a>
            </div>
          )}
        </div>
      )}
      <div className="availability">
        {savedOnly && items.length ? (
          <button
            className="inline"
            onClick={() => contact('Saved properties · ' + items.map((i) => i.name).join(', '))}
          >
            Ask about saved properties
          </button>
        ) : (
          <p>
            Rates and availability can change.{' '}
            <a href={company.profile} target="_blank" rel="noreferrer">
              Check Mike’s listings on LoopNet
            </a>{' '}
            or{' '}
            <button className="inline" onClick={() => contact('Current availability')}>
              ask about a space
            </button>
            .
          </p>
        )}
      </div>
    </section>
  )
}
