import { useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { type Listing, priceLabel } from './content'
import './markets.css'

// Marker and caption positions on the 900 × 760 map. The caption lines keep
// neighboring districts readable without moving the actual location markers.
type Place = {
  name: string
  label: string
  point: [number, number]
  caption: [number, number]
  overview: string
  tenant: string
  owner: string
}

const places: Place[] = [
  {
    name: 'Midtown Sacramento',
    label: 'Midtown',
    point: [360, 424],
    caption: [417, 291],
    overview:
      'The Saturday farmers market on 20th Street brings shoppers to the blocks around J and K streets.',
    tenant:
      'Walk the block on a weekday and again on market day. Compare passing traffic with your busiest hours.',
    owner:
      'Show prospective tenants where deliveries and customer pickups can happen during street closures.',
  },
  {
    name: 'Downtown Sacramento',
    label: 'Downtown',
    point: [342, 413],
    caption: [260, 296],
    overview:
      'K Street links the Golden 1 Center area to the convention center. State offices cluster around Capitol Mall.',
    tenant:
      'Check the walk from light rail and the cost of monthly parking before comparing office rents.',
    owner: 'Show a retailer how the block changes between a weekday lunch hour and an arena event.',
  },
  {
    name: 'East Sacramento',
    label: 'East Sac.',
    point: [394, 429],
    caption: [520, 445],
    overview:
      'Folsom Boulevard runs through East Sacramento, with neighborhood shops and services near the 48th Street light rail station.',
    tenant:
      'Check whether customers can turn into the site from both directions and find short-stay parking.',
    owner: 'Document shared driveways and parking agreements before marketing a suite for a new use.',
  },
  {
    name: 'West Sacramento',
    label: 'West Sac.',
    point: [302, 414],
    caption: [244, 478],
    overview:
      'The Port of West Sacramento sits along the Deep Water Ship Channel. Industrial sites line the nearby Southport area and Industrial Boulevard.',
    tenant:
      'Drive the route from I-80 to the loading dock and check turn clearance for your longest trailer.',
    owner: 'Have the yard plan, truck access points and permitted outdoor storage area ready for tours.',
  },
  {
    name: 'Roseville',
    label: 'Roseville',
    point: [573, 169],
    caption: [526, 166],
    overview:
      'Galleria Boulevard and Roseville Parkway meet between Westfield Galleria and the Fountains shopping center.',
    tenant:
      'Test the drive from both roads at peak shopping hours and check visibility from each entrance.',
    owner:
      'Share the center’s sign criteria and any restrictions on uses that overlap with existing tenants.',
  },
  {
    name: 'Rocklin',
    label: 'Rocklin',
    point: [632, 113],
    caption: [658, 88],
    overview:
      'Pacific Street runs through the original town center. Sunset Boulevard connects the I-80 and Highway 65 corridors.',
    tenant:
      'For a workshop or warehouse, verify the available electrical service and test the route for freight vehicles.',
    owner:
      'List the actual door dimensions, clear height and electrical capacity alongside the building area.',
  },
  {
    name: 'Elk Grove',
    label: 'Elk Grove',
    point: [480, 660],
    caption: [525, 650],
    overview: 'Elk Grove Boulevard connects I-5 and Highway 99, then continues east through Old Town.',
    tenant:
      'Visit during school pickup and the evening commute to check turn lanes, queues and access to the site.',
    owner:
      'For a development parcel, confirm where utilities reach the site and which frontage improvements are required.',
  },
  {
    name: 'Folsom',
    label: 'Folsom',
    point: [700, 275],
    caption: [721, 289],
    overview:
      'Historic Sutter Street sits near the end of the Gold Line. Farther south, East Bidwell Street crosses US 50 near the Palladio.',
    tenant:
      'Compare a walk from the light rail station with the drive and parking experience on East Bidwell.',
    owner:
      'For a historic storefront, check the city’s design review requirements before promising facade or sign changes.',
  },
]

const position = ([x, y]: [number, number]) => ({ left: x / 9 + '%', top: (y / 760) * 100 + '%' })
const highways: [string, number, number][] = [
  ['5', 87, 280],
  ['80', 81, 467],
  ['80', 531, 254],
  ['50', 628, 353],
  ['99', 422, 554],
  ['5', 345, 628],
]

type Marker = {
  name: string
  label: string
  point: [number, number]
  caption: [number, number]
  action: () => void
  selected?: boolean
  highlight?: boolean
  hover?: (hover: boolean) => void
}

function Atlas({ markers, label }: { markers: Marker[]; label: string }) {
  return (
    <div className="cre-atlas" role="group" aria-label={label}>
      <img alt="" src="./markets/sacramento.webp" loading="lazy" width="1920" height="1621" />
      <div className="cre-north" aria-hidden="true">
        N
        <svg viewBox="0 0 20 25" width="18">
          <path d="M10 1 18 23 10 18 2 23Z" fill="none" stroke="currentColor" strokeWidth="1.25" />
          <path d="M10 1 10 18 2 23Z" fill="currentColor" />
        </svg>
      </div>
      {highways.map(([route, x, y]) => (
        <span aria-hidden="true" className="cre-route" key={x} style={position([x, y])}>
          {route}
        </span>
      ))}
      <span className="cre-water" aria-hidden="true">
        Folsom Lake
      </span>
      <span className="cre-river" aria-hidden="true">
        Sacramento River
      </span>
      <div className="cre-scale" aria-hidden="true">
        5 mi
      </div>
      {markers.map(({ name, label, point, caption, action, selected, highlight, hover }) => (
        <div
          className={
            'cre-marker' +
            (highlight || selected ? ' is-active' : '') +
            (caption[0] < point[0] ? ' cre-marker-left' : '')
          }
          key={label}
          onMouseEnter={() => hover?.(true)}
          onMouseLeave={() => hover?.(false)}
          onFocus={() => hover?.(true)}
          onBlur={() => hover?.(false)}
        >
          <svg viewBox="0 0 900 760" aria-hidden="true">
            <line
              x1={point[0]}
              y1={point[1]}
              x2={caption[0]}
              y2={caption[1]}
              stroke="currentColor"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <span aria-hidden="true" className="cre-dot" style={position(point)} onClick={action} />
          <button
            aria-label={name}
            aria-pressed={selected}
            onClick={action}
            className="cre-caption"
            style={position(caption)}
          >
            {label}
          </button>
        </div>
      ))}
      <small className="cre-credit">U.S. Census Bureau · TIGER/Line 2024</small>
    </div>
  )
}

export function Markets({ contact }: { contact: (subject: string) => void }) {
  const [current, setCurrent] = useState(0)
  const place = places[current]
  const step = (offset: number) => setCurrent((current + offset + places.length) % places.length)
  return (
    <section id="markets" className="cre-markets" aria-labelledby="market-title">
      <div className="wrap">
        <div className="eyebrow">Market guide</div>
        <div className="cre-market-heading">
          <h2 id="market-title">Greater Sacramento</h2>
          <p>Choose an area to explore its commercial corridors.</p>
        </div>
        <div className="cre-map-layout">
          <Atlas
            label="Choose a Greater Sacramento market"
            markers={places.map((area, index) => ({
              ...area,
              selected: current === index,
              action: () => setCurrent(index),
            }))}
          />
          <div className="cre-area">
            <div className="cre-area-nav">
              <span>
                0{current + 1} <span>/</span> 0{places.length}
              </span>
              <button onClick={() => step(-1)} aria-label="Previous market">
                <ArrowLeft size={19} />
              </button>
              <button onClick={() => step(1)} aria-label="Next market">
                <ArrowRight size={19} />
              </button>
            </div>
            <div aria-live="polite" aria-atomic="true">
              <div key={place.name} className="cre-guide">
                <h3>{place.name}</h3>
                <p>{place.overview}</p>
                <dl>
                  <div>
                    <dt>For tenants</dt>
                    <dd>{place.tenant}</dd>
                  </div>
                  <div>
                    <dt>For owners</dt>
                    <dd>{place.owner}</dd>
                  </div>
                </dl>
              </div>
            </div>
            <button
              className="text-link"
              onClick={() => contact('commercial property in ' + place.name)}
            >
              Ask about {place.name} <ArrowUpRight size={17} />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

// Use city centers rather than implying knowledge of the sample addresses.
const mapPlaces: Pick<Place, 'name' | 'point' | 'caption'>[] = [
  { name: 'Sacramento', point: [342, 413], caption: [312, 375] },
  ...places.slice(3),
]

export function PropertyMap({ items, open }: { items: Listing[]; open: (item: Listing) => void }) {
  const [active, highlight] = useState('')
  const [chosen, select] = useState('')
  const selected = items.filter((item) => item.city === chosen)
  const rows = selected.length > 1 ? selected : items
  const markers = mapPlaces.flatMap(({ name, point, caption }) => {
    const matches = items.filter((item) => item.city === name)
    if (!matches.length) return []
    return [
      {
        point,
        caption,
        label: name,
        highlight: (active || (rows !== items ? chosen : '')) === name,
        name:
          matches.length === 1 ? 'View ' + matches[0].name + ' in ' + name : 'View listings in ' + name,
        action: () => (matches.length === 1 ? open(matches[0]) : select(name)),
        hover: (hover: boolean) => highlight(hover ? name : ''),
      },
    ]
  })
  if (!items.length) return null
  return (
    <div className="cre-map-layout cre-property-map">
      <div>
        <Atlas markers={markers} label="Open listings by city" />
        <p className="cre-map-note">Approximate locations only. Each marker identifies a city center.</p>
      </div>
      <div className="cre-map-list">
        {rows !== items && (
          <button className="text-link" onClick={() => select('')}>
            <ArrowLeft size={15} /> All results
          </button>
        )}
        {rows.map((item) => (
          <button
            key={item.id}
            className={'cre-map-row' + (item.city === active ? ' is-active' : '')}
            onClick={() => open(item)}
            onMouseEnter={() => highlight(item.city)}
            onMouseLeave={() => highlight('')}
            onFocus={() => highlight(item.city)}
            onBlur={() => highlight('')}
          >
            <img loading="lazy" src={item.thumbnail || item.photo} alt="" />
            <span>
              <small>
                {item.city} · {item.deal}
              </small>
              <strong>{item.name}</strong>
              <span>
                {item.size} · {priceLabel(item)}
              </span>
            </span>
            <ArrowUpRight size={17} />
          </button>
        ))}
      </div>
    </div>
  )
}
