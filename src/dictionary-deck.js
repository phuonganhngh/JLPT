import { cardKey, dueQueue, enroll, grade } from './model.js'
import { dictionaryKey } from './shared-dictionary.js'

export function emptyDictionaryDeck() {
  return { entries: {}, cards: {}, events: [] }
}

const termKey = entry => JSON.stringify([dictionaryKey(entry.jp),dictionaryKey(entry.kana)])
const senseIds = entry => new Set(entry.senses.map(sense => sense.id))

export function sameDictionaryEntry(a, b) {
  if (termKey(a) !== termKey(b)) return false
  if (a.homograph === b.homograph || a.refs.some(ref =>
    b.refs.some(previous => ref.level === previous.level && ref.id === previous.id))) return true
  if (a.vi.length && b.vi.length) return a.vi.some(vi => b.vi.includes(vi))
  const senses = senseIds(a)
  return b.senses.some(sense => senses.has(sense.id))
}

export function saveDictionaryCard(deck, entry, now = new Date()) {
  const key = termKey(entry)
  const existing = Object.values(deck.entries).find(saved => sameDictionaryEntry(entry, saved.entry))
  if (existing) {
    // A later lookup with a loaded catalog can enrich the same private card.
    if (entry.vi.length && !existing.entry.vi.length || entry.refs.length > existing.entry.refs.length) existing.entry = entry
    return { id: existing.id, created: false }
  }
  const id = JSON.stringify([key,entry.homograph])
  deck.entries[id] = { id, entry }
  const historyLength = deck.events.length
  enroll(deck, id, now)
  delete deck.cards[cardKey(id, 'production')]
  // Keep review history in the dictionary store, outside course XP.
  deck.events.length = historyLength
  return { id, created: true }
}

export function dueDictionaryCards(deck, now = new Date()) {
  return dueQueue(deck, new Set(Object.keys(deck.entries)), now)
}

export function gradeDictionaryCard(deck, key, rating, reps, now = new Date()) {
  const card = deck.cards[key]
  if (!card || !deck.entries[card.itemId] || +new Date(card.due) > +now) return false
  return grade(deck, key, rating, reps, now)
}
