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
      readFileSync('docs/' + file, 'utf8').includes('<!-- listing -->') &&
      !existsSync('dist/' + file)
    )
      unlinkSync('docs/' + file)
  }
}
cpSync('dist', 'docs', { recursive: true })
writeFileSync('docs/.nojekyll', '')
