import { useState, useEffect } from 'react'
import { Bookmark, Map, Grid2X2, ChevronRight } from 'lucide-react'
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
  return (
    <article className="listing-card">
      <a href={detailLink(item)} className="property">
        <div className="card-photo">
          <img src={item.thumbnail} alt={item.alt} loading="lazy" width="800" height="525" />
          <span className={'deal ' + (item.deal === 'For Sale' ? 'sale' : '')}>{item.deal}</span>
        </div>
        <div className="card-body">
          <div className="card-top">
            <h3>{item.name}</h3>
            <ChevronRight size={21} />
          </div>
          <p>{item.address === item.name ? item.city + ', CA' : item.address + ', ' + item.city}</p>
          <div className="card-spec">
            <span>{item.type}</span>
            <span>{item.size}</span>
          </div>
          <strong>{item.price}</strong>
        </div>
      </a>
      <SaveButton item={item} {...saves} />
    </article>
  )
}

const tabs = ['All', 'For Lease', 'For Sale', 'Saved'] as const
type Tab = (typeof tabs)[number]
export function Catalog({ contact, ...saves }: { contact: Contact } & Saves) {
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
    set(tab)
    toggle(onMap)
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
    <section className="wrap catalog" id="listings" aria-labelledby="listings-title">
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
            {map ? <Grid2X2 size={18} /> : <Map size={18} />} {map ? 'Grid' : 'Map'}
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
        <div className="cards">
          {items.map((item) => (
            <Card item={item} key={item.id} {...saves} />
          ))}
          {!savedOnly && (
            <div className="finder">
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
