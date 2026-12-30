import { useState } from 'react'
import { ChevronRight } from 'lucide-react'
import { detailLink, type Listing } from './content'
import './markets.css'

// US Census Geocoder, Public_AR_Current. The first pair is the approximate
// address location, the second is the label center in the 900 × 760 artwork.
// Separate callouts keep the central Sacramento addresses individually usable.
type Point = [number, number]
const locations: Record<string, [Point, Point, string]> = {
  '1931-j-st': [[358, 420], [397, 178], '1931 J St'],
  'the-orleans': [[331, 412], [139, 395], 'The Orleans'],
  '2339-fair-oaks': [[439, 423], [725, 455], '2339 Fair Oaks'],
  'river-park': [[411, 427], [509, 614], 'River Park'],
  '600-broadway': [[329, 436], [167, 613], '600 Broadway'],
  'teal-park': [[516, 383], [647, 251], 'Teal Park'],
  'porter-building': [[28, 275], [145, 115], 'Porter Building'],
}

const position = ([x, y]: Point) => ({ left: x / 9 + '%', top: y / 7.6 + '%' })

export function PropertyMap({ items }: { items: Listing[] }) {
  const [active, setActive] = useState('')
  function hover(item: Listing) {
    return {
      onFocus: () => setActive(item.id),
      onBlur: () => setActive(''),
      onMouseEnter: () => setActive(item.id),
      onMouseLeave: () => setActive(''),
    }
  }
  if (!items.length) return null
  return (
    <div className="property-atlas">
      <figure>
        <div className="atlas-map" role="group" aria-label="Property locations in Greater Sacramento">
          <img src="./markets/sacramento.webp" alt="" />
          {items.map((item, index) => {
            const location = locations[item.id]
            if (!location) return null
            const [point, label, text] = location
            return (
              <div className="atlas-pin" key={item.id} data-active={active === item.id}>
                <svg viewBox="0 0 900 760" aria-hidden="true">
                  <line
                    pathLength={1}
                    x1={point[0]}
                    y1={point[1]}
                    x2={label[0]}
                    y2={label[1]}
                    stroke="currentColor"
                    vectorEffect="non-scaling-stroke"
                  />
                  <circle cx={point[0]} cy={point[1]} r="9" fill="currentColor" stroke="white" />
                </svg>
                <a
                  href={detailLink(item)}
                  style={position(label)}
                  {...hover(item)}
                  aria-label={`View ${item.name} in ${item.city}`}
                >
                  <span>{index + 1}</span>
                  <b>{text}</b>
                </a>
              </div>
            )
          })}
        </div>
        <figcaption>
          <span>Approximate locations</span>
          <span>U.S. Census Bureau · TIGER/Line 2024</span>
        </figcaption>
      </figure>
      <ol className="atlas-key" aria-label="Mapped properties">
        {items.map((item, index) => (
          <li key={item.id}>
            <a href={detailLink(item)} {...hover(item)} data-active={item.id === active}>
              <span className="atlas-number" aria-hidden="true">
                {index + 1}
              </span>
              <img data-property={item.id} src={item.thumbnail} loading="lazy" alt="" />
              <span>
                <strong>{item.name}</strong>
                <span>
                  {item.name === item.address
                    ? item.city
                    : [item.address, item.city].filter(Boolean).join(', ')}
                </span>
                <span>
                  {item.deal} · {item.price}
                </span>
              </span>
              <ChevronRight size={19} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ol>
    </div>
  )
}
