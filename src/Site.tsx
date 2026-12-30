import { Skyline } from './Skyline'
import { PropertyTour } from './PropertyTour'
import type { Saves } from './Listings'
import { useState, useEffect, useRef } from 'react'
import {
  Phone,
  ChevronDown,
  ArrowRight,
  ArrowLeft,
  Menu,
  X,
  ArrowDown,
  ArrowUp,
  CalendarDays,
  MapPin,
  Mail,
} from 'lucide-react'
import {
  company,
  services,
  reviews,
  serviceLink,
  listings,
  detailLink,
  type Service,
  type Listing,
} from './content'
export type Contact = (subject?: string) => void

export function Brand() {
  return (
    <a href="./" className="brand" aria-label="Brodovsky Commercial Real Estate home">
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path
          fill="currentColor"
          d="M3 12 23 1v9L11 17v25l-8-4zm12 8 8-5v32l-8-4zm12-19 18 10v11l-4 2 4 2v11L27 47V37l10-5v-5l-10 5v-9l10-6v-1L27 10z"
        />
      </svg>
      <span>
        Brodovsky<small>Commercial Real Estate</small>
      </span>
    </a>
  )
}
function Call() {
  return (
    <a className="phone" href={company.call}>
      <Phone size={18} aria-hidden="true" />
      {company.phone}
    </a>
  )
}

export function Header({ contact, home }: { contact: Contact; home: boolean }) {
  const [mobile, setMobile] = useState(false),
    [expanded, expand] = useState(false)
  const el = useRef<HTMLElement>(null),
    menu = useRef<HTMLButtonElement>(null),
    disclosure = useRef<HTMLButtonElement>(null),
    nav = useRef<HTMLElement>(null)
  function dismiss() {
    setMobile(false)
    expand(false)
  }
  useEffect(() => {
    function outside(e: Event) {
      if (!el.current?.contains(e.target as Node)) dismiss()
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    window.addEventListener('pageshow', dismiss)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      window.removeEventListener('pageshow', dismiss)
    }
  }, [])
  useEffect(() => {
    if (mobile) nav.current?.querySelector('a')?.focus()
  }, [mobile])
  const [atTop, setAtTop] = useState(true)
  useEffect(() => {
    if (!home) return
    const marker = document.getElementById('masthead-start')
    if (!marker) return
    const observer = new IntersectionObserver(([entry]) => setAtTop(entry.isIntersecting))
    observer.observe(marker)
    return () => observer.disconnect()
  }, [home])
  const prefix = home ? '' : './'
  return (
    <header
      className={
        'topbar' +
        (mobile ? ' expanded' : '') +
        (home ? ' home-nav' : '') +
        (home && atTop && !mobile ? ' over-photo' : '')
      }
      ref={el}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest('a')) dismiss()
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return
        if (expanded) {
          expand(false)
          disclosure.current?.focus()
        } else if (mobile) {
          dismiss()
          menu.current?.focus()
        }
      }}
    >
      <div className="wrap top-inner">
        <Brand />
        <button
          type="button"
          className="toggle"
          ref={menu}
          aria-expanded={mobile}
          aria-controls="primary-nav"
          aria-label={mobile ? 'Close menu' : 'Open menu'}
          onClick={() => (mobile ? dismiss() : setMobile(true))}
        >
          {mobile ? <X /> : <Menu />}
        </button>
        <nav aria-label="Primary" id="primary-nav" ref={nav}>
          <a href={prefix + '#listings'}>Properties</a>
          <div className="service-nav">
            <button
              type="button"
              aria-expanded={expanded || mobile}
              ref={disclosure}
              onClick={() => expand(!expanded)}
            >
              Services <ChevronDown size={16} />
            </button>
            <div className="sub-nav" hidden={!expanded && !mobile}>
              {services.map((s) => (
                <a key={s.id} href={serviceLink(s)}>
                  {s.name}
                </a>
              ))}
            </div>
          </div>
          <a href={prefix + '#about'}>About Mike</a>
          <Call />
        </nav>
        <div className="header-action">
          <Call />
          <button
            className="primary"
            onClick={() => {
              dismiss()
              contact('Call:')
            }}
          >
            Request a call
          </button>
        </div>
      </div>
    </header>
  )
}

export function Hero(saves: Saves) {
  return (
    <section id="home" className="hero">
      <span id="masthead-start" aria-hidden="true" />
      <div className="hero-photo">
        <picture>
          <source media="(max-width:760px)" srcSet="./photos/tower-bridge-sm.webp" />
          <img
            width="2560"
            height="1370"
            src="./photos/tower-bridge.webp"
            alt="Tower Bridge above the Sacramento River at dusk"
          />
        </picture>
      </div>
      <div className="wrap hero-inner">
        <div className="hero-copy">
          <h1>
            Buy, sell or lease
            <br /> commercial space
            <br /> in Sacramento.
          </h1>
          <div className="hero-actions">
            <a className="primary" href="#listings">
              I need a space <ArrowDown size={20} />
            </a>
            <a className="owner" href="#services">
              I own a property <ArrowRight size={20} />
            </a>
          </div>
        </div>
        <PropertyTour {...saves} />
      </div>
    </section>
  )
}

