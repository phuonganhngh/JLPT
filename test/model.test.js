import test from 'node:test'
import assert from 'node:assert/strict'
import { emptyState, enroll, grade, dueQueue, validatePack, validateBackup, saveArticle } from '../src/model.js'
import { analyse } from '../src/reading.js'

test('FSRS ratings update only the chosen card and reject duplicate ratings', () => {
  const now = new Date('2026-12-02T03:00:00Z')
  for (const rating of ['Again', 'Hard', 'Good', 'Easy']) {
    const data = emptyState()
    enroll(data, 'test', now)
    enroll(data, 'test', now)
    assert.equal(dueQueue(data, new Set(['test']), now).length, 2)
    assert.equal(grade(data, 'test:recognition', rating, 0, now), true)
    assert.equal(grade(data, 'test:recognition', rating, 0, now), false)
    assert.ok(new Date(data.cards['test:recognition'].due) > now)
    assert.equal(data.cards['test:production'].reps, 0)
    assert.equal(dueQueue(data, new Set(['test']), now).length, 1)
    assert.equal(data.events.filter(event => event.type === 'review').length, 1)
  }
})

test('curriculum and exported backup validate with round-tripped date strings', () => {
  const pack = {
    format: 'kotoba-curriculum', version: 1, datasetId: 'n1', level: 'N1',
    items: [{ id: 'v-1', jp: '削減', kind: 'vocabulary', vi: 'cắt giảm', sources: [{ location: 'Vocabulary!B1299' }] }],
  }
  assert.equal(validatePack(pack), pack)
  assert.throws(() => validatePack({ ...pack, items: [...pack.items, ...pack.items] }))
  const data = emptyState()
  data.packs.n1 = pack
  enroll(data, 'v-1')
  const backup = { format: 'kotoba-backup', version: 1, data }
  const restored = validateBackup(JSON.parse(JSON.stringify(backup)))
  assert.equal(grade(restored, 'v-1:recognition', 'Good', 0), true)
  assert.throws(() => validateBackup({ ...backup, version: 2 }))
})

test('reading matches compound vocabulary and inflected grammar with overlapping offsets', () => {
  const items = [
    { id: 'v-1', jp: '経費', kind: 'vocabulary' },
    { id: 'v-2', jp: '削減', kind: 'vocabulary' },
    { id: 'g-1', jp: 'N を余儀なくされる', kind: 'grammar' },
  ]
  const text = '会社は経費の削減を余儀なくされた。'
  const result = analyse(text, items)
  assert.deepEqual(result.vocabularyMatches.map(match => text.slice(match.start, match.end)), ['経費', '削減'])
  assert.deepEqual(result.grammarMatches.map(match => text.slice(match.start, match.end)), ['を余儀なくされた'])
  const data = emptyState()
  saveArticle(data, { id: 'a' }, ['v-1', 'v-1'])
  assert.deepEqual(data.events[0].ids, ['v-1'])
  assert.deepEqual(data.cards, {})
})
