import { cp, rm } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const appDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(appDir, 'dist')
const site = path.resolve(appDir, '..')

const files = ['index.html', 'favicon.svg']
const dirs = ['assets', 'cards']

for (const file of files) {
  await cp(path.join(dist, file), path.join(site, file))
}

for (const dir of dirs) {
  const target = path.join(site, dir)
  await rm(target, { recursive: true, force: true })
  await cp(path.join(dist, dir), target, { recursive: true })
}
