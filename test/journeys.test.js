import assert from 'node:assert/strict'
import { test } from 'node:test'
import { journeysFor } from '../src/journeys.js'
import { journeyIconFrame, journeyIcons } from '../src/journey-icons.js'

const catalog = ['収益', '減少', '経費', '削減', '業績', '分析', '宣伝', '規模', '顧客', '浪費']
  .map((jp, index) => ({ id: 'existing-n1-id-' + index, jp, kind: 'vocabulary' }))

test('journeys resolve existing vocabulary IDs and represent distinct connection types', () => {
  const maps = journeysFor(catalog)
  assert.deepEqual(maps.map(map => map.layout), ['chain', 'chain', 'branch', 'groups', 'compare', 'family'])
  const [cause, , decision, clusters, comparison, family] = maps
  assert.deepEqual(cause.nodes[0].entries, catalog.slice(0, 2))
  assert.equal(decision.links.length, 2)
  assert.equal(clusters.links.length, 0)
  assert.equal(comparison.nodes.length, 2)
  assert.equal(family.nodes[0].jp, '費')
  assert.equal(family.nodes[2].entries[0], catalog.at(-1))
})

test('only offers maps supported by the current curriculum records', () => {
  const partial = journeysFor(catalog.slice(0, 4))
  assert.deepEqual(partial.map(map => map.id), ['cause', 'comparison'])
  assert.deepEqual(journeysFor([]), [])
})

test('every map differentiates nodes and shared phrases keep the same icon', () => {
  const icons = new Map()
  for (const map of journeysFor(catalog)) {
    const selected = journeyIcons(map.nodes)
    assert.equal(new Set(selected.map(icon => JSON.stringify(icon))).size, map.nodes.length)
    map.nodes.forEach(({ id }, index) => {
      if (icons.has(id)) assert.deepEqual(selected[index], icons.get(id))
      const [left, top, width, height] = journeyIconFrame(id, selected[index])
      assert.ok(left >= 0 && top >= 0 && left + width <= 1000 && top + height <= 500)
      icons.set(id, selected[index])
    })
  }
  assert.deepEqual(icons.get('analyse'), { sheet: 'finance', column: 1, row: 0 })
  assert.notEqual(icons.get('analyse').column, icons.get('review').column)
})

test('future maps can assign all 500 icons once even when the initial choices collide', () => {
  const nodes = Array.from({ length: 501 }, () => ({ id: 'new-node', jp: '見直す', art: 'journey-analysis' }))
  const icons = journeyIcons(nodes)
  assert.equal(new Set(icons.slice(0, 500).map(icon => JSON.stringify(icon))).size, 500)
  assert.equal(icons[500], null)
})

test('unmapped concepts prefer their assigned theme and have stable, valid fallback coordinates', () => {
  const themes = {
    'journey-decline': 'finance', 'journey-analysis': 'study', 'journey-action': 'tools',
    'journey-decision': 'tools', 'journey-compare': 'study', 'journey-family': 'study',
    'topic-0': 'finance', 'topic-1': 'media', 'topic-2': 'media', 'topic-3': 'people',
    'topic-4': 'study', 'topic-5': 'wellness', 'topic-6': 'finance', 'topic-7': 'wellness',
    'topic-8': 'places', 'item-garden': 'nature',
  }
  for (const [art, sheet] of Object.entries(themes)) {
    const nodes = [{ id: 'future-unmapped', jp: '未指定', art }]
    const [icon] = journeyIcons(nodes)
    assert.equal(icon.sheet, sheet)
    assert.ok(icon.column >= 0 && icon.column < 10 && icon.row >= 0 && icon.row < 5)
    assert.deepEqual(journeyIcons(nodes), [icon])
    assert.equal(journeyIconFrame(nodes[0].id, icon), undefined)
  }
})

test('the supplemental sheet has distinct frames for exactly the 13 audited concepts', async () => {
  const { journeySupplementFrame } = await import('../src/journey-icons.js')
  const ids = ['expenses', 'marketing', 'ads', 'spend', 'waste', 'customer-response', 'switch-media',
    'improve-promotion', 'transfer', 'prepare', 'development', 'local-places', 'shops']
  const frames = ids.map(id => journeySupplementFrame(id))
  assert.equal(new Set(frames.map(String)).size, 13)
  for (const [left, top, width, height] of frames) {
    assert.ok(left >= 0 && top >= 0 && width > 0 && height > 0 && left + width <= 1080 && top + height <= 540)
  }
  assert.equal(journeySupplementFrame('analyse'), undefined)
  assert.equal(journeySupplementFrame('toString'), undefined)
})
