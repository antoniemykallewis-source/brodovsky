import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { build } from 'esbuild'
import { loadEnv } from 'vite'
const env = loadEnv('production', process.cwd(), 'VITE_')
const origin = new URL(
  (process.env.PAGES_URL || 'https://antoniemykallewis-source.github.io/brodovsky/docs/').replace(
    /\/?$/,
    '/',
  ),
)
const base = origin.href
const escape = (s) =>
  s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const absolute = (path) => new URL(path, base).href
const app = await build({
  stdin: {
    contents: `
 import { createElement } from 'react'
 import { renderToString } from 'react-dom/server'
 import { App } from './src/App'
 export { listings, services, company } from './src/content'
 export function html(path){return renderToString(createElement(App,{path}))}
 `,
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  platform: 'node',
  format: 'cjs',
  jsx: 'automatic',
  packages: 'external',
  loader: { '.css': 'empty' },
  define: {
    'import.meta.env': JSON.stringify({
      VITE_INQUIRY_ENDPOINT: env.VITE_INQUIRY_ENDPOINT,
      VITE_BOOKING_URL: env.VITE_BOOKING_URL,
    }),
  },
})
const output = {}
new Function('require', 'module', app.outputFiles[0].text)(createRequire(import.meta.url), output)
const { listings, services, company, html } = output.exports
const homeTitle = company.name + ' | Sacramento, CA'
const homeDescription =
  'Buy, sell or lease commercial space in Greater Sacramento. Explore current listings and contact Mike Brodovsky at ' +
  company.phone +
  '.'
const business = {
  '@context': 'https://schema.org',
  '@type': 'RealEstateAgent',
  '@id': base + '#brokerage',
  name: company.name,
  url: base,
  image: absolute('share.jpg'),
  logo: absolute('brand.svg'),
  telephone: '+1-916-955-1053',
  email: company.email,
  hasMap: company.map,
  sameAs: [company.profile, company.map],
  foundingDate: '2011',
  founder: { '@type': 'Person', name: 'Mike Brodovsky' },
  address: {
    '@type': 'PostalAddress',
    streetAddress: '3126 O Street',
    addressLocality: 'Sacramento',
    addressRegion: 'CA',
    postalCode: '95816',
    addressCountry: 'US',
  },
  areaServed: 'Greater Sacramento, California',
}
const template = readFileSync('dist/index.html', 'utf8')
  .replace(/<script>[\s\S]*?<\/script>/, '')
  .replace(/<meta\s+(?:property="og:|name="description)[^>]*>/g, '')
  .replace(/^[ \t]+$/gm, '')
const sitemap = []
const slugs = new Set(['credits', '404'])
function render({
  slug,
  kind = 'home',
  title = homeTitle,
  summary = homeDescription,
  image = './share.jpg',
  schema = business,
  modified,
  alias = false,
}) {
  if (!/^[a-z0-9-]+$/.test(slug) || slugs.has(slug))
    throw Error('Invalid or duplicate page slug ' + slug)
  slugs.add(slug)
  const file = slug + '.html'
  const url = slug === 'index' || alias ? base : absolute(file)
  const preview = image.replace('./photos/', './social/').replace('.webp', '.jpg')
  const social = existsSync('dist/' + preview) ? preview : image
  const tags = [
    '<title>' + escape(title) + '</title>',
    '<link rel="canonical" href="' + escape(url) + '">',
    ...Object.entries({
      'og:type': 'website',
      'og:site_name': company.name,
      'og:title': title,
      'og:description': summary,
      'og:url': url,
      'og:image': absolute(social),
      'og:image:alt': title,
      description: summary,
      'twitter:card': 'summary_large_image',
      'twitter:image': absolute(social),
    }).map(
      ([k, v]) =>
        '<meta ' +
        (k.startsWith('og:') ? 'property' : 'name') +
        '="' +
        k +
        '" content="' +
        escape(v) +
        '">',
    ),
    '<script type="application/ld+json">' +
      JSON.stringify(schema).replaceAll('<', '\\u003c') +
      '</script>',
    '<!-- ' + kind + ' -->',
  ].join('\n    ')
  const page = template
    .replace(/<title>.*?<\/title>/, () => tags)
    .replace('<div id="root"></div>', () => '<div id="root">' + html(file) + '</div>')
  for (const token of [
    '<title>',
    'name="description"',
    'property="og:title"',
    'property="og:image"',
    'rel="canonical"',
    '<h1>',
  ]) {
    if (page.split(token).length !== 2) throw Error(file + ' needs exactly one ' + token)
  }
  writeFileSync('dist/' + file, page)
  if (!alias)
    sitemap.push(
      '<url><loc>' +
        escape(url) +
        '</loc>' +
        (modified ? '<lastmod>' + modified + '</lastmod>' : '') +
        '</url>',
    )
}
render({ slug: 'index' })
for (const s of services) {
  render({
    slug: s.slug,
    kind: 'service',
    title: s.name + ' in Sacramento | Brodovsky CRE',
    summary: s.summary + ' ' + s.intro,
    image: s.photo,
    schema: {
      '@context': 'https://schema.org',
      '@type': 'Service',
      serviceType: s.name,
      name: s.title,
      description: s.summary,
      areaServed: 'Greater Sacramento, California',
      provider: business,
    },
  })
}
for (const i of listings) {
  for (const file of [
    i.photo,
    i.thumbnail,
    ...i.gallery.map((p) => p.src),
    ...i.brochures.map((b) => b.url),
    ...i.plans.map((p) => p.url),
  ]) {
    if (!file.startsWith('./') || !existsSync('dist/' + file))
      throw Error('Missing listing asset ' + file)
  }
  const summary = i.address + ', ' + i.city + ' · ' + i.size + ' · ' + i.price + '. ' + i.description
  render({
    slug: i.id,
    kind: 'listing',
    title: i.name + ' ' + i.deal + ' | ' + i.city + ' | Brodovsky CRE',
    summary,
    image: i.photo,
    modified: i.updated,
    schema: {
      '@context': 'https://schema.org',
      '@type': 'RealEstateListing',
      name: i.name,
      url: absolute(i.id + '.html'),
      description: summary,
      image: absolute(i.photo),
      dateModified: i.updated,
      publisher: business,
      mainEntity: {
        '@type': 'Place',
        name: i.name,
        address: {
          '@type': 'PostalAddress',
          streetAddress: i.address,
          addressLocality: i.city,
          addressRegion: 'CA',
          postalCode: i.zip,
          addressCountry: 'US',
        },
      },
    },
  })
}
for (const slug of ['home', 'attorneys', 'contact-us']) render({ slug, alias: true })
writeFileSync(
  'dist/sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    sitemap.join('\n') +
    '\n</urlset>\n',
)
writeFileSync('dist/robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + absolute('sitemap.xml') + '\n')
writeFileSync(
  'dist/404.html',
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page not found | Brodovsky CRE</title><style>body{margin:0;font:18px/1.5 system-ui,sans-serif;background:#103c35;color:#fff}main{padding:10vh 8vw;max-width:820px}img{width:60px}h1{font-size:clamp(40px,6vw,84px);letter-spacing:-.05em;line-height:1.05}a{color:inherit;font-weight:600}p>a{display:inline-block;padding:15px 22px;background:#f7c659;color:#103c35;text-decoration:none;border-radius:6px}</style></head><body><main><img alt="" src="${absolute('brand.svg')}"><div>Brodovsky Commercial Real Estate</div><h1>We couldn’t find this page.</h1>Property listings can change or be taken off the market.<p><a href="${base}#listings">View current properties</a></p>Call Mike at <a href="${company.call}">${company.phone}</a>.</main></body></html>`,
)
