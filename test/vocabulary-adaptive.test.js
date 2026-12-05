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
  assert.doesNotMatch(vocabularyMemorySection(vocabularyMemory(collocation), collocation.jp), /memory-adaptive-grid/)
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
