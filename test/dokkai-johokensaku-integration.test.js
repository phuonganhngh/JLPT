import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import july from '../data/dokkai-training/v1/exams/2026-07.json' with { type: 'json' }
import { evidenceForQuestion } from '../src/dokkai-evidence.js'
import { resolvePedagogy } from '../src/dokkai-pedagogy.js'
import { answerResult, moveReading, validateExam, visibleChunks } from '../src/dokkai-training-data.js'
import { edgePoints, structureMapWidth } from '../src/dokkai-structure-map.js'

const hash = value => createHash('sha256').update(value).digest('hex')
const fingerprint = item => hash(JSON.stringify(item))
const accepted = [
  '606c070f1d37b731d2dd929bf83b0e6dd0e2959f19eaf8100e52dc0753fc049d',
  'c9d3518b2d7ea6ac5e44634e08fd8743099f85dc753b2bacd9c955967f9c4d64',
]
// Byte hash of the approved baseline's pedagogy content module.
const approvedSidecars = 'f8f44789dd16b3bd0bcb9fcbefc5d7ee9e27a0cf6e1bae4d73218995bae43be4'
const sidecarBytes = readFileSync(new URL('../src/dokkai-pedagogy-content.js', import.meta.url))
const collection = july.items.slice(20)

function assertFrozenJuly(exam) {
  assert.deepEqual(exam.items.map(item => item.number), Array.from({ length: 22 }, (_, i) => 45 + i))
  assert.equal(exam.items.map(item => item.correctAnswer).join(''), '4213123443212234213424')
  const historical = { ...exam, items: exam.items.slice(0, 20) }
  const bytes = JSON.stringify(historical, null, 2) + '\n'
  assert.equal(hash('blob ' + Buffer.byteLength(bytes) + '\0' + bytes), '9f1d8b4f6e2e2ccd5ec2d5a9f08cf508aebe7250595e28dbd21f067fc89ce700')
  assert.deepEqual(exam.items.slice(20).map(fingerprint), accepted)
}

test('July preserves the historical projection and adds the two accepted 情報検索 objects', () => {
  validateExam(july, '2026-07')
  assertFrozenJuly(july)
  assert.equal(july.category, '短文')
  const pages = new Set()
  const first = collection[0]
  assert.equal(new Set(collection.map(item => fingerprint(item.analysis.questionAnalysis))).size, 2)
  for (const item of collection) {
    const row = evidenceForQuestion(item.questionId)
    assert.equal(item.questionId, 'n1-2026-07-q' + item.number)
    assert.equal(item.passageId, 'n1-2026-07-s13-p01')
    assert.equal(row.passageId, item.passageId)
    assert.equal(row.category, '情報検索')
    assert.equal(row.nagareStatus, 'not_applicable')
    assert.deepEqual(row.targets.map(target => target.targetId), ['L2.09', 'L6.08', 'L6.09', '条件'])
    assert(row.distractors.every(option => option.targetId === 'T09'))
    assert.equal(row.sourcePath, 'data/n1-exam-master/exams/2026-07/mondai-13.json')
    assert.deepEqual(item.source.answerPages, [33])
    for (const page of item.source.pages) {
      assert(row.sourcePages.includes(page))
      assert(item.source.images.includes('images/2026-07/p0' + page + '.webp'))
      pages.add(page)
    }
    assert.equal(item.passage, first.passage)
    for (const key of ['sentences', 'syntax', 'discourse']) assert.deepEqual(item.analysis[key], first.analysis[key])
    assert.deepEqual(item.analysis.questionAnalysis.options.map(option => option.id), ['1', '2', '3', '4'])
    assert(item.analysis.questionAnalysis.options.every(option => option.explanation.trim()))
    assert(item.analysis.questionAnalysis.evidence.every(entry => item.passage.includes(entry.quote)))
    assert.equal(resolvePedagogy(item), null)
    assert.equal(answerResult(item, item.correctAnswer, false), null)
    assert.deepEqual(answerResult(item, item.correctAnswer, true), { correct: true, answer: item.correctAnswer })
  }
  assert.deepEqual([...pages].sort(), [31, 32, 33])
  assert.equal(collection.flatMap(item => item.analysis.questionAnalysis.evidence).length, 11)
  assert.notDeepEqual(collection[0].analysis.review, collection[1].analysis.review)
})

