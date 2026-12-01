import { access, copyFile } from 'node:fs/promises'
import { build } from 'vite'

await access('private/n1.json')
await build({ mode: 'private', build: { outDir: 'private/site', emptyOutDir: true } })
await copyFile('private/n1.json', 'private/site/n1.json')
