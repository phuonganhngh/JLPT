import { existsSync } from 'node:fs'
import { access, copyFile, cp } from 'node:fs/promises'
import { build } from 'vite'

const course = 'private/n1.json'
const choukai = 'private/choukai-content'
const site = 'private/site'
const hasCourse = existsSync(course)
const hasChoukai = existsSync(choukai)

if (!hasCourse && !hasChoukai) throw new Error(`Provide ${course} or ${choukai} before building the private site.`)
if (hasChoukai) {
  await Promise.all([access(`${choukai}/lessons.json`), access(`${choukai}/source`)])
}

// Without a preloaded N1 pack, use the same Pass flow as the Pages build.
await build({ mode: hasCourse ? 'private' : 'hosted-locked', build: { outDir: site, emptyOutDir: true } })
if (hasCourse) await copyFile(course, `${site}/n1.json`)
if (hasChoukai) {
  await copyFile(`${choukai}/lessons.json`, `${site}/choukai/lessons.json`)
  await cp(`${choukai}/source`, `${site}/choukai/source`, { recursive: true })
}
