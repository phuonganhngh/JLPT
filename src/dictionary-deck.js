import { cardKey, dueQueue, enroll, grade } from './model.js'
import { dictionaryKey } from './shared-dictionary.js'

export function emptyDictionaryDeck() {
  return { entries: {}, cards: {}, events: [] }
}

const termKey = entry => JSON.stringify([dictionaryKey(entry.jp),dictionaryKey(entry.kana)])
const senseIds = entry => new Set(entry.senses.map(sense => sense.id))

export function saveDictionaryCard(deck, entry, now = new Date()) {
  const key = termKey(entry)
  const senses = senseIds(entry)
  const existing = Object.values(deck.entries).find(saved => {
    if (termKey(saved.entry) !== key) return false
    if (entry.homograph === saved.entry.homograph || entry.refs.some(ref =>
      saved.entry.refs.some(previous => ref.level === previous.level && ref.id === previous.id))) return true
    if (entry.vi.length && saved.entry.vi.length) return entry.vi.some(vi => saved.entry.vi.includes(vi))
    return saved.entry.senses.some(sense => senses.has(sense.id))
  })
  if (existing) {
    // A later lookup with a loaded catalog can enrich the same private card.
    if (entry.vi.length && !existing.entry.vi.length || entry.refs.length > existing.entry.refs.length) existing.entry = entry
    return { id: existing.id, created: false }
  }
  const id = JSON.stringify([key,entry.homograph])
  deck.entries[id] = { id, entry }
  enroll(deck, id, now)
  delete deck.cards[cardKey(id, 'production')]
  // Existing FSRS events are used as scheduling inputs only, outside course XP/sync.
  deck.events.length = 0
  return { id, created: true }
}

export function dueDictionaryCards(deck, now = new Date()) {
  return dueQueue(deck, new Set(Object.keys(deck.entries)), now)
}

export function gradeDictionaryCard(deck, key, rating, reps, now = new Date()) {
  const card = deck.cards[key]
  if (!card || !deck.entries[card.itemId] || +new Date(card.due) > +now) return false
  const accepted = grade(deck, key, rating, reps, now)
  deck.events.length = 0
  return accepted
}
