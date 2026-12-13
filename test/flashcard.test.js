import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createEmptyCard, Rating } from 'ts-fsrs'
import builtin from '../src/flashcard/marketing-interview-v2.json' with { type: 'json' }
import { cardKey, schedule } from '../src/model.js'
import { activeDirection, deckSummary, direction, freshFlashcards, gradeFlashcard, importFlashcards,
  modes, shuffleIds, startSession, undoGrade, validateFlashcardDeck } from '../src/flashcard/study.js'

const now = new Date('2026-12-11T09:00:00.000Z')
const settings = { group: '', size: 10, shuffle: false, hard: false }
const setup = (mode = 'en-jp', custom = {}) => {
  const state = freshFlashcards()
  const profile = activeDirection(state, builtin.id, mode)
  startSession(profile, builtin, { ...settings, ...custom }, now)
  return { state, profile }
}
const ready = profile => {
  const { id, index, ids } = profile.session
  profile.session.revealed = true
  return { id, index, card: ids[index] }
}

test('the supplied deck contains 92 stable IDs in the nine original groups', () => {
  assert.equal(validateFlashcardDeck(builtin), builtin)
  assert.equal(builtin.cards.length, 92)
  assert.deepEqual(builtin.groups.map(group => builtin.cards.filter(card => card.group === group).length), [10,5,6,9,9,10,7,16,20])
  for (const [offset, group] of builtin.groups.entries()) {
    const cards = builtin.cards.filter(card => card.group === group)
    cards.forEach((card, i) => assert.equal(card.id, [builtin.id, String(offset + 1).padStart(2,'0'), String(i + 1).padStart(2,'0')].join('-')))
  }
  assert.deepEqual(['考慮','検討'].map(jp => builtin.cards.find(card => card.japanese === jp).english),
    ['Consider a factor','Consider an option'])
  assert.deepEqual(['考慮','検討'].map(jp => builtin.cards.find(card => card.japanese === jp).vietnamese),
    ['Tính đến một yếu tố','Xem xét một phương án'])
  assert.equal(builtin.cards.find(card => card.id === `${builtin.id}-09-20`)?.japanese, '力を身につける')
  assert.throws(() => validateFlashcardDeck({ ...builtin, cards: [builtin.cards[0], builtin.cards[0]] }), /ID/)
})

test('session sizes, topics and shuffle preserve identities and distinguish session from deck completion', () => {
  for (const size of [10,20,40,'all']) {
    const { profile } = setup('en-jp', { size })
    assert.equal(profile.session.ids.length, size === 'all' ? builtin.cards.length : size)
  }
  const { profile } = setup('en-jp', { group: 'コロケーション', size: 'all', shuffle: true })
  const ids = profile.session.ids
  assert.equal(ids.length, 20)
  assert.deepEqual(new Set(shuffleIds(ids)), new Set(ids))
  for (const id of ids) assert.ok(gradeFlashcard(profile, ready(profile), 'Good', now), id)
  assert.equal(profile.session.index, ids.length)
  assert.deepEqual(deckSummary(profile, builtin, now), { new:72, learning:20, review:0, completed:0, due:0 })
})

test('four ratings use real FSRS while undo restores a reviewed card and removes an undone new card', () => {
  for (const rating of ['Again','Hard','Good','Easy']) {
    const { profile } = setup()
    const token = ready(profile)
    const key = cardKey(token.card, 'recognition')
    const expected = schedule.next(createEmptyCard(now), now, Rating[rating]).card
    assert.ok(gradeFlashcard(profile, token, rating, now))
    assert.equal(+new Date(profile.cards[key].due), +expected.due)
    assert.ok(!gradeFlashcard(profile, token, rating, now))
    assert.ok(undoGrade(profile))
    assert.equal(profile.session.index, 0)
    assert.equal(profile.events.length, 0)
    assert.equal(profile.cards[key], undefined)
    assert.ok(gradeFlashcard(profile, ready(profile), 'Again', now))
    const before = structuredClone(profile.cards[key])
    const afterDue = new Date(before.due)
    startSession(profile, builtin, { ...settings, hard:true }, afterDue)
    assert.deepEqual(profile.session.ids, [token.card])
    assert.ok(gradeFlashcard(profile, ready(profile), 'Easy', afterDue))
    assert.ok(undoGrade(profile))
    assert.deepEqual(profile.cards[key], before)
  }
})

test('direction isolation and JSON backup round trip preserve the active attempt and undo', () => {
  assert.deepEqual(Object.keys(modes), ['en-jp','vi-jp','jp-en'])
  const { state, profile } = setup()
  assert.ok(gradeFlashcard(profile, ready(profile), 'Good', now))
  profile.session.answer = 'けいけん'
  profile.session.hint = true
  const original = profile.session
  for (const mode of ['vi-jp','jp-en']) assert.equal(deckSummary(direction(state,builtin.id,mode),builtin).new,builtin.cards.length)
  const payload = JSON.parse(JSON.stringify({ format:'kitsune-flashcards', version:1, deck:builtin, study:state.study[builtin.id] }))
  const restored = freshFlashcards()
  importFlashcards(payload, restored, builtin)
  const result = direction(restored, builtin.id, 'en-jp')
  assert.deepEqual(result.session, original)
  assert.ok(result.undo)
  assert.throws(() => importFlashcards(payload, restored, builtin), /上書き/)
  assert.ok(undoGrade(result))
  const extra = { ...builtin, id:'custom-deck' }
  importFlashcards(extra, restored, builtin)
  assert.equal(restored.active, extra.id)
  assert.deepEqual(restored.decks[extra.id], extra)
  payload.study['en-jp'].session.ids = ['unknown-card']
  assert.throws(() => importFlashcards(payload, restored, builtin), /データ/)
})

test('learning ahead only admits short-term learning cards when the regular queue is empty', () => {
  const { profile } = setup('en-jp', { size: 'all' })
  for (let i = 0; i < builtin.cards.length; i++) assert.ok(gradeFlashcard(profile, ready(profile), 'Good', now))
  startSession(profile, builtin, { ...settings, size: 'all' }, now)
  assert.ok(profile.session.ids.length > 0)
  assert.ok(gradeFlashcard(profile, ready(profile), 'Good', now))
})

test('custom practice preserves schedule and history and allows undo', () => {
  const { profile } = setup()
  assert.ok(gradeFlashcard(profile, ready(profile), 'Easy', now))
  const before = structuredClone(profile.cards)
  const history = structuredClone(profile.events)
  startSession(profile, builtin, { ...settings, size: 1, custom: true, reschedule: false }, now)
  assert.equal(profile.session.ids.length, 1)
  assert.ok(gradeFlashcard(profile, ready(profile), 'Again', now))
  assert.deepEqual(profile.cards, before)
  assert.deepEqual(profile.events, history)
  assert.ok(undoGrade(profile))
  startSession(profile, builtin, { ...settings, size: 1, custom: true, reschedule: true }, now)
  assert.ok(gradeFlashcard(profile, ready(profile), 'Hard', now))
  assert.equal(profile.events.length, history.length + 1)
})
