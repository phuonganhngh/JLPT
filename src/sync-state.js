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

const record = x => x && typeof x === 'object' && !Array.isArray(x)
const same = (a,b) => JSON.stringify(a) === JSON.stringify(b)
const extras = p => ({ flashcards:p.flashcards, dictionaries:p.dictionaries })
const core = ({flashcards,dictionaries,...rest}) => rest
// Only merge absent or identical records. Divergent histories remain a conflict.
function joinRecords(a={},b={}) {
  const result={...a}
  for(const [k,v] of Object.entries(b)){
    if(Object.hasOwn(result,k)&&!same(result[k],v))throw new Error('sync-conflict')
    result[k]=v
  }
  return result
}
function meaningfulFlash(p) {
  return Boolean(p && (Object.keys(p.decks??{}).length || Object.values(p.study??{}).some(d=>Object.values(d).some(s=>Object.keys(s.cards??{}).length||s.events?.length||s.session)) || p.interview))
}
function mergeExtras(a,b) {
  const x=a.flashcards,y=b.flashcards
  let flashcards
  if(!meaningfulFlash(x))flashcards=y??x
  else if(!meaningfulFlash(y))flashcards=x
  else {
    const study={...x.study}
    for(const [id,profiles] of Object.entries(y.study??{}))study[id]=joinRecords(study[id],profiles)
    flashcards={...y,...x,decks:joinRecords(x.decks,y.decks),study}
  }
  const dictionaries=joinRecords(a.dictionaries,b.dictionaries)
  return {...(flashcards?{flashcards}:{}),...(Object.keys(dictionaries).length?{dictionaries}:{})}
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

    // Upgrade legacy snapshots without discarding local flashcards or dictionaries.
    if(packet && same(core(current),core(packet.progress)) && !same(extras(current),extras(packet.progress))){
      let merged
      try { merged={...core(current),...mergeExtras(current,packet.progress)} } catch { return 'conflict' }
      const known=await fingerprint(packet.progress)
      const mergedDigest=await fingerprint(merged)
      if(meta?.id!==packet.id || digest!==mergedDigest){
        if(!await local.write(stored.revision,{target,id:packet.id,digest:known},merged))continue
        if(mergedDigest===known)return 'downloaded'
        continue
      }
    }
    if (packet?.id !== (meta?.id ?? undefined)) {
      if (meta?.id && !packet) return 'conflict'
      const dirty = meta?.id ? meta.digest !== digest : hasProgress(core(current))
      if (dirty) return 'conflict'
      const known = await fingerprint(packet.progress)
      let incoming
      try { incoming={...core(packet.progress),...mergeExtras(current,packet.progress)} } catch { return 'conflict' }
      if (await local.write(stored.revision, { target, id: packet.id, digest: known }, incoming)) {
        if(await fingerprint(incoming)===known)return 'downloaded'
        continue
      }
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
