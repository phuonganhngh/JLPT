import assert from 'node:assert/strict'
import { test } from 'node:test'
import { journeysFor } from '../src/journeys.js'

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
