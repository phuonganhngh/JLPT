import { validateBackup } from './model.js'

const format = 'kitsune-progress-v1'
const binary = new TextEncoder()
const base64 = bytes => {
  let text = ''
  for (let i = 0; i < bytes.length; i += 16384) text += String.fromCharCode(...bytes.subarray(i, i + 16384))
  return btoa(text)
}
const decode = text => Uint8Array.from(atob(text), ch => ch.charCodeAt(0))

export function progressOnly({ packs, ...progress }) {
  return progress
}

export function hasProgress(progress) {
  return (progress.adventure && ['episodes', 'activities'].some(kind => Object.keys(progress.adventure[kind]).length > 0)) ||
    (progress.notes?.length || 0) > 0 || progress.events.length > 0 || progress.articles.length > 0 || progress.examples.length > 0 ||
    Object.keys(progress.cards).length > 0 || Object.keys(progress.units).length > 0 ||
    Object.keys(progress.dismissed).length > 0 || Boolean(progress.activeLesson) ||
    ['name', 'pose', 'season', 'wear', 'furniture', 'focus', 'credit', 'collection'].some(key => {
      const value = progress.game?.[key]
      if (value && typeof value === 'object') {
        return Object.keys(value).some(id => key !== 'collection' || id !== 'cushion')
      }
      return value !== undefined && value !== ({
        name: 'Kitsune', pose: 'sitting', season: 'spring', wear: '', furniture: 'cushion', focus: false,
      })[key]
    })
}

export const generateSyncKey = () => base64(crypto.getRandomValues(new Uint8Array(32)))
export async function importSyncKey(text) {
  const raw = decode(text)
  if (raw.length !== 32 || base64(raw) !== text) throw new Error('key')
  return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt'])
}

export async function fingerprint(progress) {
  return base64(new Uint8Array(await crypto.subtle.digest('SHA-256', binary.encode(JSON.stringify(progress)))))
}

const aad = target => binary.encode(JSON.stringify([format, target]))

export async function encryptProgress(key, target, packet) {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: aad(target) },
    key, binary.encode(JSON.stringify(packet)))
  return JSON.stringify({ format, iv: base64(iv), encrypted: base64(new Uint8Array(encrypted)) })
}

export async function decryptProgress(key, target, text) {
  const blob = JSON.parse(text)
  if (blob?.format !== format) throw new Error('invalid')
  const raw = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: decode(blob.iv), additionalData: aad(target) },
    key, decode(blob.encrypted))
  const packet = JSON.parse(new TextDecoder().decode(raw))
  if (!packet.id || typeof packet.id !== 'string' || !packet.progress || Object.hasOwn(packet.progress, 'packs')) throw new Error('invalid')
  validateBackup({ format: 'kotoba-backup', version: 1, data: { ...packet.progress, packs: {} } })
  return packet
}

export async function synchronize({ local, remote, key, target }) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const stored = await local.read()
    const current = progressOnly(stored.data)
    const digest = await fingerprint(current)
    const meta = stored.meta
    if (meta?.target && meta.target !== target) return 'conflict'
    const file = await remote.read()
    const packet = file ? await decryptProgress(key, target, file.text) : null
    if (packet && (meta?.pending?.id === packet.id || await fingerprint(packet.progress) === digest)) {
      const known = meta?.pending?.id === packet.id ? meta.pending.digest : digest
      if (!await local.write(stored.revision, { target, id: packet.id, digest: known })) continue
      if (known !== digest) continue
      return 'synced'
    }

    if (packet?.id !== (meta?.id ?? undefined)) {
      if (meta?.id && !packet) return 'conflict'
      const dirty = meta?.id ? meta.digest !== digest : hasProgress(current)
      if (dirty) return 'conflict'
      const known = await fingerprint(packet.progress)
      if (await local.write(stored.revision, { target, id: packet.id, digest: known }, packet.progress)) return 'downloaded'
      continue
    }
    if (packet && meta?.digest === digest) return 'synced'
    if (!packet && !hasProgress(current)) return 'synced'

    const pending = { id: crypto.randomUUID(), digest }
    if (!await local.write(stored.revision, { target, id: meta?.id, digest: meta?.digest, pending })) continue
    try {
      await remote.write(file?.sha, await encryptProgress(key, target, { ...pending, progress: current }))
    } catch (error) {
      if (error.status === 409 || error.status === 422) continue
      throw error
    }
    // Read the published packet again. This also handles local changes during upload.
  }
  return 'pending'
}
