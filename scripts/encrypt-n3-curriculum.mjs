import { createCipheriv, createDecipheriv, pbkdf2Sync, randomBytes } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { hostedN3Id, unlockCourseBytes } from '../src/hosted-course.js'
import { validatePack } from '../src/model.js'

const [sourcePath, outputPath, mode] = process.argv.slice(2)
if (!sourcePath || !outputPath || (mode && mode !== '--review')) {
  throw new Error('Usage: node scripts/encrypt-n3-curriculum.mjs SOURCE OUTPUT [--review]')
}
const input = await readFile(sourcePath)
const document = JSON.parse(input)
if (mode === '--review') {
  if (document.format !== 'kitsune-n3-source-review' || document.version !== 1 || !Array.isArray(document.pages)) {
    throw new Error('Invalid N3 review packet')
  }
} else {
  const pack = validatePack(document)
  if (pack.level !== 'N3' || pack.datasetId !== hostedN3Id
      || !Number.isInteger(pack.contentRevision) || pack.contentRevision < 1) {
    throw new Error('Invalid hosted N3 curriculum')
  }
}
let text = ''
for await (const chunk of process.stdin.setEncoding('utf8')) text += chunk
const password = text.trim()
if (!password) throw new Error('Enter the N3 password on standard input.')

const { password: wrapped } = JSON.parse(await readFile('public/n3-materials/v2/riki-bunpou.json', 'utf8'))
const wrappingKey = pbkdf2Sync(password, Buffer.from(wrapped.salt, 'base64'), wrapped.iterations, 32, 'sha256')
const wrappedKey = Buffer.from(wrapped.key, 'base64')
const decoder = createDecipheriv('aes-256-gcm', wrappingKey, Buffer.from(wrapped.iv, 'base64'))
decoder.setAuthTag(wrappedKey.subarray(-16))
const contentKey = Buffer.concat([decoder.update(wrappedKey.subarray(0, -16)), decoder.final()])
const iv = randomBytes(12)
const cipher = createCipheriv('aes-256-gcm', contentKey, iv)
const ciphertext = Buffer.concat([cipher.update(input), cipher.final(), cipher.getAuthTag()])
const envelope = { version: 1, iv: iv.toString('base64'), ciphertext: ciphertext.toString('base64'), password: wrapped }

const roundTrip = Buffer.from(await unlockCourseBytes(envelope, password))
if (!roundTrip.equals(input)) throw new Error('N3 encryption round trip failed')
await writeFile(outputPath, JSON.stringify(envelope) + '\n', { mode: 0o600 })
console.log(mode === '--review' ? 'Encrypted N3 review packet' : 'Encrypted N3 curriculum')
