import test from 'node:test'
import assert from 'node:assert/strict'
import { emptyState, deleteExample, deleteArticle } from '../src/model.js'
test('delete only the selected saved sentence or article', () => {
  const data = emptyState()
  data.articles = [{ id: 'a' }, { id: 'b' }]
  data.examples = [{ id: 'x', articleId: 'a' }, { id: 'y', articleId: 'a' }]
  data.cards = { sample: { reps: 3 } }
  data.events = [{ type: 'encounter', articleId: 'a' }]
  const expected = structuredClone(data)
  expected.examples.shift()
  deleteExample(data, 'x')
  assert.deepEqual(data, expected)
  expected.articles.shift()
  deleteArticle(data, 'a')
  assert.deepEqual(data, expected)
})
