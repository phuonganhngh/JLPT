import { State } from 'ts-fsrs'
import { cardKey, grade, enroll, ratings, statusFor } from '../model.js'

export const modes = { 'en-jp': ['english', 'japanese'], 'vi-jp': ['vietnamese', 'japanese'], 'jp-en': ['japanese', 'english'] }
export const sizes = [10, 20, 40, 'all']
const idPattern = /^[a-z0-9][a-z0-9-]{0,119}$/u
const text = (value, limit) => typeof value === 'string' && value.length <= limit
const fieldNames = ['japanese', 'hiragana', 'english', 'vietnamese', 'hanViet']
const validId = value => typeof value === 'string' && idPattern.test(value) && !Object.hasOwn(Object.prototype, value)
const validDate = value => (value instanceof Date || typeof value === 'string') && Number.isFinite(+new Date(value))
const scheduleKey = id => cardKey(id, 'recognition')

export function validateFlashcardDeck(deck) {
  if (deck?.schemaVersion !== 1 || !validId(deck.id) || !text(deck.title, 150) || !deck.title.trim()
    || !Array.isArray(deck.groups) || !deck.groups.length || deck.groups.length > 100
    || deck.groups.some(group => !text(group, 100) || !group.trim()) || new Set(deck.groups).size !== deck.groups.length
    || !Array.isArray(deck.cards) || !deck.cards.length || deck.cards.length > 5000) throw new Error('デッキの形式が正しくありません。')
  const ids = new Set()
  for (const card of deck.cards) {
    if (!validId(card?.id) || ids.has(card.id) || !deck.groups.includes(card.group) || !text(card.collocation, 500)
      || !fieldNames.every(field => text(card[field], 500) && card[field].trim())) throw new Error('カードの項目またはIDを確認してください。')
    ids.add(card.id)
  }
  return deck
}

export const freshFlashcards = () => ({ decks: {}, study: {}, active: '' })
const freshDirection = () => ({ cards: {}, events: [], session: null, undo: null })
export const direction = (state, deckId, mode) => state.study[deckId]?.[mode] ?? freshDirection()

export function activeDirection(state, id, mode) {
  const deck = state.study[id] ??= {}
  return deck[mode] ??= freshDirection()
}

