import assert from 'node:assert/strict'
import { test } from 'node:test'
import { journeysFor } from '../src/journeys.js'
import { journeyIcons } from '../src/journey-icons.js'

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
      icons.set(id, selected[index])
    })
  }
  assert.deepEqual(icons.get('analyse'), { sheet: 'finance', column: 1, row: 2 })
  assert.notEqual(icons.get('analyse').column, icons.get('review').column)
})

test('future maps can assign all 500 icons once even when the initial choices collide', () => {
  const nodes = Array.from({ length: 501 }, () => ({ id: 'new-node', jp: '見直す', art: 'journey-analysis' }))
  const icons = journeyIcons(nodes)
  assert.equal(new Set(icons.slice(0, 500).map(icon => JSON.stringify(icon))).size, 500)
  assert.equal(icons[500], null)
})
