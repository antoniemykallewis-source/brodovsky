import './transitions'
import { hydrateRoot, createRoot } from 'react-dom/client'
import { App } from './App'
import { services, listings, detailLink } from './content'

const path = location.pathname.split('/').pop() || 'index.html'
const oldId = new URLSearchParams(location.search).get('listing')
const oldListing = listings.find((i) => i.id === oldId)
const legacyService = services.find((s) => location.hash === '#' + s.id)
const root = document.getElementById('root')!
if (oldListing) location.replace(detailLink(oldListing))
else if (legacyService) location.replace('./' + legacyService.slug + '.html')
else {
  const app = <App path={oldId ? 'unavailable' : path} />
  if (root.hasChildNodes() && !oldId) hydrateRoot(root, app)
  else createRoot(root).render(app)
}
