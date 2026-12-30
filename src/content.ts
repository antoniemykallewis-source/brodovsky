import inventory from './inventory.json'
export const company = {
  name: 'Brodovsky Commercial Real Estate',
  email: 'mike@brodovsky.com',
  phone: '916.955.1053',
  call: 'tel:+19169551053',
  address: '3126 O Street, Sacramento, CA 95816',
  map: 'https://www.google.com/maps?cid=134695475006829751',
  license: '01892483',
  reviews:
    'https://www.chamberofcommerce.com/business-directory/california/sacramento/commercial-real-estate-agency/2023537354-brodovsky-commercial-real-estate',
  profile: 'https://www.loopnet.com/commercial-real-estate-brokers/profile/michael-brodovsky/4xdwpdjb',
  online: 'https://www.916cre.com/contact-us.html',
}
export type Listing = Omit<(typeof inventory)[number], 'deal' | 'specs'> & {
  deal: 'For Lease' | 'For Sale'
  specs: Record<string, string | undefined>
}
export const listings = inventory as Listing[]
export const detailLink = (item: Listing) => './' + item.id + '.html'
export const photoSet = (item: Listing) => [{ src: item.photo, alt: item.alt }, ...item.gallery]
export const serviceLink = (s: Service) => './' + s.slug + '.html'
export const fullAddress = (item: Listing) => item.address + ', ' + item.city + ', CA ' + item.zip
export const dateText = (d: string) =>
  new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(d))
export const services = [
  {
    id: 'tenant',
    slug: 'tenant-representation',
    name: 'Tenant representation',
    title: 'Find a space for your business',
    action: 'Discuss a space search',
    summary: 'Compare locations and the full cost of each lease before you sign.',
    intro:
      'Bring Mike your target opening date and a typical day in your business. Those two details can rule out a space before you spend time on a tour.',
    photo: './photos/2339-fair-oaks.webp',
    alt: 'Storefronts on Fair Oaks Boulevard in Sacramento',
    sections: [
      [
        'Which buildings can work?',
        'A restaurant may need a patio or a specific exhaust route. A delivery business needs to get a truck through the loading door. Mike checks the practical limits of a space with the listing broker before you commit to a location.',
      ],
      [
        'Compare the actual rent',
        'Two landlords can quote the same rent per square foot and send very different bills. Mike separates base rent from common area charges and other expenses, then discusses who pays for improvements and when rent starts.',
      ],
    ],
    example: '2339-fair-oaks',
  },
  {
    id: 'landlord',
    slug: 'landlord-representation',
    name: 'Landlord representation',
    title: 'Lease your commercial property',
    action: 'Discuss a vacancy',
    summary: 'Set an asking rent and reach tenants whose business fits the building.',
    intro:
      'A vacancy starts with a walk through the property. Mike looks at what a new tenant could use on day one and what it would take to get the space ready.',
    photo: './photos/river-park.webp',
    alt: 'Shops and parking at River Park Shopping Center',
    sections: [
      [
        'Setting a rent',
        'Mike compares your space with nearby buildings and asks what a tenant will need to spend before opening. A higher asking rent can leave less room for improvements. The useful comparison is what you keep over the lease term.',
      ],
      [
        'Finding the tenant',
        'Mike contacts established businesses that may be expanding or relocating. He reviews how a prospective tenant will operate in your building and works through lease terms with you before you accept an offer.',
      ],
    ],
    example: 'river-park',
  },
  {
    id: 'sales',
    slug: 'investment-sales',
    name: 'Investment sales',
    title: 'Buy or sell a commercial building',
    action: 'Discuss a purchase or sale',
    summary: 'Evaluate a purchase or prepare a property for sale in Greater Sacramento.',
    intro:
      'For an owner preparing to sell, the first question is what a buyer can verify. For a buyer, it’s which parts of the income will continue after closing.',
    photo: './photos/the-orleans.webp',
    alt: 'The Orleans mixed-use property in Old Sacramento',
    sections: [
      [
        'For sellers',
        'Mike reviews the rent roll against the leases and looks at how recent local sales compare with your building. Putting the supporting documents together early means buyers can price the property with fewer assumptions.',
      ],
      [
        'For buyers',
        'A fully occupied building can still have substantial rollover risk. Mike looks at lease expiration dates and operating costs with you, then helps frame the offer and the time needed for inspections.',
      ],
    ],
    example: 'the-orleans',
  },
  {
    id: 'management',
    slug: 'property-management',
    name: 'Property management',
    title: 'Manage a commercial property',
    action: 'Talk about management',
    summary: 'Keep up with tenant needs and check that repairs match the invoices.',
    intro:
      'Mike walks properties with vendors so he can compare work on site with the services the owner is paying for. He also keeps in touch with tenants between lease renewals.',
    photo: './photos/teal-park.webp',
    alt: 'Office buildings and landscaping at Teal Park in Carmichael',
    sections: [
      [
        'What needs attention?',
        'A recurring repair may be a symptom of a larger issue. Mike starts with the building’s maintenance history and talks with tenants about problems that keep coming back.',
      ],
      [
        'Discuss your property',
        'Tell Mike which parts of the operation you already handle and where you need help. An address and a recent example of a tenant or maintenance issue are enough for the first conversation.',
      ],
    ],
    example: '',
  },
]
export type Service = (typeof services)[number]
export const reviews = [
  {
    by: 'Brandon G',
    note: 'Owner, Flawless Boxing & Fitness',
    date: 'Jan 2024',
    quote:
      'As the owner of Flawless Boxing And Fitness, securing the right commercial leases for my studio was crucial, and Mike exceeded all expectations.',
  },
  {
    by: 'Kimberly Delaney',
    note: '',
    date: 'Dec 2023',
    quote:
      'He has been proactive, responded promptly, made time for me and taken extra time to help me understand when I have questions.',
  },
  {
    by: 'Anthony O’Connor',
    note: '',
    date: 'Feb 2023',
    quote:
      'Mike and the team at Brodovsky Commercial are top tier when it comes to commercial real estate sales and leasing.',
  },
]
