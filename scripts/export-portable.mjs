import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { build } from 'vite'
import { validatePack } from '../src/model.js'

const [destination = 'private/Kotoba-N1.html'] = process.argv.slice(2)
const raw = await readFile('private/n1.json', 'utf8')
const curriculum = validatePack(JSON.parse(raw))
const fontLicenses = await readFile('public/font-licenses.txt', 'utf8')

const result = await build({
  mode: 'portable',
  build: {
    write: false,
    modulePreload: false,
    assetsInlineLimit: Infinity,
    rolldownOptions: { output: { codeSplitting: false } },
  },
})

const files = Array.isArray(result) ? result.flatMap(build => build.output) : result.output
const script = files.find(file => file.type === 'chunk' && file.isEntry)
const style = files.find(file => file.fileName.endsWith('.css'))
const page = files.find(file => file.fileName === 'index.html')
if (!script || !style || !page || files.length !== 3) {
  throw new Error('The portable export requires exactly one HTML file, one CSS file, and one JavaScript bundle.')
}
const embedded = JSON.stringify(curriculum).replaceAll('<', '\\u003C')
const html = String(page.source)
  .replace(/<script type="module" crossorigin src="[^"]+"><\/script>/, () =>
    `<script type="module">${script.code.replace(/<\/script/gi, '<\\/script')}</script>`)
  .replace(/<link rel="stylesheet" crossorigin href="[^"]+">/, () =>
    `<style>${String(style.source).replace(/<\/style/gi, '<\\/style')}</style>`)
  .replace('</body>', () =>
    `<script type="application/json" id="embedded-curriculum">${embedded}</script>\n<!--\n${fontLicenses.replaceAll('-->', '--&gt;')}\n-->\n</body>`)

if (!html.includes('<script type="module">') || !html.includes('<style>')) {
  throw new Error('Could not embed the generated JavaScript and CSS in the portable export.')
}

await mkdir(dirname(destination), { recursive: true })
await writeFile(destination, html, { mode: 0o600 })
console.log(`Exported ${curriculum.items.length} items to ${destination}`)
