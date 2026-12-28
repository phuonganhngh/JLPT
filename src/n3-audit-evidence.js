import { dictionaryKey } from './shared-dictionary.js'

export function dictionaryEvidence(result, item) {
  const entries = result.entries ?? []
  return {
    linked: entries.some(e => e.refs?.some(ref => ref.level === 'N3' && ref.id === item.id)),
    externalExact: entries.some(e => dictionaryKey(e.jp) === dictionaryKey(item.jp) && dictionaryKey(e.kana) === dictionaryKey(item.kana) && e.senses?.length),
    unavailable: Boolean(result.unavailable),
  }
}

// Vite uses a relative base in the hosted build. Resolve against the page,
// including its deployment subdirectory.
export function auditAssetURL(path, base, pageURL) {
  return new URL(base + path, pageURL).href
}
