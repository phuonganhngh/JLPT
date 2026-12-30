import { emptyGame } from './kitsune.js'
import { sameDictionaryEntry } from './dictionary-deck.js'
import { cardKey } from './model.js'
import { dictionaryKey } from './shared-dictionary.js'

const missing = Symbol('missing')
const date = value => +new Date(value ?? 0)
const entries = value => value === missing ? [] : Object.entries(value ?? {})
const get = (value, key) => value && Object.hasOwn(value, key) ? value[key] : missing

function ordered(value) {
  if (value instanceof Date) return value.toJSON()
  if (Array.isArray(value)) return value.map(ordered)
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, ordered(value[key])]))
  }
  return value
}

const signature = value => JSON.stringify(ordered(value))
export const sameProgress = (left, right) => left === right || signature(left) === signature(right) && left !== missing && right !== missing

class SyncConflict extends Error {}
export const isSyncConflict = error => error instanceof SyncConflict
const conflict = () => { throw new SyncConflict('sync-conflict') }

function mergeValue(local, remote, base, resolve = conflict) {
  if (sameProgress(local, remote) || sameProgress(remote, base)) return local
  if (sameProgress(local, base)) return remote
  if (local === missing || remote === missing) return conflict()
  return resolve(local, remote, base)
}

function mergeRecords(local, remote, base, resolve) {
  const keys = new Set([...entries(local), ...entries(remote), ...entries(base)].map(([key]) => key))
  const result = []
  for (const key of keys) {
    const value = mergeValue(get(local, key), get(remote, key), get(base, key), resolve)
    if (value !== missing) result.push([key, value])
  }
  return Object.fromEntries(result)
}

function mergeList(local = [], remote = [], base = [], key = item => item.id, resolve) {
  const map = list => Object.fromEntries(list.map(item => [key(item), item]))
  return Object.values(mergeRecords(map(local), map(remote), map(base), resolve))
}

const recentFirst = (a, b) => date(b.last_review) - date(a.last_review) || b.reps - a.reps || date(a.due) - date(b.due)
function mergeSchedule(local, remote) {
  // Keep an actual FSRS result. Replaying independent rating branches would change their schedules.
  return [local, remote].sort((a, b) => Number(b.reps > 0) - Number(a.reps > 0) || recentFirst(a, b)
    || signature(a).localeCompare(signature(b)))[0]
}

function mergeEvents(local, remote, base) {
  return mergeList(local, remote, base, event => event.id ?? signature(event))
    .sort((a, b) => date(a.at) - date(b.at) || signature(a).localeCompare(signature(b)))
}

const emptyProfile = { cards: {}, events: [], session: null, undo: null }
const emptyDictionary = { entries: {}, cards: {}, events: [] }
const unfinished = session => Boolean(session && session.index < session.ids.length)
const mergeSession = (a, b) => {
  if (!a || !b) return a ?? b
  if (a.id === b.id) {
    if (a.index !== b.index) return a.index > b.index ? a : b
    if (!sameProgress(a.ids, b.ids) || !sameProgress(a.settings, b.settings)
        || (a.answer && b.answer && a.answer !== b.answer)) return conflict()
    return { ...a, answer: a.answer || b.answer, revealed: a.revealed || b.revealed, hint: a.hint || b.hint }
  }
  const worked = session => Boolean(session.index > 0 || session.answer || session.revealed || session.hint)
  if (worked(a) || worked(b)) return worked(a) ? a : b
  if (unfinished(a) !== unfinished(b)) return unfinished(a) ? a : b
  return a.index !== b.index ? (a.index > b.index ? a : b) : (a.id < b.id ? a : b)
}