export function shuffleIds(ids, random = Math.random) {
  const result = [...ids]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

const due = (card, now) => !card || +new Date(card.due) <= +now
export const learnAheadMinutes = 20
const learningAhead = (card, now) => card && [State.Learning, State.Relearning].includes(card.state)
  && +new Date(card.due) <= +now + learnAheadMinutes * 60000
const validSize = size => sizes.includes(size) || (Number.isInteger(size) && size >= 1 && size <= 5000)
const hard = card => card && (card.lapses > 0 || card.difficulty >= 7 || card.state === State.Relearning)

export function sessionCandidates(profile, deck, settings, now = new Date()) {
  const lastRatings = new Map(profile.events.map(event => [event.itemId, event.rating]))
  const eligible = deck.cards.filter(card => {
    const scheduled = profile.cards[scheduleKey(card.id)]
    return (!settings.group || card.group === settings.group) && (settings.custom ? Boolean(scheduled) : due(scheduled, now))
      && (!settings.hard || hard(scheduled) || ['Again', 'Hard'].includes(lastRatings.get(card.id)))
  })
  const cards = eligible.length || settings.custom ? eligible : deck.cards.filter(card => {
    const scheduled = profile.cards[scheduleKey(card.id)]
    return (!settings.group || card.group === settings.group) && learningAhead(scheduled, now)
      && (!settings.hard || hard(scheduled) || ['Again', 'Hard'].includes(lastRatings.get(card.id)))
  })
  const seenDue = card => profile.cards[scheduleKey(card.id)]
  cards.sort((a, b) => Number(!seenDue(a)) - Number(!seenDue(b))
    || (+new Date(seenDue(a)?.due ?? now)) - (+new Date(seenDue(b)?.due ?? now)))
  const ids = cards.map(card => card.id)
  return ids
}

export function startSession(profile, deck, settings, now = new Date()) {
  const ids = sessionCandidates(profile, deck, settings, now)
  const ordered = settings.shuffle ? shuffleIds(ids) : ids
  profile.session = {
    id: crypto.randomUUID(), settings, ids: ordered.slice(0, settings.size === 'all' ? ordered.length : settings.size),
    index: 0, answer: '', revealed: false, hint: false,
  }
  profile.undo = null
}

export function resumeSyncedSession(profile, id, now = new Date()) {
  const saved = profile.parked?.[id]
  if (!saved) return false
  const pending = saved.ids.slice(saved.index).filter(card => {
    const plan = profile.cards[scheduleKey(card)]
    return saved.settings.custom || due(plan, now) || learningAhead(plan, now)
  })
  if (profile.session?.index < profile.session?.ids.length) profile.parked[profile.session.id] = profile.session
  delete profile.parked[id]
  const sameCard = pending[0] === saved.ids[saved.index]
  profile.session = {
    ...saved, ids: [...saved.ids.slice(0, saved.index), ...pending],
    ...(sameCard ? {} : { answer: '', revealed: false, hint: false }),
  }
  profile.undo = null
  return true
}

export function gradeFlashcard(profile, token, rating, now = new Date()) {
  const session = profile.session
  if (!session || !session.revealed || session.id !== token.id || session.index !== token.index
    || session.ids[session.index] !== token.card || !Object.hasOwn(ratings, rating)) return false
  const key = scheduleKey(token.card)
  const previous = profile.cards[key]
  if (!session.settings.custom && !due(previous, now) && !learningAhead(previous, now)) return false
  if (session.settings.custom && session.settings.reschedule === false) {
    profile.undo = { key, previous: previous ?? null, historyLength: profile.events.length, session: structuredClone(session), practice: true }
    Object.assign(session, { index: session.index + 1, answer: '', revealed: false, hint: false })
    return true
  }
  const historyLength = profile.events.length
  if (!previous) {
    enroll(profile, token.card, now)
    delete profile.cards[cardKey(token.card, 'production')]
    profile.events.length = historyLength
  }
  if (!grade(profile, key, rating, profile.cards[key].reps, now)) return false
  profile.undo = { key, previous: previous ?? null, historyLength, session: structuredClone(session) }
  Object.assign(session, { index: session.index + 1, answer: '', revealed: false, hint: false })
  return true
}

export function undoGrade(profile) {
  const undo = profile.undo
  if (!undo || undo.session.id !== profile.session?.id || profile.events.length !== undo.historyLength + (undo.practice ? 0 : 1)) return false
  if (undo.previous) profile.cards[undo.key] = undo.previous
  else delete profile.cards[undo.key]
  profile.events.length = undo.historyLength
  profile.session = undo.session
  profile.undo = null
  return true
}

export function deckSummary(profile, deck, now = new Date()) {
  const result = { new: 0, learning: 0, review: 0, completed: 0, due: 0 }
  for (const { id } of deck.cards) {
    const card = profile.cards[scheduleKey(id)]
    if (!card || card.state === State.New) result.new++
    else if (statusFor(profile, id, 'recognition') === 'Ghi nhớ ổn định') result.completed++
    else if (card.state === State.Review) result.review++
    else result.learning++
    if (card && due(card, now)) result.due++
  }
  return result
}

function checkedProfile(profile, deck) {
  const ids = new Set(deck.cards.map(card => card.id))
  const scheduleFields = ['stability', 'difficulty', 'scheduled_days', 'reps', 'lapses', 'learning_steps']
  const validSchedule = (key, card) => ids.has(card?.itemId) && key === scheduleKey(card.itemId)
    && validDate(card.due) && (!card.last_review || validDate(card.last_review))
    && card.dimension === 'recognition' && [State.New, State.Learning, State.Review, State.Relearning].includes(card.state)
    && scheduleFields.every(field => Number.isFinite(card[field]) && card[field] >= 0)
  const validSession = session => session === null || (text(session?.id, 80) && Array.isArray(session.ids)
    && session.ids.every(id => ids.has(id)) && new Set(session.ids).size === session.ids.length
    && Number.isInteger(session.index) && session.index >= 0 && session.index <= session.ids.length
    && text(session.answer, 500) && typeof session.hint === 'boolean' && typeof session.revealed === 'boolean'
    && (session.settings?.group === '' || deck.groups.includes(session.settings?.group))
    && validSize(session.settings.size) && ['custom', 'reschedule'].every(name => session.settings[name] === undefined || typeof session.settings[name] === 'boolean') && ['hard', 'shuffle'].every(name => typeof session.settings[name] === 'boolean'))
  if (!profile?.cards || Array.isArray(profile.cards) || typeof profile.cards !== 'object'
    || Object.entries(profile.cards).some(([key, card]) => !validSchedule(key, card))
    || !Array.isArray(profile.events) || profile.events.length > 100000
    || profile.events.some(e => !ids.has(e?.itemId) || !validDate(e.at) || e.dimension !== 'recognition'
      || e.type !== 'review' || !Object.hasOwn(ratings, e.rating))
    || !validSession(profile.session)) throw new Error('学習データが正しくありません。')
  const undo = profile.undo
  if (undo !== null && (!undo?.session || !validSession(undo.session) || !Object.hasOwn(profile.cards, undo.key)
    || undo.key !== scheduleKey(undo.session.ids[undo.session.index]) || undo.session.id !== profile.session?.id
    || undo.session.index + 1 !== profile.session.index || undo.historyLength + (undo.practice ? 0 : 1) !== profile.events.length
    || (undo.previous !== null && !validSchedule(undo.key, undo.previous)))) throw new Error('取り消しデータが正しくありません。')
  return profile
}

export function importFlashcards(payload, state, builtin) {
  if (payload?.format !== 'kitsune-flashcards') {
    const deck = validateFlashcardDeck(payload)
    if (deck.id === builtin.id || Object.hasOwn(state.decks, deck.id)) throw new Error('同じIDのデッキがあります。')
    state.decks[deck.id] = deck
    state.active = deck.id
    return
  }
  if (payload.version !== 1) throw new Error('バックアップの形式を確認してください。')
  const deck = validateFlashcardDeck(payload.deck)
  if (deck.id === builtin.id && JSON.stringify(deck) !== JSON.stringify(builtin)) throw new Error('標準デッキが変更されています。')
  if (!payload.study || typeof payload.study !== 'object' || Array.isArray(payload.study)
    || Object.keys(payload.study).some(mode => !Object.hasOwn(modes, mode))) throw new Error('学習モードを確認してください。')
  const study = Object.fromEntries(Object.entries(payload.study).map(([mode, profile]) => [mode, checkedProfile(profile, deck)]))
  if (Object.hasOwn(state.study, deck.id) || Object.hasOwn(state.decks, deck.id)) {
    // Restoring a backup can replace only its matching deck, following an explicit user choice.
    if (!payload.restore) throw new Error('このデッキは登録済みです。復元するには上書きを選択してください。')
  }
  if (deck.id !== builtin.id) state.decks[deck.id] = deck
  state.study[deck.id] = study
  state.active = deck.id
}
