import { createCipheriv, randomBytes } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { validatePack } from '../src/model.js'

const [source = 'private/n1.json'] = process.argv.slice(2)
const payload = await readFile(source)
validatePack(JSON.parse(payload))

const key = randomBytes(32)
const iv = randomBytes(12)
const cipher = createCipheriv('aes-256-gcm', key, iv)
const ciphertext = Buffer.concat([cipher.update(payload), cipher.final(), cipher.getAuthTag()])
const envelope = { version: 1, iv: iv.toString('base64'), ciphertext: ciphertext.toString('base64') }

await mkdir('private', { recursive: true })
await writeFile('private/n1-access-key.txt', key.toString('base64url') + '\n', { mode: 0o600, flag: 'wx' })
await writeFile('private/n1-locked.json', JSON.stringify(envelope), { mode: 0o600 })
console.log('Created the encrypted curriculum and its separate access key in private/.')
