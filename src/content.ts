export const company = {
  email: 'mike@brodovsky.com',
  phone: '916.955.1053',
  call: 'tel:+19169551053',
  address: '3126 O St, Sacramento, CA 95816',
  map: 'https://www.google.com/maps/search/?api=1&query=3126+O+St+Sacramento+CA+95816',
  license: '01892483',
}

export const views = [
  {
    image: 'tower-bridge',
    name: 'Tower Bridge',
    alt: 'Sacramento’s golden Tower Bridge and the downtown skyline at sunset',
  },
  { image: 'downtown', name: 'Downtown Sacramento', alt: 'Daybreak over downtown Sacramento' },
  {
    image: 'capitol',
    name: 'California State Capitol',
    alt: 'White dome of the California State Capitol framed by autumn trees',
  },
]

export type Listing = {
  id: string
  name: string
  city: string
  type: string
  size: string
  deal: 'For Lease' | 'For Sale'
  price: number
  photo: string
  alt: string
  description: string
}

// Fictional sample inventory. Switch to false only after replacing the sample records and photos.
export const demoListings = true
export const listings: Listing[] = [
  {
    id: 'juniper-row-offices',
    name: 'Juniper Row Offices',
    deal: 'For Lease',
    city: 'Sacramento',
    type: 'Office',
    size: '850 SF',
    price: 1650,
    photo: './photos/juniper.webp',
    alt: 'Tree-lined street beside a Sacramento office building',
    description:
      'A compact Sacramento office for a small team or solo practice. Ask about the suite layout, access hours, and which utilities are included in the rent.',
  },
  {
    id: 'orchard-bend-retail-plaza',
    name: 'Orchard Bend Retail Plaza',
    deal: 'For Lease',
    city: 'Roseville',
    type: 'Retail',
    size: '1,600 SF',
    price: 3200,
    photo: './photos/orchard.webp',
    alt: 'Corner storefronts at a Northern California shopping plaza',
    description:
      'A retail space in Roseville with room for a neighborhood shop or service business. Ask about permitted uses, storefront signage, and tenant improvements.',
  },
  {
    id: 'copper-finch-warehouse',
    name: 'Copper Finch Warehouse',
    deal: 'For Sale',
    city: 'Rocklin',
    type: 'Industrial',
    size: '12,000 SF',
    price: 2400000,
    photo: './photos/copper.webp',
    alt: 'Modern industrial building with a white metal exterior',
    description:
      'An industrial property for a business considering a move from leasing to ownership. Discuss clear height, loading access, and power requirements with the broker.',
  },
  {
    id: 'meadowline-commercial-lot',
    name: 'Meadowline Commercial Lot',
    deal: 'For Sale',
    city: 'Elk Grove',
    type: 'Land',
    size: '1.8 acres',
    price: 795000,
    photo: './photos/land.webp',
    alt: 'Aerial view of open land near a suburban neighborhood',
    description:
      'A commercial land opportunity in Elk Grove. Review zoning, utility connections, and access with the broker before planning a development.',
  },
]
export const services = [
  {
    id: 'landlord',
    name: 'Landlord Representation',
    text: 'We look for established businesses ready to expand or relocate, screen prospective tenants, and negotiate terms with the long-term income of your building in mind.',
  },
  {
    id: 'tenant',
    name: 'Tenant Representation',
    text: 'We start with your customers, budget, and day-to-day operations. We compare locations and market rents, then negotiate the lease, from the base rent to concessions and renewal options.',
  },
  {
    id: 'sales',
    name: 'Investment Sales',
    text: 'Whether you’re buying or selling, we review operating expenses, leases, and comparable sales nearby. We use those numbers to set a price and guide negotiations through closing.',
  },
  {
    id: 'management',
    name: 'Property Management',
    text: 'We walk properties with vendors to check the quality of repairs, stay in touch with tenants, and catch maintenance issues before they become costly.',
  },
]
