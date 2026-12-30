import { company, dateText, fullAddress, type Listing } from './content'
import { Brand } from './Site'
import './print.css'

export function Brief({ item }: { item: Listing }) {
  const lease = item.deal === 'For Lease'
  const streetTitle = item.address.startsWith(item.name)
  return (
    <section className="brief">
      <div className="brief-mast">
        <Brand />
        <span>
          {item.deal} · {item.type}
        </span>
      </div>
      <h2>{streetTitle ? item.address : item.name}</h2>
      <p>{streetTitle ? item.city + ', CA ' + item.zip : fullAddress(item)}</p>
      <img src={item.photo} alt={item.alt} />
      <dl className="brief-terms">
        <div>
          <dt>{lease ? 'Lease rate' : 'Asking price'}</dt>
          <dd>{item.price}</dd>
        </div>
        <div>
          <dt>{lease ? 'Space offered' : 'Building area'}</dt>
          <dd>{item.size}</dd>
        </div>
        <div>
          <dt>{lease ? 'Availability' : 'Status'}</dt>
          <dd>{item.available}</dd>
        </div>
      </dl>
      <p>{item.description}</p>
      <dl className="brief-specs">
        {Object.entries(item.specs).map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="brief-contact">
        <strong>Mike Brodovsky</strong>
        <a href={company.call}>{company.phone}</a>
        <a href={'mailto:' + company.email}>{company.email}</a>
      </div>
      <div className="brief-note">
        <p>
          <a href={item.source}>LoopNet listing</a> updated {dateText(item.updated)}. Confirm{' '}
          {lease ? 'availability and lease terms' : 'price and financial details'} with Mike.
        </p>
        <span>CA DRE #{company.license}</span>
      </div>
    </section>
  )
}
