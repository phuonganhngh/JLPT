import assert from 'node:assert/strict'
import { test } from 'node:test'
import { grammarFamilyDetail } from '../src/grammar-family-detail.js'

const grammar = (id, jp) => ({ id, jp, kind: 'grammar' })
const context = packs => ({ level: 'N3', data: { packs } })

test('shows the visual explanation only on the verified ように sense', () => {
  const comparison = grammar('g-n3-riki-066', '～ように')
  const purpose = grammar('g-n3-riki-068', '～ように')
  const ctx = context({ riki: { level: 'N3', items: [comparison, purpose] } })
  assert.match(grammarFamilyDetail(ctx, comparison), /Hai tam giác đồng dạng/)
  assert.equal(grammarFamilyDetail(ctx, purpose), '')
})

test('offers detail links only for real grammar cards in installed catalogs', () => {
  const selected = grammar('g-n3-riki-014', 'N に限る')
  const locked = context({ riki: { level: 'N3', items: [selected] } })
  const html = grammarFamilyDetail(locked, selected)
  assert.match(html, /Ru con là nhất\./)
  assert.match(html, /講義補足/)
  assert.doesNotMatch(html, /data-action="grammar-family-link"/)
  const installed = context({
    ...locked.data.packs,
    imported: { level: 'N2', items: [grammar('test-n2-grammar', '～に限らず')] },
  })
  assert.match(grammarFamilyDetail(installed, selected),
    /data-value="N2" data-id="test-n2-grammar"/)
})

test('every map member has a complete usage block and keeps any textbook example', () => {
  const item = {
    ...grammar('g-n3-riki-014', 'N に限る'),
    examples: [{ jp: '教材の原文です。', vi: 'Ví dụ gốc trong giáo trình.' }],
  }
  const html = grammarFamilyDetail(context({ riki: { level: 'N3', items: [item] } }), item)
  const details = html.match(/<section data-family-node="[0-9]+"[^>]*>[\s\S]*?<\/section>/g)
  assert.equal(details.length, 12)
  for (const detail of details) {
    assert.match(detail, /接続/)
    assert.match(detail, /例文/)
    assert.doesNotMatch(detail, /undefined/)
  }
  assert.match(details[0], /教材の原文です。/)
  assert.equal(details[0].split('教材の原文です。').length - 1, 1)
  assert.match(details[0], /② Giới hạn đối tượng/)
  assert.match(details[0], /Ví dụ gốc trong giáo trình\./)
  assert.match(details[0], /<small lang="ja">教材<\/small>/)
  assert.match(details[2], /<small lang="ja">補足<\/small>/)
})
