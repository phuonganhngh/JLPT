const storageKey = import.meta.env?.MODE === 'hosted-sync-preview' ? 'kitsune-sync-preview-vault-v1' : 'kitsune-sync-vault-v1'
const encoder = new TextEncoder()
const encode = value => btoa(String.fromCharCode(...new Uint8Array(value)))
const decode = value => Uint8Array.from(atob(value), character => character.charCodeAt(0))
const random = size => crypto.getRandomValues(new Uint8Array(size))
const context = () => encoder.encode(JSON.stringify(['Kitsune', location.origin, storageKey]))

export function savedSyncCredentials() {
  try { return JSON.parse(localStorage.getItem(storageKey)) } catch { return null }
}

async function vaultKey(credential) {
  const secret = credential?.getClientExtensionResults()?.prf?.results?.first
  if (!secret) throw new Error('prf')
  return crypto.subtle.importKey('raw', secret, 'AES-GCM', false, ['encrypt', 'decrypt'])
}

function verify(id, salt) {
  return navigator.credentials.get({ publicKey: {
    challenge: random(32), userVerification: 'required', timeout: 60000,
    allowCredentials: [{ type: 'public-key', id }],
    extensions: { prf: { eval: { first: salt } } },
  } })
}

export async function enrollSyncVault(pending, settings) {
  const salt = pending?.salt ?? random(32)
  const credential = pending ? await verify(pending.id, salt) : await navigator.credentials.create({
    publicKey: {
      rp: { name: 'Kitsune' },
      user: { id: random(16), name: settings.owner, displayName: 'Kitsune' },
      challenge: random(32), timeout: 60000,
      pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
      authenticatorSelection: { authenticatorAttachment: 'platform', residentKey: 'required', userVerification: 'required' },
      attestation: 'none', extensions: { prf: { eval: { first: salt } } },
    },
  })
  const prf = credential?.getClientExtensionResults()?.prf
  if (!pending && credential?.rawId && prf?.enabled !== false && !prf?.results?.first) return { id: credential.rawId, salt }
  const key = await vaultKey(credential)
  const iv = random(12)
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: context() },
    key, encoder.encode(JSON.stringify(settings)))
  localStorage.setItem(storageKey, JSON.stringify({ id: encode(credential.rawId), salt: encode(salt),
    iv: encode(iv), ciphertext: encode(ciphertext) }))
}

export async function openSyncVault() {
  const stored = savedSyncCredentials()
  if (!stored) throw new Error('vault')
  const key = await vaultKey(await verify(decode(stored.id), decode(stored.salt)))
  const plaintext = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: decode(stored.iv), additionalData: context() }, key, decode(stored.ciphertext))
  return JSON.parse(new TextDecoder().decode(plaintext))
}

export function forgetSyncVault() { localStorage.removeItem(storageKey) }