function mergeProfile(a, b, base) {
  base = base === missing ? emptyProfile : base
  const cards = mergeRecords(a.cards, b.cards, base.cards, mergeSchedule)
  let events = mergeEvents(a.events, b.events, base.events)
  const session = mergeValue(a.session, b.session, base.session, mergeSession)
  // Undo truncates the event list. Only keep it when its exact branch history and card still match.
  const undoSource = [a, b].find(p => p.undo && sameProgress(p.session, session)
    && sameProgress(p.cards[p.undo.key], cards[p.undo.key])
    && p.events.length === events.length && sameProgress(mergeEvents(p.events, [], []), events))
  if (undoSource) events = undoSource.events
  const archived = new Map(Object.entries(mergeRecords(a.parked, b.parked, base.parked, mergeSession)))
  for (const branch of [a, b]) {
    const previous = branch.session
    if (unfinished(previous) && previous.id !== session?.id) archived.set(previous.id, previous)
  }
  if (session) archived.delete(session.id)
  return { cards, events, session, undo: undoSource?.undo ?? null,
    ...(archived.size ? { parked: Object.fromEntries(archived) } : {}) }

}

function mergeStudy(a, b, base) {
  return mergeRecords(a, b, base, mergeProfile)
}

const prefer = (a, b) => signature(a).localeCompare(signature(b)) <= 0 ? a : b
function mergeInterview(a, b, base) {
  if (a.unit !== b.unit) return a.unit > b.unit ? a : b
  return mergeRecords(a, b, base, (left, right) =>
    typeof left === 'number' && typeof right === 'number' ? Math.max(left, right) : prefer(left, right))
}

function mergeChoukaiDeck(a, b, base) {
  if (a.id !== 'choukai-vocabulary' || b.id !== a.id
      || a.title !== b.title || a.schemaVersion !== 1 || b.schemaVersion !== 1) return conflict()
  return {
    ...a,
    groups: [...new Set([...a.groups, ...b.groups])].sort(),
    cards: mergeList(a.cards, b.cards, base?.cards ?? [], card => card.id, prefer)
      .sort((left, right) => left.id.localeCompare(right.id)),
  }
}

function mergeFlash(a, b, base) {
  return {
    ...mergeRecords(a, b, base, (left, right) => prefer(left, right)),
    decks: mergeRecords(a.decks, b.decks, base?.decks, mergeChoukaiDeck),
    study: mergeRecords(a.study, b.study, base?.study, mergeStudy),
    ...(a.interview && b.interview ? { interview: mergeValue(a.interview, b.interview, base?.interview, mergeInterview) } : {}),
  }
}

function mergeDictionaryEntry(a, b) {
  if (a.id !== b.id || dictionaryKey(a.entry.jp) !== dictionaryKey(b.entry.jp) || dictionaryKey(a.entry.kana) !== dictionaryKey(b.entry.kana)) return conflict()
  const entry = { ...prefer(a.entry, b.entry) }
  for (const key of ['vi', 'en', 'refs', 'senses']) {
    if (Array.isArray(a.entry[key]) && Array.isArray(b.entry[key])) {
      entry[key] = mergeList(a.entry[key], b.entry[key], [], signature)
    }
  }
  return { id: a.id, entry }
}

function mergeDictionary(a, b, base) {
  base = base === missing ? emptyDictionary : base
  const saved = mergeRecords(a.entries, b.entries, base.entries, mergeDictionaryEntry)
  const cards = mergeRecords(a.cards, b.cards, base.cards, mergeSchedule)
  const events = mergeEvents(a.events, b.events, base.events)
  const aliases = new Map()
  const groups = new Map()
  const ids = Object.keys(saved).sort((x, y) => Number(Object.hasOwn(base.entries, y)) - Number(Object.hasOwn(base.entries, x))
    || x.localeCompare(y))
  for (const id of ids) {
    const item = saved[id]
    const term = dictionaryKey(item.entry.jp)
    const matches = groups.get(term) ?? []
    const match = matches.find(key => sameDictionaryEntry(item.entry, saved[key].entry))
    if (!match) {
      groups.set(term, [...matches, id])
      continue
    }
    saved[match] = mergeDictionaryEntry(saved[match], { ...item, id: match })
    aliases.set(id, match)
    delete saved[id]
    const from = cardKey(id, 'recognition')
    const to = cardKey(match, 'recognition')
    if (cards[from]) {
      const moved = { ...cards[from], itemId: match }
      cards[to] = cards[to] ? mergeSchedule(cards[to], moved) : moved
      delete cards[from]
    }
  }
  return { entries: saved, cards, events: events.map(event => aliases.has(event.itemId)
    ? { ...event, itemId: aliases.get(event.itemId) } : event) }
}

