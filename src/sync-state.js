import { validateBackup } from './model.js'
import { modes, validateFlashcardDeck } from './flashcard/study.js'
import { isSyncConflict, mergeProgress, sameProgress } from './sync-merge.js'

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

function meaningfulFlash(p) {
  return Boolean(p && (Object.keys(p.decks??{}).length || Object.values(p.study??{}).some(d=>Object.values(d).some(s=>Object.keys(s.cards??{}).length||s.events?.length||s.session)) || p.interview))
}
export function hasProgress(progress) {
  if(meaningfulFlash(progress.flashcards)||Object.values(progress.dictionaries??{}).some(d=>Object.keys(d.entries??{}).length||Object.keys(d.cards??{}).length||d.events?.length))return true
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

const isMap = value => value && typeof value === 'object' && !Array.isArray(value)
const validSession = value => value === null || (isMap(value) && typeof value.id === 'string'
  && Array.isArray(value.ids) && value.ids.every(id => typeof id === 'string')
  && Number.isInteger(value.index) && value.index >= 0 && value.index <= value.ids.length && isMap(value.settings))
const validProfile = value => isMap(value?.cards) && Array.isArray(value.events) && validSession(value.session)
  && (value.parked === undefined || isMap(value.parked)
    && Object.entries(value.parked).every(([id, saved]) => saved?.id === id && validSession(saved)))

function validateProgress(progress) {
  if (!isMap(progress) || Object.hasOwn(progress, 'packs')) throw new Error('invalid')
  validateBackup({ format: 'kotoba-backup', version: 1, data: { ...progress, packs: {} } })
  const { flashcards, dictionaries } = progress
  if (flashcards !== undefined && (!isMap(flashcards) || !isMap(flashcards.decks) || !isMap(flashcards.study)
    || !Object.values(flashcards.study).every(deck => isMap(deck)
      && Object.entries(deck).every(([mode, profile]) => Object.hasOwn(modes, mode) && validProfile(profile))))) {
    throw new Error('invalid')
  }
  if (flashcards) for (const [id, deck] of Object.entries(flashcards.decks)) {
    if (validateFlashcardDeck(deck).id !== id) throw new Error('invalid')
  }
  if (dictionaries !== undefined && (!isMap(dictionaries)
    || !Object.entries(dictionaries).every(([level, deck]) => ['N1', 'N3'].includes(level)
      && isMap(deck?.entries) && isMap(deck.cards) && Array.isArray(deck.events)
      && Object.values(deck.entries).every(({ entry }) => entry && typeof entry.jp === 'string' && typeof entry.kana === 'string'
        && ['vi','en','refs','senses'].every(key => Array.isArray(entry[key])))))) throw new Error('invalid')
}

export async function decryptProgress(key, target, text) {
  const blob = JSON.parse(text)
  if (blob?.format !== format || typeof blob.iv !== 'string' || typeof blob.encrypted !== 'string') throw new Error('invalid')
  const iv = decode(blob.iv)
  if (iv.length !== 12) throw new Error('invalid')
  const raw = await crypto.subtle.decrypt({ name: 'AES-GCM', iv, additionalData: aad(target) }, key, decode(blob.encrypted))
  const packet = JSON.parse(new TextDecoder().decode(raw))
  if (!packet?.id || typeof packet.id !== 'string') throw new Error('invalid')
  try { validateProgress(packet.progress) } catch { throw new Error('invalid') }
  return packet
}

async function recoveryCopy(key, target, progress, remoteText) {
  return {
    format: 'kitsune-sync-recovery', version: 1, target, createdAt: new Date().toISOString(),
    device: await encryptProgress(key, target, { id: crypto.randomUUID(), progress }),
    ...(remoteText ? { github: remoteText } : {}),
  }
}

export async function restoreSyncCopy({ local, key, target, backup, source, onApply }) {
  if (backup?.format !== 'kitsune-sync-recovery' || backup.version !== 1 || backup.target !== target
    || !['device', 'github'].includes(source) || typeof backup[source] !== 'string') throw new Error('invalid-backup')
  const packet = await decryptProgress(key, target, backup[source])
  for (let attempt = 0; attempt < 4; attempt++) {
    const stored = await local.read()
    const current = progressOnly(stored.data)
    if (stored.meta?.target && stored.meta.target !== target) return 'conflict'
    let merged
    try {
      merged = hasProgress(current) ? mergeProgress(current, packet.progress) : packet.progress
    } catch (error) {
      if (isSyncConflict(error)) return 'conflict'
      throw error
    }
    if (sameProgress(current, merged)) return 'synced'
    const recovery = await recoveryCopy(key, target, current, backup[source])
    if (await local.write(stored.revision, stored.meta, merged, recovery)) {
      await onApply?.()
      return 'downloaded'
    }
  }
  return 'pending'
}

export async function synchronize({ local, remote, key, target, onApply }) {
  let applied = false
  for (let attempt = 0; attempt < 7; attempt++) {
    const stored = await local.read()
    const current = progressOnly(stored.data)
    const digest = await fingerprint(current)
    const meta = stored.meta
    if (meta?.target && meta.target !== target) return 'conflict'
    const file = await remote.read()
    const packet = file ? await decryptProgress(key, target, file.text) : null
    let remoteDigest
    if (packet) {
      const incoming = packet.progress
      remoteDigest = await fingerprint(incoming)
      const next = { target, id: packet.id, digest: remoteDigest, base: incoming }
      if (sameProgress(current, incoming)) {
        if ((meta?.id !== packet.id || meta.pending || !meta.base)
          && !await local.write(stored.revision, next)) continue
        return applied ? 'downloaded' : 'synced'
      }

      const recognized = meta?.id === packet.id || meta?.pending?.id === packet.id
      if (!recognized) {
        let merged
        try {
          const base = meta?.base ?? (meta?.digest === digest ? current : undefined)
          merged = !hasProgress(current) && !meta?.id ? incoming : mergeProgress(current, incoming, base)
        } catch (error) {
          if (!isSyncConflict(error)) throw error
          const backup = await recoveryCopy(key, target, current, file.text)
          if (!await local.write(stored.revision, meta, undefined, backup)) continue
          return 'conflict'
        }
        if (!sameProgress(merged, current)) {
          const backup = await recoveryCopy(key, target, current, file.text)
          if (!await local.write(stored.revision, next, merged, backup)) continue
          applied = true
          await onApply?.()
          if (sameProgress(merged, incoming)) return 'downloaded'
        } else if (!await local.write(stored.revision, next)) continue
        continue
      }
      if (meta?.pending?.id === packet.id) {
        if (!await local.write(stored.revision, next)) continue
        continue
      }
    } else {
      if (meta?.id) {
        const backup = await recoveryCopy(key, target, current)
        if (!await local.write(stored.revision, meta, undefined, backup)) continue
        return 'conflict'
      }
      if (!hasProgress(current)) return 'synced'
    }

    const pending = { id: crypto.randomUUID(), digest }
    const backup = file && await recoveryCopy(key, target, current, file.text)
    if (!await local.write(stored.revision, { target, id: meta?.id, digest: remoteDigest, base: packet?.progress, pending },
      undefined, backup)) continue
    try {
      await remote.write(file?.sha, await encryptProgress(key, target, { ...pending, progress: current }))
    } catch (error) {
      if (error.status === 409 || error.status === 422) continue
      throw error
    }
  }
  return 'pending'
}
