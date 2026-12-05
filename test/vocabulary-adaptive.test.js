import test from 'node:test'
import assert from 'node:assert/strict'
import { vocabularyHanViet } from '../src/vocabulary-han-viet.js'
import { vocabularyMemory } from '../src/vocabulary-memory.js'
import { vocabularyMemorySection } from '../src/vocabulary-memory-view.js'
import { vocabularyComparison } from '../src/vocabulary-comparisons.js'
import { renderVocabularyComparison } from '../src/vocabulary-comparison-view.js'

const entry = (jp, kana, han) => ({ kind: 'vocabulary', id: jp, jp, kana, han })

test('places verified Sino-Vietnamese readings beside the actual characters', () => {
  assert.deepEqual(vocabularyHanViet(entry('学校', 'がっこう', 'HỌC HIỆU')), [
    { character: '学', reading: 'học' },
    { character: '校', reading: 'hiệu' },
  ])
  assert.equal(vocabularyHanViet(entry('学校', 'がっこう'))[0].reading, 'học')
  assert.deepEqual(vocabularyHanViet(entry('ひらがな', 'ひらがな')), [])
  assert.deepEqual(vocabularyHanViet(entry('枠', 'わく')), [{ character: '枠', reading: undefined }])
})

test('only renders the memory sections a word supplies', () => {
  const collision = entry('衝突', 'しょうとつ')
  const collisionMarkup = vocabularyMemorySection(vocabularyMemory(collision), collision.jp)
  assert.match(collisionMarkup, /意味のイメージ/)
  assert.match(collisionMarkup, /読み方の覚え方/)
  assert.match(collisionMarkup, /<mark>しょう<\/mark>げき/)
  assert.match(collisionMarkup, /data-memory-diagram="semantic-disagreement"/)
  assert.doesNotMatch(collisionMarkup, /漢字の覚え方/)
  const sprout = entry('生じる', 'しょうじる')
  const sproutMarkup = vocabularyMemorySection(vocabularyMemory(sprout), sprout.jp, vocabularyHanViet(sprout))
  assert.match(sproutMarkup, /漢字の覚え方/)
  assert.match(sproutMarkup, /問題が生じる（もんだいがしょうじる）/)
  const collocation = entry('物議', 'ぶつぎ')
  const compactMarkup = vocabularyMemorySection(vocabularyMemory(collocation), collocation.jp, [], { compact: true })
  assert.doesNotMatch(compactMarkup, /memory-adaptive-grid/)
  assert.match(compactMarkup, /物議を醸す（ぶつぎをかもす）/)
})

test('contrasts spelling and preserves the shared sound for existing paired entries', () => {
  const small = entry('小柄', 'こがら')
  const big = entry('大柄', 'おおがら')
  const comparison = vocabularyComparison(small, [small, big])
  const result = renderVocabularyComparison(comparison, small.id)
  assert.match(result, /<mark>小<\/mark>柄/)
  assert.match(result, /こ<mark>が<\/mark><mark>ら<\/mark>/)
  assert.equal(vocabularyComparison(small, [small]), undefined)
})

test('vocabulary practice accepts stored variants and leaves original examples intact', async () => {
  const { acceptsVocabularyAnswer, practiceTasks } = await import('../src/vocabulary-detail-practice.js')
  const item = {
    ...entry('取引', 'とりひき'),
    vi: 'giao dịch',
    alternativeSpellings: ['取り引き'],
  }
  const examples = [{ jp: '取引を続ける。', vi: 'Tiếp tục giao dịch.' }]
  const tasks = practiceTasks(item, [item], undefined, examples)
  const spelling = tasks.find(task => task.key === 'spelling')
  const recall = tasks.find(task => task.key === 'recall')
  assert.equal(acceptsVocabularyAnswer(spelling, ' 取り引き。 '), true)
  assert.equal(acceptsVocabularyAnswer(spelling, 'とりひき'), false)
  assert.equal(acceptsVocabularyAnswer(recall, 'トリヒキ'), true)
  assert.equal(tasks.find(task => task.key === 'blank').prompt, '［　］を続ける。')
  assert.equal(tasks.find(task => task.key === 'sentence').selfCheck, true)
  assert.equal(examples[0].jp, '取引を続ける。')
})

test('vocabulary detail starts with five tabs and contains no offscreen lesson or exercise', async () => {
  const { vocabularyDetailDialog } = await import('../src/vocabulary-detail-view.js')
  const item = { ...entry('維持', 'いじ', 'DUY TRÌ'), vi: 'duy trì trạng thái hiện có', en: 'maintenance' }
  const markup = vocabularyDetailDialog(item, { recognition: '未学習', production: '復習中' }, '復習に追加')
  assert.equal([...markup.matchAll(/role="tab"/g)].length, 5)
  assert.match(markup, /id="vocab-tab-meaning"[^>]+aria-selected="true"/)
  assert.match(markup, /maintenance/)
  assert.doesNotMatch(markup, /maintain \/ sustain/)
  assert.doesNotMatch(markup, /vocab-practice-question|教材例文|品質を維持する/)
})

test('same spelling with different readings keeps distinct linked cards and unambiguous practice', async () => {
  const dive = { ...entry('潜る', 'もぐる'), id: 'dive', vi: 'lặn xuống' }
  const pass = { ...entry('潜る', 'くぐる'), id: 'pass', vi: 'chui qua' }
  const items = [dive, pass]
  const comparison = vocabularyComparison(dive, items)
  assert.equal(comparison.kind, 'reading')
  assert.deepEqual(comparison.cards.map(card => card.entry.id), ['dive', 'pass'])
  assert.deepEqual(vocabularyComparison(pass, items).cards.map(card => card.entry.id), ['dive', 'pass'])
  const markup = renderVocabularyComparison(comparison, dive.id)
  assert.match(markup, /data-id="pass" aria-label="潜る（くぐる）を開く"/)
  assert.doesNotMatch(markup, /data-id="dive"/)

  const { practiceTasks } = await import('../src/vocabulary-detail-practice.js')
  const tasks = practiceTasks(dive, items, comparison, [])
  const reading = tasks.find(task => task.key === 'kana')
  assert.match(reading.prompt, /lặn xuống/)
  assert.deepEqual(reading.options, ['くぐる', 'もぐる'])
  assert.match(tasks.find(task => task.key === 'meaning').prompt, /もぐる/)
})
