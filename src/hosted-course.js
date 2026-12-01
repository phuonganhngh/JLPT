function decodeBase64(text) {
  return Uint8Array.from(atob(text), char => char.charCodeAt(0))
}

export async function unlockCourse(envelope, accessKey) {
  const key = accessKey.trim()
  if (!/^[A-Za-z0-9_-]{43}$/.test(key)) throw new Error('Mã mở giáo trình không hợp lệ.')
  const secret = decodeBase64(key.replaceAll('-', '+').replaceAll('_', '/') + '=')
  const aesKey = await crypto.subtle.importKey('raw', secret, 'AES-GCM', false, ['decrypt'])
  if (envelope.version !== 1 || typeof envelope.iv !== 'string' || typeof envelope.ciphertext !== 'string') {
    throw new Error('Tệp giáo trình không đúng định dạng.')
  }
  let plaintext
  try {
    plaintext = await crypto.subtle.decrypt({
      name: 'AES-GCM', iv: decodeBase64(envelope.iv),
    }, aesKey, decodeBase64(envelope.ciphertext))
  } catch {
    throw new Error('Mã mở giáo trình không đúng.')
  }
  return JSON.parse(new TextDecoder().decode(plaintext))
}
