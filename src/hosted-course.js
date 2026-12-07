const hostedN1Id = 'tettei-new-n1'
export const hostedN3Id = 'kitsune-n3'
export const hostedN1Revision = 3

export function needsHostedCourseUpdate(packs) {
  const pack = packs[hostedN1Id]
  return Boolean(pack && (pack.contentRevision ?? 1) < hostedN1Revision)
}

export function installHostedPack(packs, pack, requireCurrent = false) {
  if (requireCurrent && (pack.datasetId !== hostedN1Id || !(pack.contentRevision >= hostedN1Revision))) {
    throw new Error('Chưa tải được bản N1 mới. Hãy thử lại sau.')
  }
  const existing = packs[pack.datasetId]
  if (existing && (existing.contentRevision ?? 1) > (pack.contentRevision ?? 1)) return
  packs[pack.datasetId] = pack
}

function decodeBase64(text) {
  return Uint8Array.from(atob(text), char => char.charCodeAt(0))
}

function decrypt(key, iv, ciphertext) {
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: decodeBase64(iv) }, key, decodeBase64(ciphertext))
}

function importCourseKey(secret) {
  return crypto.subtle.importKey('raw', secret, 'AES-GCM', false, ['decrypt'])
}

async function decryptWithLink(envelope, code) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(code)) return null
  try {
    const secret = decodeBase64(code.replaceAll('-', '+').replaceAll('_', '/') + '=')
    return await decrypt(await importCourseKey(secret), envelope.iv, envelope.ciphertext)
  } catch {
    return null
  }
}

async function decryptWithPassword(envelope, password) {
  const wrapped = envelope.password
  if (!wrapped || wrapped.iterations !== 600000 || typeof wrapped.salt !== 'string'
      || typeof wrapped.iv !== 'string' || typeof wrapped.key !== 'string') {
    throw new Error('Tệp giáo trình không đúng định dạng.')
  }
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey'])
  const wrappingKey = await crypto.subtle.deriveKey({
    name: 'PBKDF2', salt: decodeBase64(wrapped.salt), iterations: wrapped.iterations, hash: 'SHA-256',
  }, material, { name: 'AES-GCM', length: 256 }, false, ['decrypt'])
  try {
    const secret = await decrypt(wrappingKey, wrapped.iv, wrapped.key)
    return await decrypt(await importCourseKey(secret), envelope.iv, envelope.ciphertext)
  } catch {
    throw new Error('Mã mở giáo trình không đúng.')
  }
}

export async function unlockCourseBytes(envelope, accessKey) {
  const code = accessKey.trim()
  if (!code) throw new Error('Hãy nhập mã mở giáo trình.')
  if (envelope.version !== 1 || typeof envelope.iv !== 'string' || typeof envelope.ciphertext !== 'string') {
    throw new Error('Tệp giáo trình không đúng định dạng.')
  }
  let plaintext = await decryptWithLink(envelope, code)
  if (!plaintext) {
    if (!envelope.password) throw new Error('Mã mở giáo trình không đúng.')
    plaintext = await decryptWithPassword(envelope, code)
  }
  return plaintext
}

export async function unlockCourse(envelope, accessKey) {
  return JSON.parse(new TextDecoder().decode(await unlockCourseBytes(envelope, accessKey)))
}