export function Services() {
  const options = ['landlord', 'sales', 'management', 'tenant'].flatMap((id) =>
    services.filter((s) => s.id === id),
  )
  const [active, setActive] = useState(options[0])
  const subject = listings.find((item) => item.photo === active.photo)
  return (
    <section className="services" id="services">
      <div className="wrap service-spread">
        <div className="service-photographs">
          <div className="service-preview" aria-hidden="true">
            {options.map((s) => (
              <img
                key={s.id}
                src={s.photo}
                alt=""
                loading="lazy"
                className={active === s ? 'active' : ''}
              />
            ))}
          </div>
          {subject && (
            <a key={subject.id} className="place-link" href={detailLink(subject)}>
              <span>
                {subject.name}
                <small>{subject.city}, CA</small>
              </span>
              <ArrowRight size={18} />
            </a>
          )}
          {subject?.gallery[0] && (
            <img
              className="service-inset"
              loading="lazy"
              alt=""
              key={subject.gallery[0].src}
              src={subject.gallery[0].src}
            />
          )}
        </div>
        <div>
          <h2>Brokerage services</h2>
          <div className="service-links">
            {options.map((s) => {
              return (
                <a
                  key={s.id}
                  href={serviceLink(s)}
                  data-preview={active === s}
                  onFocus={() => setActive(s)}
                  onPointerEnter={() => setActive(s)}
                >
                  <div>
                    <h3>{s.name}</h3>
                    <p>{s.summary}</p>
                  </div>
                  <ArrowRight aria-hidden="true" />
                </a>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

export function ServicePage({ service, contact }: { service: Service; contact: Contact }) {
  const example = listings.find((l) => l.id === service.example)
  return (
    <div className="wrap service-page">
      <a href="./#services" className="back">
        <ArrowLeft size={17} />
        All services
      </a>
      <div className="service-top">
        <div>
          <h1>{service.name}</h1>
          <p>{service.intro}</p>
          <button className="primary" onClick={() => contact(service.name)}>
            {service.action}
          </button>
        </div>
        <img src={service.photo} alt={service.alt} />
      </div>
      <div className="service-info">
        <article>
          <h2>{service.title}</h2>
          {service.sections.map(([h, p]) => (
            <section key={h}>
              <h3>{h}</h3>
              <p>{p}</p>
            </section>
          ))}
          {example && (
            <a className="related" href={detailLink(example)}>
              View {example.name} <ArrowRight size={18} />
            </a>
          )}
        </article>
        <aside>
          <h3>Talk with Mike</h3>
          <Call />
          <button className="inline" onClick={() => contact('Call: ' + service.name)}>
            Request a callback
          </button>
          <h3>Other services</h3>
          {services
            .filter((s) => s !== service)
            .map((s) => (
              <a key={s.id} href={serviceLink(s)}>
                {s.name}
              </a>
            ))}
        </aside>
      </div>
    </div>
  )
}

export function About({ contact }: { contact: Contact }) {
  return (
    <section className="wrap about" id="about">
      <div className="about-heading">
        <img
          className="portrait"
          width="200"
          height="200"
          src="./photos/mike.webp"
          alt="Mike Brodovsky"
          loading="lazy"
        />
        <div>
          <h2>Mike Brodovsky</h2>
          <p>Owner &amp; broker · CA DRE #{company.license}</p>
          <Call />
        </div>
      </div>
      <div className="story">
        <blockquote>
          “I come from a 5th generation Sacramento real estate family where deals were made on napkins
          and handshakes.”
        </blockquote>
        <p>
          Mike opened his brokerage in Sacramento in 2011. He studied business administration at CSU
          Monterey Bay. His work has ranged from helping Flawless Boxing &amp; Fitness with studio leases
          to{' '}
          <a
            href="https://images1.showcase.com/d2/x1e6KmtUU7dGV043GpGox1SdfxhQqUoltLVzzlpJgkM/document.pdf"
            target="_blank"
            rel="noreferrer"
          >
            marketing retail and warehouse space in Carmichael
          </a>
          .
        </p>
        <button className="primary" onClick={() => contact('Call:')}>
          Request a call with Mike
        </button>
      </div>
    </section>
  )
}
export function Reviews() {
  return (
    <section className="reviews">
      <div className="wrap">
        <div className="review-title">
          <h2>Client reviews</h2>
          <a href={company.map} target="_blank" rel="noreferrer">
            Brodovsky on Google
          </a>
        </div>
        <div className="reviews-body">
          {reviews.map((r) => (
            <figure key={r.by}>
              <blockquote>“{r.quote}”</blockquote>
              <figcaption>
                {r.by}
                {r.note && <span>{r.note}</span>}
                <a href={company.reviews} rel="noreferrer" target="_blank">
                  Google review · {r.date}
                </a>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
export function Footer({ contact, item }: { contact: Contact; item?: Listing }) {
  return (
    <>
      <footer id="contact">
        <Skyline />
        <div className="wrap">
          <div className="footer-top">
            <div>
              <a href="./" className="broker-name">
                Brodovsky Commercial Real Estate
              </a>
              <p>CA DRE #{company.license}</p>
            </div>
            <div>
              <Call />
              <a href={'mailto:' + company.email}>
                <Mail size={18} />
                {company.email}
              </a>
              <a href={company.online} target="_blank" rel="noreferrer">
                Online contact form
              </a>
            </div>
            <a href={company.map} target="_blank" rel="noreferrer">
              <MapPin size={19} />
              <span>
                3126 O Street
                <br />
                Sacramento, CA 95816
              </span>
            </a>
            <button className="outline" onClick={() => contact(item?.name)}>
              Contact Mike
            </button>
          </div>
          <div className="legal">
            <span>© {new Date().getFullYear()} Brodovsky CRE, Inc.</span>
            <a href="./credits.html">Sources and photography</a>
            <a href="#root" className="to-top">
              Back to top <ArrowUp size={17} />
            </a>
          </div>
        </div>
      </footer>
      <div className="dock">
        <a href={company.call}>
          <Phone size={17} />
          Call Mike
        </a>
        <button className="primary" onClick={() => contact(item ? 'Tour: ' + item.name : 'Call:')}>
          <CalendarDays size={17} />
          {item ? 'Request a tour' : 'Request a call'}
        </button>
      </div>
    </>
  )
}
