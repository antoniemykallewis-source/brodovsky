// Only the chosen photo participates in a page transition. A browser may
// restore a live page (and an open dialog) from its back/forward cache.
function connectPhoto(transition: ViewTransition | null, url?: string | null) {
  if (!transition || !url) return
  const id = new URL(url).pathname
    .split('/')
    .pop()
    ?.replace(/\.html$/, '')
  if (!id || !/^[a-z0-9-]+$/.test(id)) return
  const context = document.querySelector('dialog.tour[open]') || document
  const photo = context.querySelector<HTMLElement>('[data-property="' + id + '"]')
  if (!photo || photo.offsetWidth === 0) return
  const rect = photo.getBoundingClientRect()
  if (rect.bottom < 0 || rect.top > innerHeight) return
  photo.style.viewTransitionName = 'property-' + id
  transition.finished.finally(() => photo.style.removeProperty('view-transition-name'))
}

window.addEventListener('pageswap', (e) => connectPhoto(e.viewTransition, e.activation?.entry.url))
window.addEventListener('pagereveal', (e) => {
  const { navigation } = window as Window & { navigation?: { activation?: NavigationActivation } }
  connectPhoto(e.viewTransition, navigation?.activation?.from?.url)
})
