import assert from 'node:assert/strict'
import { test } from 'node:test'
import { State } from 'ts-fsrs'
import { emptyState } from '../src/model.js'
import { emptyGame, growth, reconcileGame, restoreGame, updateGame } from '../src/kitsune.js'
import { unit, unitPractice } from '../src/curriculum.js'

const date = new Date('2026-12-02T03:00:00Z')
const at = date.toISOString()
const names = ['N を踏まえて', ...unitPractice.targets]

function learning() {
  const data = emptyState()
  data.packs.sample = { items: names.map((jp, index) => ({ jp, id: 'item-' + index, kind: jp.startsWith('N ') ? 'grammar' : 'vocabulary' })) }
  return data
}

test('opening items and skipping steps earn no rewards', () => {
  const data = learning()
  data.units[unit.id] = 5
  data.events.push({ type: 'started', itemId: 'item-1', at })
  const game = reconcileGame(data, null, date)
  assert.equal(growth(game, date).xp, 0)
  assert.deepEqual(Object.keys(game.collection), ['cushion'])
})

test('earning a reward uses the learning record and stays idempotent across repeated attempts and restores', () => {
  const data = learning()
  data.units[unit.id] = 5
  const drill = { type: 'practice', mode: 'drill', ids: ['item-0'], result: { correct: true }, at }
  const sentence = { type: 'practice', mode: 'sentence', ids: ['item-1','item-2','item-3','item-4'],
    result: { grammar: true, vocabulary: true, submittedJapanese: true }, at }
  data.events.push(drill, sentence, drill, sentence)
  data.events.push(...['Again','Hard','Good','Easy'].map(rating => ({ type: 'review', itemId: 'item-1', dimension: 'recognition', rating, at })))
  data.articles.push({ id: 'a', text: '企業は経費を削減する。' }, { id: 'b', text: ' 企業は経費を削減する！ ' })
  data.events.push(...['a','b'].map(articleId => ({ type: 'encounter', articleId, ids: ['item-2'], at })))
  const game = reconcileGame(data, null, date)
  assert.equal(growth(game, date).xp, 75)
  assert.equal(growth(game, date).reviewsToday, 1)
  for (const id of ['glasses', 'strawberry', 'shelf', 'taiyaki']) assert.ok(game.collection[id])
  const stored = restoreGame(JSON.parse(JSON.stringify(game)))
  updateGame(stored, { name: 'Momo', season: 'winter', wear: 'glasses', furniture: 'garden' })
  assert.equal(stored.wear, 'glasses')
  assert.notEqual(stored.furniture, 'garden')
  assert.equal(stored.name, 'Momo')
  assert.deepEqual(reconcileGame(data, stored, date), stored)
  assert.equal(data.events.length, 10)
})

test('evolution requires reviewed days and verified, stable retention even if XP is sufficient', () => {
  const game = emptyGame()
  for (let index = 0; index < 10; index++) game.credit[`drill:fixture-${index}`] = { xp: 30, at }
  assert.equal(growth(game, date).level, 9)
  const data = learning()
  const reviewDates = Array.from({length: 7}, (_, i) => new Date(Date.UTC(2026, 10, 20 + i)).toISOString())
  for (const itemId of ['item-1', 'item-2', 'item-3']) {
    data.cards[`${itemId}:recognition`] = { itemId, dimension: 'recognition', stability: 32, state: State.Review }
    for (const at of reviewDates) data.events.push({ type: 'review', rating: 'Good', dimension: 'recognition', itemId, at })
  }
  const result = reconcileGame(data, game, date)
  assert.equal(growth(result, date).stage, 1)
  assert.equal(growth(result, date).retained, 3)
  assert.ok(result.collection.bed)
  data.cards['item-1:recognition'].state = State.Relearning
  assert.equal(growth(reconcileGame(data, result, date), date).retained, 3)
})

test('a new lesson only unlocks its completion reward from its own drill and writing', async () => {
  const { lessonUnits } = await import('../src/curriculum.js')
  const lesson = lessonUnits.find(value => value.id === 'marketing-response')
  const data = learning()
  const words = [lesson.drill.target, ...lesson.practice.targets]
  data.packs.marketing = { items: words.map((jp, index) => ({ jp, id: 'mkt-' + index, kind: 'vocabulary' })) }
  data.units[lesson.id] = 5
  data.events.push({
    type: 'practice', mode: 'drill', ids: ['mkt-0'], result: { lessonId: lesson.id, correct: true }, at,
  })
  const sentence = { type: 'practice', mode: 'sentence', ids: words.slice(1).map((_, index) => 'mkt-' + (index + 1)),
    result: { lessonId: 'business-response', grammar: true, vocabulary: true, submittedJapanese: true }, at }
  data.events.push(sentence)
  const unrelated = reconcileGame(data, null, date)
  assert.equal(unrelated.credit['unit:' + lesson.id], undefined)
  sentence.result.lessonId = lesson.id
  const completed = reconcileGame(data, unrelated, date)
  assert.equal(completed.credit['unit:' + lesson.id].xp, 30)
  assert.equal(completed.credit['unit:business-response'], undefined)
  assert.equal(growth(reconcileGame(data, completed, date), date).xp, growth(completed, date).xp)
})
