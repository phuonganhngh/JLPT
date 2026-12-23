import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import test from 'node:test'
import july from '../data/dokkai-training/v1/exams/2026-07.json' with { type: 'json' }
import { evidenceForQuestion } from '../src/dokkai-evidence.js'
import { resolvePedagogy } from '../src/dokkai-pedagogy.js'
import { answerResult, moveReading, validateExam, visibleChunks } from '../src/dokkai-training-data.js'

const historicalJuly = july.items.slice(0,17)
const pair = historicalJuly.slice(15)
const frozen = [
  '24b3a01075ff993f02782a779e9b03f9600b8dbd5acbdc0516178ea9c19ddb91',
  'a68b743ac2cd3e155f5155846aad9b9521975a98739c71d3bacc44b2f2dac7bb',
]
const hash = item => createHash('sha256').update(JSON.stringify(item)).digest('hex')

test('統合理解 preserves exact approved objects, order, answers and source mapping', () => {
  validateExam(july, '2026-07')
  assert.deepEqual(historicalJuly.map(item => item.number), Array.from({ length: 17 }, (_, i) => 45+i))
  assert.equal(historicalJuly.map(item => item.correctAnswer).join(''), '42131234432122342')
  assert.deepEqual(pair.map(hash), frozen)
  for (const item of pair) {
    assert.equal(item.questionId, 'n1-2026-07-q'+item.number)
    assert.equal(item.passageId, 'n1-2026-07-s11-p01')
    const record = evidenceForQuestion(item.questionId)
    assert.equal(record.category, '統合理解')
    assert.equal(record.passageId, item.passageId)
    assert.match(record.sourcePath, /mondai-11\.json$/)
    assert(item.source.pages.every(page => record.sourcePages.includes(page)))
    assert.match(item.passage, /^A\n[\s\S]+\nB\n[\s\S]+（中略）/)
    assert.equal(resolvePedagogy(item), null)
    assert.equal(answerResult(item, item.correctAnswer, false), null)
    assert.deepEqual(answerResult(item, item.correctAnswer, true), { correct: true, answer: item.correctAnswer })
  }
})

test('the two questions share one analysis and render 39 prefixes and 16 maps', () => {
  const [a, b] = pair
  assert.equal(a.passage, b.passage)
  for (const key of ['sentences','syntax','discourse']) assert.deepEqual(a.analysis[key], b.analysis[key])
  assert.notDeepEqual(a.analysis.questionAnalysis, b.analysis.questionAnalysis)
  const { sentences, syntax } = a.analysis
  assert.equal(sentences.length, 16)
  assert.equal(syntax.length, 16)
  assert.equal(sentences.flatMap(sentence => sentence.chunks).length, 39)
  for (const [index, sentence] of sentences.entries()) {
    assert.equal(sentence.chunks.map(chunk => chunk.text).join(''), sentence.text)
    assert.equal(syntax[index].sentence, index+1)
    assert(syntax[index].presentation.structureMap.nodes.length)
    let state = { sentence: index, chunks: 1 }
    for (let count = 1; count <= sentence.chunks.length; count++) {
      assert.deepEqual(visibleChunks(sentence, state.chunks), sentence.chunks.slice(0,count))
      state = moveReading(sentences, state, 'next')
    }
    assert.equal(moveReading(sentences,state,'restart').chunks,1)
  }
})

test('integrated baseline inventory is exact and only the existing eight sidecars resolve', () => {
  const exams = new URL('../data/dokkai-training/v1/exams/',import.meta.url)
  const items = readdirSync(exams).filter(name => name.endsWith('.json')).flatMap(name => {
    const exam = validateExam(JSON.parse(readFileSync(new URL(name,exams))),name.slice(0,-5))
    return exam.period === '2026-07' ? historicalJuly : exam.items
  })
  const units = items.flatMap(item => item.analysis.sentences)
  const maps = items.flatMap(item => item.analysis.syntax).filter(unit => unit.presentation?.structureMap)
  assert.deepEqual([items.length,units.length,units.flatMap(unit => unit.chunks).length,maps.length,
    items.flatMap(item => item.analysis.questionAnalysis.options).length,items.filter(item => resolvePedagogy(item)).length],
    [37,314,1078,314,148,8])
})

test('runtime rejects duplicate IDs, bad syntax references and invalid evidence', () => {
  for (const damage of [
    exam => { exam.items[16].questionId = exam.items[15].questionId },
    exam => { exam.items[15].analysis.syntax[0].presentation.structureMap.edges[0].to = 'missing-node' },
    exam => { exam.items[15].analysis.questionAnalysis.evidence[0].quote = 'missing quote' },
  ]) {
    const malformed = structuredClone(july)
    damage(malformed)
    assert.throws(() => validateExam(malformed,'2026-07'))
  }
})
