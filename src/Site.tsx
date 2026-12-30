import { useState, useEffect, useRef } from 'react'
import { ArrowUpRight, ArrowDown, ArrowUp, ChevronDown, Menu, X, Play, Plus, MapPin } from 'lucide-react'
import { company, services, trackRecord, testimonials } from './content'

export type Contact = (subject?: string) => void
function Brand({ detail }: { detail: boolean }) {
  return (
    <a
      href={detail ? './' : '#home'}
      className="brand"
      aria-label="Brodovsky Commercial Real Estate home"
    >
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

export function Header({
  contact,
  detail,
  select,
}: {
  contact: Contact
  detail: boolean
  select: (id: string) => void
}) {
  const [scrolled, scroll] = useState(false)
  const [mobile, setMobile] = useState(false)
  const [expanded, expand] = useState(false)
  const el = useRef<HTMLElement>(null)
  const menu = useRef<HTMLButtonElement>(null)
  const nav = useRef<HTMLElement>(null)
  const disclosure = useRef<HTMLButtonElement>(null)
  const dismiss = () => {
    setMobile(false)
    expand(false)
  }
  useEffect(() => {
    function track() {
      scroll(window.scrollY > 40)
    }
    function outside(e: Event) {
      if (!el.current?.contains(e.target as Node)) dismiss()
    }
    track()
    window.addEventListener('scroll', track, { passive: true })
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      window.removeEventListener('scroll', track)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [])
  useEffect(() => {
    if (mobile) nav.current?.querySelector('a')?.focus()
  }, [mobile])
  const prefix = detail ? './' : ''
  return (
    <header
      className={'topbar ' + (scrolled || mobile || detail ? 'light ' : '') + (mobile ? 'expanded' : '')}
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
        <Brand detail={detail} />
        <div className="rightnav">
          <button
            className="get-touch"
            onClick={() => {
              dismiss()
              contact()
            }}
          >
            Get in touch <ArrowUpRight size={17} />
          </button>
          <button
            className="toggle"
            ref={menu}
            aria-expanded={mobile}
            aria-controls="primary-nav"
            aria-label={mobile ? 'Close menu' : 'Open menu'}
            onClick={() => (mobile ? dismiss() : setMobile(true))}
          >
            {mobile ? <X /> : <Menu />}
          </button>
        </div>
        <nav ref={nav} aria-label="Primary" id="primary-nav">
          <a href={prefix + '#listings'}>Properties</a>
          <div className="service-nav">
            <button aria-expanded={expanded} onClick={() => expand(!expanded)} ref={disclosure}>
              Services <ChevronDown size={15} />
            </button>
            {expanded && (
              <div className="sub-nav">
                {services.map((s) => (
                  <a
                    key={s.id}
                    href={prefix + '#' + s.id}
                    onClick={() => {
                      select(s.id)
                      if (!detail) document.getElementById('services')?.scrollIntoView()
                    }}
                  >
                    {s.name}
                    <ArrowUpRight size={15} />
                  </a>
                ))}
              </div>
            )}
          </div>
          <a href={prefix + '#markets'}>Markets</a>
          <a href={prefix + '#about'}>About</a>
        </nav>
      </div>
    </header>
  )
}

function Film({ close }: { close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      className="film"
      aria-label="Sacramento in motion"
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div>
        <div className="film-title">
          Sacramento, California
          <button aria-label="Close film" onClick={close}>
            <X />
          </button>
        </div>
        <video
          autoPlay
          controls
          playsInline
          muted
          preload="auto"
          src="./sacramento.mp4"
          aria-label="A silent flight over downtown Sacramento and Tower Bridge at dusk"
        />
        <p>Downtown Sacramento and Tower Bridge at dusk. Film by Stephen Leonardi.</p>
      </div>
    </dialog>
  )
}

export function Hero({ contact }: { contact: Contact }) {
  const [film, show] = useState(false)
  return (
    <section className="hero" id="home">
      <picture>
        <source media="(max-width:720px)" srcSet="./photos/tower-bridge-sm.webp" />
        <img
          src="./photos/tower-bridge.webp"
          alt="The golden towers of Tower Bridge over the Sacramento River at sunset"
        />
      </picture>
      <div className="wrap hero-content">
        <div className="hero-copy">
          <div className="eyebrow">Commercial Real Estate</div>
          <h1>
            Sacramento,
            <br />
            <em>block by block.</em>
          </h1>
          <p>Independent brokerage since 2011, rooted in five generations of Sacramento real estate.</p>
          <div className="hero-actions">
            <a className="primary" href="#listings">
              Explore properties <ArrowDown size={17} />
            </a>
            <button className="under" onClick={() => contact('Discuss my property')}>
              Discuss a property <ArrowUpRight size={16} />
            </button>
          </div>
        </div>
        <button
          className="watch"
          onClick={() => show(true)}
          aria-label="Play Sacramento film, 20 seconds"
        >
          <span>
            <Play size={15} fill="currentColor" />
          </span>
          <span>
            Sacramento film <small>00:20</small>
          </span>
        </button>
      </div>
      {film && <Film close={() => show(false)} />}
    </section>
  )
}

export function Services({
  contact,
  current,
  select,
}: {
  contact: Contact
  current: string
  select: (id: string) => void
}) {
  const active = services.find((s) => s.id === current) ?? services[0]
  return (
    <section id="services" className="services">
      <div className="wrap service-inner">
        <div className="service-image">
          <img key={active.id} loading="lazy" src={'./photos/' + active.image + '.webp'} alt="" />
        </div>
        <div className="service-list">
          <div className="eyebrow">Brokerage services</div>
          <h2>How we can help</h2>
          {services.map((s) => (
            <div key={s.id} className="service-row">
              <button
                className="service-name"
                aria-expanded={s.id === current}
                onClick={() => {
                  const next = s.id === current ? '' : s.id
                  select(next)
                  history.replaceState(null, '', '#' + (next || 'services'))
                }}
              >
                {s.name}
                <Plus size={21} />
              </button>
              {s.id === current && (
                <div className="service-body">
                  <p>{s.text}</p>
                  <button className="under" onClick={() => contact(s.name)}>
                    {s.action}
                    <ArrowUpRight size={17} />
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
      {trackRecord.length > 0 && (
        <section className="wrap achievements">
          <h2>Selected transactions</h2>
          {trackRecord.map((t) => (
            <article key={t.property}>
              <img src={t.image} loading="lazy" alt="" />
              <div>
                <div className="eyebrow">{t.role}</div>
                <h3>{t.property}</h3>
                <p>{t.outcome}</p>
              </div>
            </article>
          ))}
        </section>
      )}
      <section id="about">
        <div className="wrap about-inner">
          <div className="bio">
            <div className="eyebrow">Meet the broker</div>
            <h2>
              Five generations
              <br />
              <em>in Sacramento.</em>
            </h2>
            <p>
              Mike Brodovsky grew up in a Sacramento real estate family where deals were made over
              handshakes and notes on napkins. In 2011, he opened his own commercial brokerage in the
              city he still calls home.
            </p>
            <p>
              Mike walks buildings with owners, checks repairs with vendors and gets to know how tenants
              work before looking for their next space.
            </p>
            <button className="primary" onClick={() => contact()}>
              Talk with Mike <ArrowUpRight size={18} />
            </button>
          </div>
          <figure className="portrait">
            <blockquote>
              “I want to meet you and learn your objectives in hope of earning your trust.”
            </blockquote>
            <figcaption>
              <img src="./photos/mike.webp" loading="lazy" alt="Mike Brodovsky" />
              <span>
                Mike Brodovsky<small>Founder &amp; Broker</small>
                <small>CA DRE #{company.license}</small>
              </span>
            </figcaption>
          </figure>
        </div>
      </section>
      {testimonials.length > 0 && (
        <section className="wrap clients">
          <h2>From our clients</h2>
          {testimonials.map((t) => (
            <figure key={t.by}>
              <blockquote>{t.quote}</blockquote>
              <figcaption>{t.by}</figcaption>
            </figure>
          ))}
        </section>
      )}
    </>
  )
}

export function Footer({ contact, detail }: { contact: Contact; detail: boolean }) {
  return (
    <footer id="contact">
      <div className="wrap">
        <div className="outro">
          <div>
            <div className="eyebrow">Brodovsky Commercial Real Estate</div>
            <h2>Let’s talk property.</h2>
          </div>
          <button className="primary" onClick={() => contact()}>
            Get in touch <ArrowUpRight size={19} />
          </button>
        </div>
        <div className="footer-main">
          <Brand detail={detail} />
          <div>
            <a href={company.call}>{company.phone}</a>
            <a href={'mailto:' + company.email}>{company.email}</a>
          </div>
          <a href={company.map} target="_blank" rel="noreferrer">
            <MapPin size={16} />
            3126 O Street
            <br />
            Sacramento, CA 95816
          </a>
          <a
            className="up"
            onClick={(event) => {
              if (detail) {
                event.preventDefault()
                window.scrollTo({ top: 0 })
                document.querySelector<HTMLElement>('.details h1')?.focus({ preventScroll: true })
              }
            }}
            href={detail ? '#property' : '#home'}
            aria-label="Back to top"
          >
            <ArrowUp size={20} />
          </a>
        </div>
        <div className="legal">
          <span>© {new Date().getFullYear()} Brodovsky CRE, Inc.</span>
          <span>CA DRE #{company.license}</span>
          <a target="_blank" rel="noreferrer" href="./credits.html">
            Photography &amp; film
          </a>
        </div>
      </div>
    </footer>
  )
}
