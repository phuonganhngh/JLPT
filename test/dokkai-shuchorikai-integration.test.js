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
  '16d588f7e95275be798ea00bde2ef711ceb9e8d4b534b8bd35378b0fafb08a27',
  '103e175e72b9fd21591be3e29fc7bedfff952155de807320aa9dd82220bcc497',
  '0782e7390896ce4cbed4b3994245c109e58198850a6f04ed49b7e917cec96083',
]
// Byte hash of the approved baseline's pedagogy content module.
const approvedSidecars = 'f8f44789dd16b3bd0bcb9fcbefc5d7ee9e27a0cf6e1bae4d73218995bae43be4'
const sidecarBytes = readFileSync(new URL('../src/dokkai-pedagogy-content.js', import.meta.url))
const historicalJuly = july.items.slice(0, 20)
const collection = historicalJuly.slice(17)

function assertFrozenJuly(exam) {
  const projectedItems = exam.items.slice(0, 20)
  assert.deepEqual(projectedItems.map(item => item.number), Array.from({ length: 20 }, (_, i) => 45 + i))
  assert.equal(projectedItems.map(item => item.correctAnswer).join(''), '42131234432122342134')
  const historical = { ...exam, items: exam.items.slice(0, 17) }
  const bytes = JSON.stringify(historical, null, 2) + '\n'
  assert.equal(hash('blob ' + Buffer.byteLength(bytes) + '\0' + bytes), '22875e2b3a5bf9cf41b9ce6172865236db4715aa5f1830cd6355d096bbb94aa6')
  assert.deepEqual(projectedItems.slice(17).map(fingerprint), accepted)
}

test('July preserves the historical projection and adds the three accepted 主張理解 objects', () => {
  validateExam(july, '2026-07')
  assertFrozenJuly(july)
  assert.equal(july.category, '短文')
  const pages = new Set()
  const first = collection[0]
  assert.equal(new Set(collection.map(item => fingerprint(item.analysis.questionAnalysis))).size, 3)
  for (const item of collection) {
    const row = evidenceForQuestion(item.questionId)
    assert.equal(item.questionId, 'n1-2026-07-q' + item.number)
    assert.equal(item.passageId, 'n1-2026-07-s12-p01')
    assert.equal(row.passageId, item.passageId)
    assert.equal(row.category, '主張理解')
    assert.equal(row.sourcePath, 'data/n1-exam-master/exams/2026-07/mondai-12.json')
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
  assert.deepEqual([...pages].sort(), [28, 29, 30])
  assert(first.sourceNotes.some(note => note.includes('自分を疑ってみなければなりません')))
})

test('all 51 shared prefixes and 20 syntax maps reconstruct the accepted passage', () => {
  const { passage, analysis: { sentences, syntax } } = collection[0]
  assert.equal(sentences.length, 20)
  assert.equal(syntax.length, 20)
  assert.equal(sentences.flatMap(sentence => sentence.chunks).length, 51)
  const body = passage.split('\n\n（注 1）')[0].replace('（中略）', '').replaceAll('\n', '')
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
  const items = readdirSync(dir).filter(file => file.endsWith('.json')).flatMap(file => {
    const exam = validateExam(JSON.parse(readFileSync(new URL(file, dir))), file.slice(0, -5))
    return exam.period === '2026-07' ? historicalJuly : exam.items
  })
  assert.deepEqual(inventory(historicalJuly), [20, 272, 881, 272, 80])
  assert.deepEqual(inventory(items), [40, 374, 1231, 374, 160])
  assert.equal(items.filter(item => resolvePedagogy(item)).length, 8)
  assert.equal(hash(sidecarBytes), approvedSidecars)
})

const mutations = [
  ['changed historical object', assertFrozenJuly, exam => { exam.items[0].question += '確認' }],
  ['changed approved object', assertFrozenJuly, exam => { exam.items[17].question += '確認' }],
  ['incorrect ordering', assertFrozenJuly, exam => { [exam.items[17], exam.items[18]] = [exam.items[18], exam.items[17]] }],
  ['duplicate ID', validateExam, exam => { exam.items[18].questionId = exam.items[17].questionId }],
  ['invalid evidence', validateExam, exam => { exam.items[17].analysis.questionAnalysis.evidence[0].quote = 'absent quote' }],
  ['invalid map reference', validateExam, exam => { exam.items[17].analysis.syntax[0].presentation.structureMap.edges[0].to = 'missing-node' }],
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
