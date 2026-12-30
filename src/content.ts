import inventory from './inventory.json'
export const company = {
  email: 'mike@brodovsky.com',
  phone: '916.955.1053',
  call: 'tel:+19169551053',
  address: '3126 O St, Sacramento, CA 95816',
  map: 'https://www.google.com/maps/search/?api=1&query=3126+O+St+Sacramento+CA+95816',
  license: '01892483',
}

export type Listing = {
  id: string
  name: string
  city: string
  type: string
  size: string
  deal: 'For Lease' | 'For Sale'
  price: number
  photo: string
  thumbnail?: string
  gallery: { src: string; alt: string }[]
  questions: string[]
  address?: string
  available?: string
  floorPlan?: string
  specs?: Record<string, string>
  alt: string
  description: string
}

export const demoListings = true
export const listings = inventory as Listing[]
export const services = [
  {
    id: 'landlord',
    name: 'Landlord Representation',
    image: 'owners',
    action: 'Discuss my vacancy',
    text: 'We walk your building, identify businesses ready to move or expand, and screen prospective tenants. Then we negotiate terms that protect the long-term income of the property.',
  },
  {
    id: 'tenant',
    name: 'Tenant Representation',
    image: 'tenants',
    action: 'Find my next location',
    text: 'Who are your customers? What does your team need every day? We use those answers to compare spaces, check market rents and negotiate improvements, concessions and renewal options.',
  },
  {
    id: 'sales',
    name: 'Investment Sales',
    image: 'sales',
    action: 'Discuss a purchase or sale',
    text: 'We review leases, operating costs and nearby sales to understand what a property is worth. We help buyers and owners negotiate the price and work through closing.',
  },
  {
    id: 'management',
    name: 'Property Management',
    image: 'management',
    action: 'Request a management proposal',
    text: 'We check in directly with tenants and walk the property with vendors to verify repairs. Regular visits help us catch small maintenance issues before they become expensive.',
  },
]
export const trackRecord: { property: string; outcome: string; role: string; image: string }[] = []
export const testimonials: { quote: string; by: string }[] = []
export const dollars = (value: number) =>
  value.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
export const priceLabel = (item: Listing) =>
  dollars(item.price) + (item.deal === 'For Lease' ? ' /mo' : '')
export const area = (item: Listing) =>
  parseFloat(item.size.replaceAll(',', '')) * (item.size.toLowerCase().includes('acre') ? 43560 : 1)
export function unitPrice(item: Listing) {
  const perFoot = item.price / area(item)
  const monthly = item.deal === 'For Lease'
  return (
    '$' +
    perFoot.toLocaleString('en-US', {
      minimumFractionDigits: monthly || perFoot % 1 ? 2 : 0,
      maximumFractionDigits: 2,
    }) +
    (monthly ? ' /SF/mo' : ' /SF')
  )
}
export function photoSet(item: Listing) {
  return [{ src: item.photo, alt: item.alt }, ...item.gallery]
}
export const detailLink = (item: Listing) =>
  import.meta.env.DEV ? './?listing=' + item.id : './' + item.id + '.html'
