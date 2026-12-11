// Run against the hosted envelopes. Credentials are read from files; only factual lookup metadata is emitted.
import { readFile } from 'node:fs/promises'
import { unlockCourse } from '../src/hosted-course.js'

const [n1KeyFile, n3KeyFile] = process.argv.slice(2)
if (!n1KeyFile || !n3KeyFile) throw new Error('Usage: node scripts/export-dictionary-references.mjs N1_KEY_FILE N3_KEY_FILE')
const sources = [
  ['N1', 'public/n1-locked.json', n1KeyFile],
  ['N3', 'public/n3-materials/v2/curriculum.json', n3KeyFile],
]
const levels = {}
for (const [level, path, keyFile] of sources) {
  const key = (await readFile(keyFile, 'utf8')).trim()
  const pack = await unlockCourse(JSON.parse(await readFile(new URL('../' + path, import.meta.url), 'utf8')), key)
  if (pack.level !== level || !Array.isArray(pack.items)) throw new Error('Unexpected catalog')
  levels[level] = pack.items.flatMap(item => item.kind === 'vocabulary' && !item.replacedBy && item.jp
    ? [[item.id, item.jp, item.kana || '', item.pos || '',
      [item.suruForm, item.suruKana, ...(item.alternativeSpellings ?? [])].filter(value => typeof value === 'string' && value)]]
    : []).sort(([a], [b]) => a.localeCompare(b))
}
process.stdout.write(JSON.stringify(levels))
