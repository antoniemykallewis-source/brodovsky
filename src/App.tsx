import { useEffect, useState } from 'react'
import { services, listings } from './content'
import { Header, Hero, Services, About, Reviews, ServicePage, Footer } from './Site'
import { Catalog } from './Listings'
import Detail from './Detail'
import { Inquiry } from './Inquiry'
import './style.css'
const savedKey = 'brodovsky:saved'

export function App({ path }: { path: string }) {
  const [saved, setSaved] = useState<string[]>([])
  const [subject, setSubject] = useState<string | null>(null)
  const contact = (topic = '') => setSubject(topic)
  const slug = path.replace(/\.html$/, '')
  const item = listings.find((i) => i.id === slug)
  const service = services.find((s) => s.slug === slug)
  const home = ['index', 'home', 'attorneys', 'contact-us'].includes(slug)
  useEffect(() => {
    function restore() {
      try {
        const previous = JSON.parse(localStorage.getItem(savedKey) || '[]')
        setSaved(
          listings.filter((i) => Array.isArray(previous) && previous.includes(i.id)).map((i) => i.id),
        )
      } catch {
        /* Saved properties are optional. */
      }
    }
    restore()
    if (slug === 'contact-us') setSubject('')
    if (slug === 'attorneys') document.getElementById('about')?.scrollIntoView()
    if (slug === 'unavailable') document.title = 'Property unavailable | Brodovsky CRE'
    window.addEventListener('pageshow', restore)
    window.addEventListener('storage', restore)
    return () => {
      window.removeEventListener('pageshow', restore)
      window.removeEventListener('storage', restore)
    }
  }, [slug])
  function save(id: string) {
    const next = saved.includes(id) ? saved.filter((key) => key !== id) : [...saved, id]
    setSaved(next)
    try {
      localStorage.setItem(savedKey, JSON.stringify(next))
    } catch {}
  }
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header home={home} contact={contact} />
      <main id="main">
        {home ? (
          <>
            <Hero saved={saved} save={save} />
            <Catalog saved={saved} save={save} contact={contact} />
            <Services />
            <About contact={contact} />
            <Reviews />
          </>
        ) : item ? (
          <Detail item={item} contact={contact} save={save} saved={saved} />
        ) : service ? (
          <ServicePage service={service} contact={contact} />
        ) : (
          <div className="wrap gone">
            <h1>This page is unavailable.</h1>
            <a className="primary" href="./#listings">
              Browse current properties
            </a>
          </div>
        )}
      </main>
      <Footer contact={contact} item={item} />
      {subject !== null && (
        <Inquiry
          key={subject}
          item={item}
          subject={subject}
          back={item ? () => setSubject(null) : undefined}
          close={() => setSubject(null)}
        />
      )}
    </>
  )
}