test('all 78 shared prefixes and 27 syntax maps reconstruct the accepted passage', () => {
  const { passage, analysis: { sentences, syntax } } = collection[0]
  assert.equal(sentences.length, 27)
  assert.equal(syntax.length, 27)
  assert.equal(sentences.flatMap(sentence => sentence.chunks).length, 78)
  const body = passage.replaceAll('\n', '')
  assert.equal(sentences.map(sentence => sentence.text).join(''), body)
  for (const [index, sentence] of sentences.entries()) {
    assert.equal(sentence.chunks.map(chunk => chunk.text).join(''), sentence.text)
    assert.equal(syntax[index].sentence, index + 1)
    let state = { sentence: index, chunks: 1 }
    for (let count = 1; count <= sentence.chunks.length; count++) {
      assert.deepEqual(visibleChunks(sentence, state.chunks), sentence.chunks.slice(0, count))
      state = moveReading(sentences, state, 'next')
    }
    assert.equal(moveReading(sentences, state, 'restart').chunks, 1)
    const map = syntax[index].presentation.structureMap
    const nodes = new Map(map.nodes.map(node => [node.id, node]))
    assert.equal(nodes.size, map.nodes.length)
    for (const n of nodes.values()) {
      assert(n.x >= 0 && n.y >= 0 && n.x + n.width <= structureMapWidth && n.y + n.height <= map.height)
    }
    for (const edge of map.edges) {
      assert(nodes.has(edge.from) && nodes.has(edge.to))
      assert(edgePoints(edge, nodes).every(p => p.x >= 0 && p.x <= structureMapWidth && p.y >= 0 && p.y <= map.height))
    }
  }
})

function inventory(items) {
  const units = items.flatMap(item => item.analysis.sentences)
  return [items.length, units.length, units.flatMap(unit => unit.chunks).length,
    items.flatMap(item => item.analysis.syntax).filter(unit => unit.presentation?.structureMap).length,
    items.flatMap(item => item.analysis.questionAnalysis.options).length]
}

test('full exam inventory and eight existing sidecars are protected', () => {
  const dir = new URL('../data/dokkai-training/v1/exams/', import.meta.url)
  const items = readdirSync(dir).filter(file => file.endsWith('.json')).flatMap(file =>
    validateExam(JSON.parse(readFileSync(new URL(file, dir))), file.slice(0, -5)).items)
  assert.deepEqual(inventory(july.items), [22, 326, 1037, 326, 88])
  assert.deepEqual(inventory(items), [42, 428, 1387, 428, 168])
  assert.equal(items.filter(item => resolvePedagogy(item)).length, 8)
  assert.equal(hash(sidecarBytes), approvedSidecars)
})

const mutations = [
  ['changed historical object', assertFrozenJuly, exam => { exam.items[0].question += '確認' }],
  ['changed approved object', assertFrozenJuly, exam => { exam.items[20].question += '確認' }],
  ['incorrect ordering', assertFrozenJuly, exam => { [exam.items[20], exam.items[21]] = [exam.items[21], exam.items[20]] }],
  ['duplicate ID', validateExam, exam => { exam.items[21].questionId = exam.items[20].questionId }],
  ['invalid evidence', validateExam, exam => { exam.items[20].analysis.questionAnalysis.evidence[0].quote = 'absent quote' }],
  ['invalid map reference', validateExam, exam => { exam.items[20].analysis.syntax[0].presentation.structureMap.edges[0].to = 'missing-node' }],
]
for (const [name, verify, damage] of mutations) {
  test('rejects ' + name, () => {
    const changed = structuredClone(july)
    damage(changed)
    assert.throws(() => verify(changed, '2026-07'))
  })
}
test('rejects missing or modified protected sidecar content', () => {
  const edited = Buffer.from(sidecarBytes)
  edited[0] ^= 1
  for (const bytes of [edited, Buffer.alloc(0)]) assert.throws(() => assert.equal(hash(bytes), approvedSidecars))
})
