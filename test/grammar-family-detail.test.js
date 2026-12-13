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
