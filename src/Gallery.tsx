import { useRef, useState, useEffect, type PointerEvent, type KeyboardEvent } from 'react'
import { ArrowLeft, ArrowRight, Maximize2, Minus, Plus, X } from 'lucide-react'
import { photoSet, type Listing } from './content'
import './gallery.css'

type Point = { x: number; y: number }
type View = Point & { scale: number }
const fit = { x: 0, y: 0, scale: 1 }
const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value))
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

function gesture(points: Map<number, Point>) {
  const [a, b] = points.values()
  if (!b) return { ...a, distance: 0 }
  return {
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    distance: Math.hypot(a.x - b.x, a.y - b.y),
  }
}

type StageProps = {
  item: Listing
  index: number
  choose: (index: number) => void
  full?: boolean
  expand?: () => void
}

function Stage({ item, index, choose, full, expand }: StageProps) {
  const photos = photoSet(item)
  const count = photos.length
  const wrap = (i: number) => (i + count) % count
  const rail = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const fingers = useRef(new Map<number, Point>())
  const lastTap = useRef({ x: 0, y: 0, time: 0 })
  const [view, setView] = useState(fit)
  const interaction = useRef({
    start: { x: 0, y: 0, distance: 0 },
    view: fit,
    lastX: 0,
    time: 0,
    velocity: 0,
    drag: 0,
    moved: false,
  })

  // Measure the actual contained image, including portrait shots with side gutters.
  function constrain({ x, y, scale }: View) {
    const photo = image.current!
    const width = photo.clientWidth,
      height = photo.clientHeight
    if (!photo.naturalWidth || scale <= 1) return fit
    const ratio = Math.min(width / photo.naturalWidth, height / photo.naturalHeight) * scale
    return {
      x: clamp(x, Math.max(0, (photo.naturalWidth * ratio - width) / 2)),
      y: clamp(y, Math.max(0, (photo.naturalHeight * ratio - height) / 2)),
      scale,
    }
  }

  // Keep the inspected detail under the pointer or the midpoint of a pinch.
  function zoom(scale: number, origin: Point = fit, target = origin, base = view) {
    scale = Math.min(5, Math.max(1, scale))
    setView(
      constrain({
        scale,
        x: target.x - ((origin.x - base.x) * scale) / base.scale,
        y: target.y - ((origin.y - base.y) * scale) / base.scale,
      }),
    )
  }

  useEffect(() => {
    if (!full) return
    const reset = () => setView(fit)
    window.addEventListener('resize', reset)
    return () => window.removeEventListener('resize', reset)
  }, [full])

  // A new fragment can change the full-screen photo while it is zoomed in.
  useEffect(() => setView(fit), [index])

  function navigate(step: number) {
    const track = rail.current!
    const state = interaction.current
    const width = track.clientWidth
    const offset = state.drag + Math.sign(step) * width
    track.getAnimations().forEach((a) => a.cancel())
    track.style.transform = ''
    // A direct thumbnail jump may skip several adjacent photos.
    if (Math.abs(step) > 1 && !reduced()) {
      track.animate([{ opacity: 0.6 }, { opacity: 1 }], { duration: 180, easing: 'ease-out' })
    } else if (offset && !reduced() && view.scale === 1) {
      const duration = Math.max(130, Math.min(385, Math.abs(offset) / (1.3 + Math.abs(state.velocity))))
      track.animate(
        [{ transform: `translate3d(${offset}px,0,0)` }, { transform: 'translate3d(0,0,0)' }],
        { duration, easing: 'cubic-bezier(.2,.74,.24,1)' },
      )
    }
    state.drag = state.velocity = 0
    if (step) {
      setView(fit)
      choose(wrap(index + step))
    }
  }

  function point(event: PointerEvent) {
    const r = frame.current!.getBoundingClientRect()
    return { x: event.clientX - r.left - r.width / 2, y: event.clientY - r.top - r.height / 2 }
  }

  function begin(time: number, moved = false) {
    const start = gesture(fingers.current)
    interaction.current = { start, view, lastX: start.x, time, velocity: 0, drag: 0, moved }
  }

  function down(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || fingers.current.size >= (full ? 2 : 1)) return
    frame.current!.focus({ preventScroll: true })
    frame.current!.setPointerCapture(event.pointerId)
    rail.current!.getAnimations().forEach((a) => a.cancel())
    fingers.current.set(event.pointerId, point(event))
    if (fingers.current.size === 2) rail.current!.style.transform = ''
    begin(event.timeStamp, fingers.current.size > 1)
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    if (!fingers.current.has(event.pointerId)) return
    fingers.current.set(event.pointerId, point(event))
    const now = gesture(fingers.current)
    const state = interaction.current
    const delta = now.x - state.start.x
    if (Math.hypot(delta, now.y - state.start.y) > 5) state.moved = true
    if (state.start.distance || state.view.scale > 1) {
      const factor = state.start.distance ? now.distance / state.start.distance : 1
      zoom(state.view.scale * factor, state.start, now, state.view)
    } else if (count > 1 && state.moved) {
      const elapsed = event.timeStamp - state.time
      if (elapsed > 0) {
        const speed = (now.x - state.lastX) / elapsed
        state.velocity = state.velocity * 0.25 + speed * 0.75
      }
      state.lastX = now.x
      state.time = event.timeStamp
      state.drag = clamp(delta, rail.current!.clientWidth)
      rail.current!.style.transform = `translate3d(${state.drag}px,0,0)`
    }
  }

  function end(event: PointerEvent<HTMLDivElement>) {
    if (!fingers.current.delete(event.pointerId)) return
    if (fingers.current.size) return begin(event.timeStamp, true)
    const state = interaction.current
    if (event.type !== 'pointerup') return navigate(0)
    if (state.drag) {
      const speed = event.timeStamp - state.time < 85 ? state.velocity : 0
      const projected = state.drag + (reduced() ? 0 : clamp(speed * 145, 210))
      const threshold = Math.min(105, rail.current!.clientWidth * 0.22)
      navigate(Math.abs(projected) >= threshold ? -Math.sign(projected) : 0)
    } else if (!state.moved) {
      if (!full) return expand?.()
      const here = point(event),
        last = lastTap.current
      if (
        last.time > 0 &&
        event.timeStamp - last.time < 320 &&
        Math.hypot(here.x - last.x, here.y - last.y) < 24
      ) {
        zoom(view.scale > 1 ? 1 : 2.5, here)
        lastTap.current.time = 0
      } else lastTap.current = { ...here, time: event.timeStamp }
    }
  }

  function keys(e: KeyboardEvent) {
    if (e.metaKey || e.ctrlKey || e.altKey) return
    if (full && ['=', '+', '-', '0'].includes(e.key)) {
      zoom(e.key === '0' ? 1 : view.scale + (e.key === '-' ? -0.5 : 0.5))
    } else if (view.scale > 1 && e.key.startsWith('Arrow')) {
      const x = e.key === 'ArrowRight' ? -64 : e.key === 'ArrowLeft' ? 64 : 0
      const y = e.key === 'ArrowDown' ? -64 : e.key === 'ArrowUp' ? 64 : 0
      setView(constrain({ ...view, x: view.x + x, y: view.y + y }))
    } else if (count > 1 && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
      const step =
        e.key === 'Home' ? -index : e.key === 'End' ? count - index - 1 : e.key === 'ArrowLeft' ? -1 : 1
      navigate(step)
      const strip = (e.target as HTMLElement).closest('.filmstrip')
      if (strip) (strip.children[wrap(index + step)] as HTMLElement).focus({ preventScroll: true })
    } else return
    e.preventDefault()
  }

  const strip = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const row = strip.current
    if (!row) return
    const thumb = row.children[index] as HTMLElement
    row.scrollTo({
      left: thumb.offsetLeft + (thumb.clientWidth - row.clientWidth) / 2,
      behavior: reduced() ? 'instant' : 'smooth',
    })
  }, [index])

  const controls = count > 1 && (
    <div className="photo-nav">
      <button aria-label="Previous photo" onClick={() => navigate(-1)}>
        <ArrowLeft size={19} />
      </button>
      <span aria-live="polite" aria-atomic="true">
        {index + 1} / {count}
      </span>
      <button aria-label="Next photo" onClick={() => navigate(1)}>
        <ArrowRight size={19} />
      </button>
    </div>
  )

  return (
    <div className="gallery-stage" onKeyDown={keys}>
      <div className="gallery-photo">
        <div
          ref={frame}
          tabIndex={-1}
          className="gallery-frame"
          data-zoom={view.scale > 1}
          style={{ viewTransitionName: full ? 'none' : 'property-' + item.id }}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          onLostPointerCapture={end}
        >
          <div className="gallery-rail" ref={rail}>
            <img
              ref={image}
              src={photos[index].src}
              alt={photos[index].alt}
              draggable={false}
              style={{ transform: `translate3d(${view.x}px,${view.y}px,0) scale(${view.scale})` }}
            />
            {count > 1 &&
              view.scale === 1 &&
              [-1, 1].map((step) => (
                <div
                  key={step}
                  aria-hidden="true"
                  style={{
                    backgroundImage: `url("${photos[wrap(index + step)].src}")`,
                    transform: `translateX(${step * 100}%)`,
                  }}
                />
              ))}
          </div>
        </div>
        {!full && (
          <button
            className="gallery-expand"
            onClick={expand}
            aria-label="Enlarge photo"
            aria-haspopup="dialog"
          >
            <Maximize2 size={18} />
          </button>
        )}
        {full && controls}
      </div>
      {!full && (
        <div className="gallery-caption">
          <span>{photos[index].alt}</span>
          {controls}
        </div>
      )}
      {full && (
        <div className="gallery-tools">
          <div>
            <strong>{item.name}</strong>
            <span>{photos[index].alt}</span>
          </div>
          <div className="gallery-zoom" role="group" aria-label="Zoom controls">
            <button
              aria-label="Zoom out"
              onClick={() => zoom(view.scale - 0.5)}
              disabled={view.scale <= 1}
            >
              <Minus size={18} />
            </button>
            <button aria-label="Reset zoom" aria-live="polite" onClick={() => zoom(1)}>
              {Math.round(view.scale * 100)}%
            </button>
            <button
              aria-label="Zoom in"
              onClick={() => zoom(view.scale + 0.5)}
              disabled={view.scale >= 5}
            >
              <Plus size={18} />
            </button>
          </div>
          <button
            aria-label="Close gallery"
            className="gallery-close"
            onClick={(e) => e.currentTarget.closest('dialog')?.close()}
          >
            <X size={22} />
          </button>
        </div>
      )}
      {count > 1 && (
        <div className="filmstrip" role="group" aria-label="Choose a property photo" ref={strip}>
          {photos.map((photo, i) => (
            <button
              key={photo.src}
              onClick={() => navigate(i - index)}
              aria-label={photo.alt}
              aria-pressed={i === index}
            >
              <img alt="" src={photo.src} draggable={false} />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function Gallery({ item, onPhotoChange }: { item: Listing; onPhotoChange: () => void }) {
  const viewer = useRef<HTMLDialogElement>(null)
  const [index, setIndex] = useState(0)
  const [expanded, show] = useState(false)
  useEffect(() => {
    // Hydrate the same first frame as the server before reading a shared link.
    function restore() {
      onPhotoChange()
      const photo = Number(/^#photo-([1-9]\d*)$/.exec(location.hash)?.[1])
      setIndex(photo <= item.gallery.length + 1 ? photo - 1 : 0)
    }
    restore()
    window.addEventListener('hashchange', restore)
    return () => window.removeEventListener('hashchange', restore)
  }, [item, onPhotoChange])

  function choose(next: number) {
    onPhotoChange()
    setIndex(next)
    // A whole gallery visit remains one history entry, including in the lightbox.
    history.replaceState(history.state, '', '#photo-' + (next + 1))
  }

  useEffect(() => {
    if (expanded) {
      viewer.current?.showModal()
      viewer.current?.querySelector<HTMLButtonElement>('.gallery-close')?.focus({ preventScroll: true })
    }
  }, [expanded])
  const props = { item, index, choose }
  return (
    <div className="gallery" role="region" aria-label={item.name + ' photos'}>
      <Stage {...props} expand={() => show(true)} />
      {expanded && (
        <dialog
          className="full-gallery"
          ref={viewer}
          aria-label="Property photos"
          onClose={() => show(false)}
        >
          <Stage {...props} full />
        </dialog>
      )}
    </div>
  )
}
