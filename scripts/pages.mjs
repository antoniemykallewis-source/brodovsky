import { cpSync, existsSync, writeFileSync, readFileSync, readdirSync, unlinkSync } from 'node:fs'
import path from 'node:path'

// Clean up obsolete bundles and retired listings, without touching other Pages files.
if (existsSync('docs/assets')) {
  const assets = new Set(readdirSync('dist/assets'))
  for (const file of readdirSync('docs/assets'))
    if (!assets.has(file)) unlinkSync(path.join('docs/assets', file))
}
if (existsSync('docs')) {
  for (const file of readdirSync('docs')) {
    if (
      file.endsWith('.html') &&
      /<!-- (listing|service) -->/.test(readFileSync('docs/' + file, 'utf8')) &&
      !existsSync('dist/' + file)
    )
      unlinkSync('docs/' + file)
  }
}
cpSync('dist', 'docs', { recursive: true })
writeFileSync('docs/.nojekyll', '')
// Pages is currently served from the repository root. Custom hosts use dist/ directly.
for (const file of ['404.html', 'sitemap.xml', 'robots.txt']) cpSync('dist/' + file, file)
