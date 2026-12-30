import { Postmark } from './Postmark'
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { detailLink, listings } from './content'
import { SaveButton, type Saves } from './Listings'
import './tour.css'

// Visitors can thumb through all the addresses without leaving the skyline.
// Native scroll snap handles touch, trackpads and momentum. Buttons, keyboard
// and mouse dragging all move the same rail, so the selected address agrees.
export function PropertyTour(saves: Saves) {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState(0)
  const destination = useRef<number | null>(null)
  function select(index: number) {
    const rail = track.current
    if (rail?.contains(document.activeElement))
      (rail.children[index] as HTMLElement).focus({ preventScroll: true })
    setCurrent(index)
  }
  const opener = useRef<HTMLButtonElement>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; left: number } | null>(null)
  const dragged = useRef(false)
  const item = listings[current]
  function stride(el: HTMLElement) {
    return el.children.length < 2
      ? el.clientWidth
      : (el.children[1] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft
  }
  function seek(index: number, immediate = false) {
    const rail = track.current
    if (!rail) return
    const target = Math.max(0, Math.min(listings.length - 1, index))
    const jump = immediate || Math.abs(current - target) > 1
    const left = Math.min(rail.scrollWidth - rail.clientWidth, target * stride(rail))
    destination.current = jump || Math.abs(left - rail.scrollLeft) < 2 ? null : target
    select(target)
    rail.scrollTo({ left, behavior: jump ? 'instant' : 'auto' })
  }

  // Back can recreate the catalog from HTML when the browser evicts it
  // from the page cache. Keep the last preview in this history entry only.
  useEffect(() => {
    const previous = listings.findIndex((l) => l.id === history.state?.preview)
    if (previous < 0) return
    opener.current?.focus({ preventScroll: true })
    setCurrent(previous)
    setOpen(true)
  }, [])

  useEffect(() => {
    const modal = dialog.current,
      rail = track.current
    if (!open || !modal || !rail) return
    modal.showModal()
    seek(current, true)
    const watch = new ResizeObserver(() => {
      const active = rail.querySelector('[aria-current="true"]')
      if (active) seek([...rail.children].indexOf(active), true)
    })
    watch.observe(rail)
    return () => watch.disconnect()
  }, [open])

  if (!item) return null
  return (
    <>
      <button ref={opener} className="open-tour" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <span className="print-stack" aria-hidden="true">
          {listings
            .slice(0, 3)
            .reverse()
            .map((l) => (
              <img key={l.id} width="72" height="54" src={l.thumbnail} alt="" />
            ))}
          <Postmark />
        </span>
        <span className="tour-text">
          Preview {listings.length} {listings.length === 1 ? 'property' : 'properties'}
        </span>
      </button>
      {open && (
        <dialog
          ref={dialog}
          className="tour"
          aria-label="Property preview"
          onClick={(e) => {
            if (
              !e.defaultPrevented &&
              !e.metaKey &&
              !e.ctrlKey &&
              !e.shiftKey &&
              (e.target as Element).closest('a')
            ) {
              history.replaceState({ ...history.state, preview: item.id }, '')
            }
          }}
          onClose={() => {
            if (history.state?.preview) history.replaceState({ ...history.state, preview: null }, '')
            setOpen(false)
          }}
          onKeyDown={(e) => {
            if (e.altKey || e.ctrlKey || e.metaKey) return
            const to = {
              ArrowLeft: current - 1,
              ArrowRight: current + 1,
              Home: 0,
              End: listings.length - 1,
            }[e.key]
            if (to !== undefined) {
              e.preventDefault()
              seek(to)
            }
          }}
        >
          <div className="tour-inner">
            <div className="tour-head">
              <h2>Property preview</h2>
              <button onClick={() => dialog.current?.close()} aria-label="Close preview">
                <X />
              </button>
            </div>
            <div
              className="tour-track"
              ref={track}
              onScroll={(e) => {
                const el = e.currentTarget
                const step = stride(el)
                if (destination.current !== null) {
                  if (Math.abs(destination.current * step - el.scrollLeft) < 4)
                    destination.current = null
                  return
                }
                select(Math.min(listings.length - 1, Math.max(0, Math.round(el.scrollLeft / step))))
              }}
              onWheel={() => {
                destination.current = null
              }}
              onPointerUp={(e) => {
                if (!e.currentTarget.hasPointerCapture(e.pointerId)) drag.current = null
              }}
              onPointerDown={(e) => {
                destination.current = null
                dragged.current = false
                if (e.pointerType === 'mouse' && e.button === 0)
                  drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft }
              }}
              onPointerMove={(e) => {
                if (!drag.current || !e.buttons) return
                const dx = e.clientX - drag.current.x
                if (!dragged.current && Math.abs(dx) < 5) return
                const el = e.currentTarget
                dragged.current = true
                el.setPointerCapture(e.pointerId)
                el.style.scrollSnapType = 'none'
                el.scrollTo({ left: drag.current.left - dx, behavior: 'instant' })
              }}
              onLostPointerCapture={(e) => {
                const el = e.currentTarget
                if (!drag.current) return
                const delta = (drag.current.x - e.clientX) / stride(el)
                const steps =
                  Math.abs(delta) > 0.13
                    ? Math.sign(delta) * Math.max(1, Math.round(Math.abs(delta)))
                    : 0
                const next = Math.round(drag.current.left / stride(el)) + steps
                drag.current = null
                el.style.removeProperty('scroll-snap-type')
                seek(next)
              }}
              onDragStart={(e) => e.preventDefault()}
              onClickCapture={(e) => {
                if (dragged.current) {
                  e.preventDefault()
                  e.stopPropagation()
                  dragged.current = false
                }
              }}
            >
              {listings.map((l, i) => (
                <a
                  key={l.id}
                  href={detailLink(l)}
                  aria-current={i === current}
                  aria-hidden={i !== current}
                  tabIndex={i === current ? 0 : -1}
                  aria-label={'View ' + l.name}
                  onClick={(e) => {
                    if (current !== i) {
                      e.preventDefault()
                      seek(i)
                    }
                  }}
                >
                  <img
                    data-property={l.id}
                    src={l.photo}
                    loading={i === current ? 'eager' : 'lazy'}
                    alt={l.alt}
                  />
                </a>
              ))}
            </div>
            <div className="tour-foot">
              <div className="tour-caption" aria-live="polite" aria-atomic="true">
                <div key={item.id}>
                  <h3>
                    <a href={detailLink(item)}>{item.name}</a>
                  </h3>
                  <p>
                    {item.name === item.address ? item.city + ', CA' : item.address + ', ' + item.city}
                  </p>
                  <strong>{item.price}</strong>
                  <span>
                    {item.deal} · {item.size}
                  </span>
                </div>
              </div>
              <div className="tour-control">
                <a href={detailLink(item)} className="primary">
                  View property
                </a>
                <SaveButton {...saves} item={item} />
              </div>
              <div className="tour-scrub">
                <button
                  aria-label="Previous property"
                  onClick={() => seek(current === 0 ? listings.length - 1 : current - 1)}
                >
                  <ArrowLeft />
                </button>
                <div className="tour-prints">
                  {listings.map((l, i) => (
                    <button
                      aria-label={'Preview ' + l.name}
                      aria-pressed={i === current}
                      key={l.id}
                      onClick={() => seek(i)}
                    >
                      <img src={l.thumbnail} alt="" />
                    </button>
                  ))}
                </div>
                <button aria-label="Next property" onClick={() => seek((current + 1) % listings.length)}>
                  <ArrowRight />
                </button>
              </div>
            </div>
          </div>
        </dialog>
      )}
    </>
  )
}
