import { copyFileSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
const items = JSON.parse(readFileSync('src/inventory.json', 'utf8'))
const reserved = new Set([
  'index',
  'credits',
  'home',
  'landlord-representation',
  'tenant-representation',
  'attorneys',
  'contact-us',
])
for (const page of [...reserved].slice(2)) copyFileSync('dist/index.html', `dist/${page}.html`)
const escape = (s) =>
  s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const root = process.env.PAGES_URL || 'https://antoniemykallewis-source.github.io/brodovsky/docs/'
const template = readFileSync('dist/index.html', 'utf8')
const demo = template.includes('noindex')
for (const i of items) {
  if (!/^[a-z0-9-]+$/.test(i.id) || reserved.has(i.id))
    throw Error('Invalid or duplicate listing id ' + i.id)
  reserved.add(i.id)
  for (const file of [i.photo, i.thumbnail, i.floorPlan, ...i.gallery.map((p) => p.src)]) {
    if (file?.startsWith('./') && !existsSync('dist/' + file))
      throw Error('Missing listing asset ' + file)
  }
  const title = escape(i.name + ' | ' + i.city + ' | Brodovsky CRE')
  const description = escape(
    (demo ? 'Sample property. ' : '') +
      i.deal +
      ' · ' +
      i.size +
      ' · ' +
      i.city +
      ', CA. ' +
      i.description,
  )
  const html = template
    .replace(/<link\s+rel="preload"[^>]+>/g, '')
    .replace(/<title>.*?<\/title>/, () => '<title>' + title + '</title>')
    .replace(
      /<meta\s+name="description"[^>]*>/,
      () => `<!-- listing -->
    <meta name="description" content="${description}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:image" content="${escape(new URL(i.photo, root).href)}">
    <meta property="og:url" content="${new URL(i.id + '.html', root)}">`,
    )
  writeFileSync('dist/' + i.id + '.html', html)
}
