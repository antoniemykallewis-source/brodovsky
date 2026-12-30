import { cpSync, copyFileSync, writeFileSync } from 'node:fs'

cpSync('dist', 'docs', { recursive: true })
writeFileSync('docs/.nojekyll', '')
for (const page of ['home', 'landlord-representation', 'tenant-representation', 'attorneys', 'contact-us']) {
  copyFileSync('dist/index.html', `docs/${page}.html`)
}
