import { useEffect, useState, useLayoutEffect, useRef, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import { services, listings, detailLink, type Listing } from './content'
import { Header, Hero, Services, About, Footer } from './Site'
import { Catalog } from './Listings'
import { Inquiry } from './Inquiry'
import { Markets } from './Markets'
import './style.css'
import './catalog.css'
const Detail = lazy(() => import('./Detail'))
const title = 'Brodovsky Commercial Real Estate | Sacramento, CA'
const savedKey = 'brodovsky:saved'
const path = () => location.pathname.split('/').pop()!
const legacy: Record<string, string> = {
  'tenant-representation.html': 'tenant',
  'landlord-representation.html': 'landlord',
  'attorneys.html': 'about',
}
const fragment = () => location.hash.slice(1) || legacy[path()] || ''
const service = (key: string) => services.find((s) => s.id === key)?.id
function current() {
  const key = new URLSearchParams(location.search).get('listing') || path().replace('.html', '')
  return listings.find((i) => i.id === key)
}
function App() {
  const opener = useRef<HTMLElement | null>(null)
  const [item, update] = useState(current)
  const [subject, setSubject] = useState<string | null>(null)
  const [selected, select] = useState(service(fragment()) || 'landlord')
  const [saved, saveAll] = useState<string[]>(() => {
    try {
      const savedList = JSON.parse(localStorage.getItem(savedKey) || '[]')
      return listings.map((i) => i.id).filter((id) => Array.isArray(savedList) && savedList.includes(id))
    } catch {
      return []
    }
  })
  const save = (id: string) => {
    const next = saved.includes(id) ? saved.filter((s) => s !== id) : [...saved, id]
    saveAll(next)
    try {
      localStorage.setItem(savedKey, JSON.stringify(next))
    } catch {
      /* Saves remain available during this visit. */
    }
  }
  const contact = (topic = '') => setSubject(topic)
  const open = (next: Listing) => {
    if (!item) {
      opener.current = document.activeElement as HTMLElement
      history.replaceState({ ...history.state, catalogY: window.scrollY }, '')
      history.pushState({ fromCatalog: true }, '', detailLink(next))
    } else history.replaceState(history.state, '', detailLink(next))
    update(next)
  }
  const back = () => {
    if (history.state?.fromCatalog) {
      history.back()
      return
    }
    history.replaceState(null, '', './#listings')
    update(undefined)
  }
  useLayoutEffect(() => {
    document.title = item ? item.name + ' | ' + item.city + ' | Brodovsky CRE' : title
    if (item) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }
    const id = fragment()
    if (history.state?.catalogY != null) {
      window.scrollTo({ top: history.state.catalogY, behavior: 'instant' })
      const target = opener.current
      if (target && target.isConnected && target !== document.body) target.focus({ preventScroll: true })
      else document.querySelector<HTMLElement>('.catalog-title h2')?.focus({ preventScroll: true })
      return
    }
    if (id)
      document.getElementById(service(id) ? 'services' : id)?.scrollIntoView({ behavior: 'instant' })
  }, [item])
  useEffect(() => {
    if (path() === 'contact-us.html' && !fragment()) contact()
  }, [])
  useEffect(() => {
    function restore() {
      const next = current()
      if (next !== item) update(next)
      setSubject(null)
      const target = service(fragment())
      if (target && history.state?.catalogY == null) {
        select(target)
        requestAnimationFrame(() => document.getElementById('services')?.scrollIntoView())
      }
    }
    window.addEventListener('popstate', restore)
    window.addEventListener('hashchange', restore)
    return () => {
      window.removeEventListener('popstate', restore)
      window.removeEventListener('hashchange', restore)
    }
  }, [item])
  return (
    <>
      <a className="skip" href={item ? '#property' : '#listings'}>
        Skip to properties
      </a>
      <Header detail={!!item} select={select} contact={contact} />
      <main>
        <div hidden={!!item}>
          {!item && <Hero contact={contact} />}
          <Catalog contact={contact} open={open} saved={saved} save={save} />
          {!item && (
            <>
              <Services contact={contact} current={selected} select={select} />
              <Markets contact={contact} />
              <About contact={contact} />
            </>
          )}
        </div>
        {item && (
          <Suspense fallback={<div className="wrap loading">Opening property…</div>}>
            <Detail
              key={item.id}
              open={open}
              item={item}
              saved={saved}
              save={save}
              contact={contact}
              back={back}
            />
          </Suspense>
        )}
      </main>
      <Footer contact={contact} detail={!!item} />
      {subject !== null && (
        <Inquiry
          key={subject}
          subject={subject}
          back={item ? () => setSubject(null) : undefined}
          close={() => setSubject(null)}
        />
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
