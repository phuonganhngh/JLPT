import { dictionaryKey } from './shared-dictionary.js'
import { vocabularyHanViet } from './vocabulary-han-viet.js'
import { validateFlashcardDeck } from './flashcard/study.js'

export function choukaiFlashcardFields(entry) {
  const readings = vocabularyHanViet({ jp: entry.jp })
  const fields = {
    japanese: entry.jp,
    hiragana: dictionaryKey(entry.kana),
    english: [...new Set(entry.senses.flatMap(sense => sense.en ?? []))].slice(0, 3).join('; '),
    vietnamese: entry.vi.slice(0, 3).join('; '),
    hanViet: readings.every(item => item.reading) ? readings.map(item => item.reading).join(' ') : '',
    collocation: '',
  }
  return Object.entries(fields).filter(([key]) => key !== 'collocation')
    .every(([, value]) => value?.trim() && value.length <= 500) ? fields : undefined
}

export async function choukaiFlashcard(entry, level) {
  const fields = choukaiFlashcardFields(entry)
  if (!fields) return undefined
  const id = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify([
    dictionaryKey(entry.jp), dictionaryKey(entry.kana), entry.homograph,
  ])))
  const identity = Array.from(new Uint8Array(id), byte => byte.toString(16).padStart(2, '0')).join('')
  return { ...fields, group: level, id: 'choukai-' + identity }
}

export function addChoukaiFlashcard(state, card) {
  const id = 'choukai-vocabulary'
  const previous = state.decks[id]
  const unique = { ...card, id: card.id + '-' + card.group.toLowerCase() }
  if (previous?.cards.some(item => item.id === unique.id)) return false
  const groups = [...new Set([...(previous?.groups ?? []), unique.group])]
  const deck = validateFlashcardDeck({
    id, title: '聴解の語彙', schemaVersion: 1, groups, cards: [...(previous?.cards ?? []), unique],
  })
  state.decks[id] = deck
  return true
}