function mergeAdventureRecord(a, b, base) {
  const progressed = (a.completed !== b.completed ? (a.completed ? a : b)
    : a.stage !== b.stage ? (a.stage > b.stage ? a : b) : prefer(a, b))
  return {
    ...progressed,
    ...(a.revealed || b.revealed ? { revealed: [...new Set([...(a.revealed ?? []), ...(b.revealed ?? []), ...(base?.revealed ?? [])])].filter(i => mergeValue((a.revealed ?? []).includes(i), (b.revealed ?? []).includes(i), (base?.revealed ?? []).includes(i))) } : {}),
    answers: mergeRecords(a.answers, b.answers, base?.answers),
    ...(a.attempts || b.attempts ? { attempts: mergeRecords(a.attempts, b.attempts, base?.attempts) } : {}),
    draft: mergeValue(a.draft, b.draft, base === missing ? [] : base.draft),
    completed: a.completed || b.completed,
    legacy: (a.legacy || b.legacy) && ![a, b].some(record => record.completed && !record.legacy),
    completion: [progressed, a, b].find(record => record.completed && !record.legacy && record.completion)?.completion,
  }
}

const earlier = (a, b) => date(a) <= date(b) ? a : b
function mergeGame(a = emptyGame(), b = emptyGame(), base = emptyGame()) {
  const { credit: ac, collection: ai, ...ap } = a
  const { credit: bc, collection: bi, ...bp } = b
  const { credit: cc, collection: ci, ...cp } = base
  return {
    ...mergeRecords(ap, bp, cp),
    credit: mergeRecords(ac, bc, cc, (x, y) => x.xp === y.xp ? { xp: x.xp, at: earlier(x.at, y.at) } : conflict()),
    collection: mergeRecords(ai, bi, ci, earlier),
  }
}

const emptyFlash = { decks: {}, study: {}, active: '' }
const emptyAdventure = { episodes: {}, activities: {} }
export function mergeProgress(a, b, base = {}) {
  const special = new Set(['cards', 'events', 'units', 'articles', 'examples', 'notes', 'dismissed', 'adventure', 'game', 'flashcards', 'dictionaries'])
  const ordinary = value => Object.fromEntries(Object.entries(value).filter(([key]) => !special.has(key)))
  const result = {
    ...mergeRecords(ordinary(a), ordinary(b), ordinary(base), (x, y) => prefer(x, y)),
    cards: mergeRecords(a.cards, b.cards, base.cards, mergeSchedule),
    events: mergeEvents(a.events, b.events, base.events),
    units: mergeRecords(a.units, b.units, base.units, (x, y) => Math.max(x, y)),
    articles: mergeList(a.articles, b.articles, base.articles),
    examples: mergeList(a.examples, b.examples, base.examples),
    dismissed: mergeRecords(a.dismissed, b.dismissed, base.dismissed, (x, y) => x || y),
    game: mergeGame(a.game, b.game, base.game),
  }
  if (a.notes || b.notes) result.notes = mergeList(a.notes, b.notes, base.notes)
  if (a.adventure || b.adventure) {
    result.adventure = { version: (a.adventure ?? b.adventure).version }
    for (const kind of ['episodes', 'activities']) {
      result.adventure[kind] = mergeRecords((a.adventure ?? base.adventure ?? emptyAdventure)[kind],
        (b.adventure ?? base.adventure ?? emptyAdventure)[kind], base.adventure?.[kind], mergeAdventureRecord)
    }
  }
  if (a.flashcards || b.flashcards) result.flashcards = mergeFlash(a.flashcards ?? base.flashcards ?? emptyFlash,
    b.flashcards ?? base.flashcards ?? emptyFlash, base.flashcards ?? emptyFlash)
  if (a.dictionaries || b.dictionaries) result.dictionaries = mergeRecords(a.dictionaries ?? base.dictionaries,
    b.dictionaries ?? base.dictionaries, base.dictionaries, mergeDictionary)
  return result
}
