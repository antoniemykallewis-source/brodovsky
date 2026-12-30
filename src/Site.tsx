import { useState, useEffect, useRef } from 'react'
import {
  ArrowUp,
  ArrowUpRight,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  MapPin,
  Menu,
  X,
  Plus,
} from 'lucide-react'
import { company, views, services } from './content'

export type Contact = (subject?: string) => void

function Brand() {
  return (
    <a href="#home" className="brand" aria-label="Brodovsky Commercial Real Estate home">
      <svg viewBox="6 4 39 44" aria-hidden="true">
        <path
          fill="currentColor"
          d="M7 15 25 5v8L14 19v21l-7-4zm11 6 7-4v30l-7-4zm10-16 16 9v10l-4 2 4 2v10l-16 9v-8l9-5v-5l-9 5v-8l9-5v-3l-9-5z"
        />
      </svg>
      <span>
        Brodovsky<small>Commercial Real Estate</small>
      </span>
    </a>
  )
}

export function Header({ contact, select }: { contact: Contact; select: (id: string) => void }) {
  const [sticky, setSticky] = useState(false)
  const [active, setActive] = useState('home')
  const [mobile, setMobile] = useState(false)
  const [dropdown, setDropdown] = useState(false)
  const header = useRef<HTMLElement>(null)
  const close = () => {
    setMobile(false)
    setDropdown(false)
  }
  useEffect(() => {
    const sections = ['home', 'listings', 'services', 'about'].map((id) => document.getElementById(id)!)
    function track() {
      setSticky(window.scrollY > 45)
      setActive(sections.filter((s) => s.getBoundingClientRect().top < 125).pop()?.id || 'home')
    }
    const outside = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) close()
    }
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    track()
    window.addEventListener('scroll', track, { passive: true })
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', key)
    return () => {
      window.removeEventListener('scroll', track)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', key)
      document.removeEventListener('focusin', outside)
    }
  }, [])
  return (
    <header
      ref={header}
      className={(sticky ? 'sticky ' : '') + (mobile ? 'open' : '')}
      onClick={(e) => {
        if ((e.target as Element).closest('a')) close()
      }}
    >
      <div className="wrap header-inner">
        <Brand />
        <nav className="nav" id="navigation" aria-label="Main">
          <a className={active === 'home' ? 'active' : ''} href="#home">
            Home
          </a>
          <a className={active === 'listings' ? 'active' : ''} href="#listings">
            Listings
          </a>
          <div className="services-menu">
            <button
              className={active === 'services' ? 'active' : ''}
              onClick={() => setDropdown(!dropdown)}
              aria-expanded={dropdown}
            >
              Services <ChevronDown size={15} />
            </button>
            {dropdown && (
              <div className="dropdown">
                {services.map((s) => (
                  <a href="#services" key={s.id} onClick={() => select(s.id)}>
                    {s.name}
                    <ArrowUpRight size={15} />
                  </a>
                ))}
              </div>
            )}
          </div>
          <a className={active === 'about' ? 'active' : ''} href="#about">
            About Us
          </a>
        </nav>
        <div className="nav-actions">
          <button
            className="contact-button"
            onClick={() => {
              close()
              contact()
            }}
          >
            Get in Touch <ArrowUpRight size={18} />
          </button>
          <button
            className="menu-toggle"
            aria-label={mobile ? 'Close menu' : 'Open menu'}
            aria-controls="navigation"
            aria-expanded={mobile}
            onClick={() => (mobile ? close() : setMobile(true))}
          >
            {mobile ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}

export function Hero() {
  const [index, setIndex] = useState(0)
  const change = (step: number) => setIndex((index + step + views.length) % views.length)
  return (
    <section className="hero" id="home" aria-label="Greater Sacramento">
      {views.map((v, i) => (
        <img
          key={v.image}
          src={'./photos/' + v.image + '.webp'}
          alt={v.alt}
          srcSet={`./photos/${v.image}-sm.webp 1100w, ./photos/${v.image}.webp 2560w`}
          sizes="(max-width: 700px) 1100px, 115vw"
          className={'scene scene-' + i + (i === index ? ' visible' : '')}
          aria-hidden={i !== index}
        />
      ))}
      <div className="wrap hero-inner">
        <div className="pitch">
          <div className="eyebrow">Sacramento, California</div>
          <h1>
            Commercial
            <br />
            <span>Real Estate</span>
            <i>.</i>
          </h1>
          <p>Sales, leasing, and property management across Greater Sacramento since 2011.</p>
          <a href="#listings" className="primary">
            View Listings <ArrowDown size={19} />
          </a>
        </div>
        <div className="carousel" role="group" aria-label="Sacramento photos">
          <span aria-live="polite">
            <MapPin size={16} />
            {views[index].name}
          </span>
          <button className="circle" aria-label="Previous photo" onClick={() => change(-1)}>
            <ArrowLeft />
          </button>
          <button className="circle" aria-label="Next photo" onClick={() => change(1)}>
            <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  )
}

export function Services({
  selected,
  select,
  contact,
}: {
  selected: string
  select: (id: string) => void
  contact: Contact
}) {
  return (
    <section id="services">
      <div className="wrap services">
        <div>
          <div className="eyebrow">Our Services</div>
          <h2>How we can help</h2>
        </div>
        <div>
          {services.map((s, i) => (
            <div className="service" key={s.id}>
              <button
                aria-expanded={s.id === selected}
                onClick={() => select(s.id === selected ? '' : s.id)}
              >
                <small>0{i + 1}</small>
                {s.name}
                <Plus size={24} />
              </button>
              {s.id === selected && (
                <div className="service-detail">
                  <p>{s.text}</p>
                  <button className="text-link" onClick={() => contact(s.name)}>
                    Talk to a broker <ArrowUpRight size={16} />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function About({ contact }: { contact: Contact }) {
  return (
    <>
      <section id="about" className="wrap about">
        <img
          loading="lazy"
          src="./photos/river.webp"
          alt="Tower Bridge looking east toward Sacramento at dusk"
        />
        <div>
          <div className="eyebrow">About Brodovsky</div>
          <h2>
            Five generations
            <br />
            in Sacramento.
          </h2>
          <p>
            Mike Brodovsky grew up in a Sacramento real estate family where deals often started with a
            handshake. He founded Brodovsky Commercial Real Estate in 2011, in the city he still calls
            home.
          </p>
          <p>
            When you work with Mike, you get a broker who walks the property, knows the neighborhood, and
            takes the time to understand your business.
          </p>
          <button className="primary" onClick={() => contact()}>
            Contact Mike <ArrowUpRight size={18} />
          </button>
        </div>
      </section>
      <footer>
        <div className="wrap">
          <div className="footer-main">
            <Brand />
            <div>
              <a href={company.call}>{company.phone}</a>
              <a href={'mailto:' + company.email}>{company.email}</a>
            </div>
            <a href={company.map} target="_blank" rel="noreferrer">
              3126 O Street
              <br />
              Sacramento, CA 95816 <ArrowUpRight size={15} />
            </a>
            <a href="#home" className="circle" aria-label="Back to top">
              <ArrowUp />
            </a>
          </div>
          <div className="footer-base">
            <span>© {new Date().getFullYear()} Brodovsky CRE, Inc.</span>
            <span>CA DRE #{company.license}</span>
            <a href="./credits.html" target="_blank" rel="noreferrer">
              Photography credits
            </a>
          </div>
        </div>
      </footer>
    </>
  )
}
