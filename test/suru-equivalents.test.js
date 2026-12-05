import test from 'node:test'
import assert from 'node:assert/strict'
import { catalogs } from '../src/curriculum.js'
import { cardKey, emptyState, enroll } from '../src/model.js'
import { analyse } from '../src/reading.js'
import { courseDueQueue } from '../src/suru-equivalents.js'

const nounId = 'v-2dae4b7fdc3098a2bacf'
const verbId = 'v-n1pdf-8641346886b87f18227e'
const fileId = 'v-n1pdf-b56a21dd666aea382ea7'
const filingId = 'v-n1pdf-b060d1240bb0de14d9b9'
const entries = [
  { id: nounId, kind: 'vocabulary', jp: '避難', kana: 'ひなん', vi: 'sơ tán' },
  { id: verbId, kind: 'vocabulary', jp: '避難する', kana: 'ひなんする', vi: 'lánh nạn' },
  { id: fileId, kind: 'vocabulary', jp: 'ファイル', kana: 'ファイル', vi: 'kẹp hồ sơ' },
  { id: filingId, kind: 'vocabulary', jp: 'ファイルする', kana: 'ファイルする', vi: 'lưu hồ sơ' },
]
const state = () => ({ ...emptyState(), packs: { test: { level: 'N1', items: structuredClone(entries) } } })

test('reviewed equivalent forms share a visible entry without removing original records', () => {
  const data = state()
  const items = catalogs(data, 'N1')
  const visible = items.filter(item => !item.replacedBy)
  assert.deepEqual(visible.map(item => item.id), [nounId, fileId, filingId])
  assert.equal(visible[0].suruForm, '避難する')
  assert.equal(items.find(item => item.id === verbId).replacedBy, nounId)
  assert.deepEqual(data.packs.test.items, entries)
  const sentence = '安全な場所に避難した。'
  const match = analyse(sentence, visible).vocabularyMatches.find(result => result.ids.includes(nounId))
  assert.equal(sentence.slice(match.start, match.end), '避難した')
})

test('the more recently reviewed equivalent remains active and neither FSRS record is rewritten', () => {
  const data = state()
  const items = catalogs(data, 'N1')
  const byId = new Map(items.map(item => [item.id, item]))
  const ctx = { data, byId, ids: new Set(byId.keys()) }
  const past = new Date('2024-04-01T00:00:00Z')
  enroll(data, verbId, past)
  enroll(data, nounId, past, verbId)
  assert.equal(Object.keys(data.cards).length, 2)
  enroll(data, nounId, past)
  const production = cardKey(nounId, 'production')
  const recognition = cardKey(verbId, 'recognition')
  data.cards[production].last_review = new Date('2024-04-03T00:00:00Z')
  data.cards[recognition].last_review = new Date('2024-04-02T00:00:00Z')
  const cards = structuredClone(data.cards)
  assert.deepEqual(new Set(courseDueQueue(ctx).map(([key]) => key)), new Set([production, recognition]))
  assert.deepEqual(data.cards, cards)
})
