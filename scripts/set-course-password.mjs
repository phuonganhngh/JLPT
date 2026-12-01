import { createCipheriv, pbkdf2, randomBytes } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { promisify } from 'node:util'
import { unlockCourse } from '../src/hosted-course.js'

const path = 'public/n1-locked.json'
const [raw, keyText] = await Promise.all([readFile(path, 'utf8'), readFile('private/n1-access-key.txt', 'utf8')])
const envelope = JSON.parse(raw)
const code = keyText.trim()
await unlockCourse(envelope, code)

let input = ''
for await (const chunk of process.stdin.setEncoding('utf8')) input += chunk
const password = input.trim()
if (!password) throw new Error('Enter the password on standard input.')

const salt = randomBytes(16)
const iv = randomBytes(12)
const iterations = 600000
const key = await promisify(pbkdf2)(password, salt, iterations, 32, 'sha256')
const cipher = createCipheriv('aes-256-gcm', key, iv)
const wrapped = Buffer.concat([cipher.update(Buffer.from(code, 'base64url')), cipher.final(), cipher.getAuthTag()])
envelope.password = { salt: salt.toString('base64'), iv: iv.toString('base64'), key: wrapped.toString('base64'), iterations }

await unlockCourse(envelope, password)
await writeFile(path, JSON.stringify(envelope))
console.log('Password access added to the encrypted course.')
