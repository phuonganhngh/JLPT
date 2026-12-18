import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { answerResult, moveReading, validateExam, visibleChunks } from '../src/dokkai-training-data.js'
import { edgePoints, renderStructureMap } from '../src/dokkai-structure-map.js'

function exam(period) {
  return JSON.parse(readFileSync(new URL(`../data/dokkai-training/v1/exams/${period}.json`, import.meta.url)))
}

const boundaries = [
  ['我々は', 'ビジネスの中に', '主観や直観（注）を', '持ち込むことを', '良しとしません。'],
  ['ただ、', '全く状況が分からない中で', '延々と情報収集をしていては', '今のビジネスのスピードに', '対応できません。'],
  ['そこで', '頼りになるのが、', '直観であり、', '主観です。'],
  ['ただし、', 'これだけでは', 'ダメです。'],
  ['直観的に判断したら、', '必ず', '論理的な検証をして', '妥当性を確認してみる', '必要があります。'],
  ['あるいは', '主観的に判断したら、', '必ず、', 'さまざまな人の意見を聞いて、', '客観性を持たせる', '必要があります。'],
]

test('Q45 approved chunks reconstruct the six original sentences and the original passage', () => {
  const item = exam('2026-07').items[0]
  assert.equal(item.questionId, 'n1-2026-07-q45')
  assert.equal(item.correctAnswer, '4')
  const sentences = item.analysis.sentences
  assert.deepEqual(sentences.map(s => s.chunks.map(c => c.text)), boundaries)
  assert.deepEqual(sentences.map(s => s.chunks.map(c => c.text).join('')), sentences.map(s => s.text))
  const originalBody = item.passage.replace(/^\(1\)\s*/, '').split('\n\n（注')[0]
  assert.equal(sentences.map(s => s.text).join(''), originalBody)
})

test('optional syntax presentation validates alongside seven legacy analyses', () => {
  const items = ['2026-07','2025-12'].flatMap(period => validateExam(exam(period), period).items)
  assert.equal(items.length, 8)
  assert.equal(items.filter(item => item.analysis.status === 'complete').length, 8)
  assert.equal(items.slice(1).filter(item => item.analysis.syntax.some(entry => entry.presentation)).length, 0)
  const sentences = items.flatMap(item => item.analysis.sentences)
  assert.equal(sentences.length, 37)
  assert.equal(sentences.flatMap(s => s.chunks).length, 84)
  const q45 = exam('2026-07').items[0]
  const presentations = q45.analysis.syntax.map(s => s.presentation)
  assert.deepEqual(presentations.map(p => p.skeleton), [
    '我々は ～ことを 良しとしません。', '～していては、～に対応できません。', '頼りになるのが、Aであり、Bです。',
    'これだけでは ダメです。', '～たら、必ず ～してみる必要があります。', '～たら、必ず ～を聞いて、～を持たせる必要があります。',
  ])
  assert.deepEqual(presentations.map(p => p.components.length), [5, 5, 4, 4, 5, 6])
  for (const { structureMap } of presentations) {
    const nodes = new Map(structureMap.nodes.map(node => [node.id,node]))
    assert.equal(nodes.size,structureMap.nodes.length)
    const svg = renderStructureMap(structureMap)
    assert.match(svg, /<desc id="dt-map-description">/)
    for (const edge of structureMap.edges) {
      assert(nodes.has(edge.from) && nodes.has(edge.to))
      const points = edgePoints(edge,nodes)
      assert.equal(points.length, edge.via.length + 2)
    }
  }
  assert.deepEqual(presentations[2].structureMap.edges.filter(e => e.kind === 'parallel').map(e => e.to), ['intuition','subjectivity'])
  assert.equal(presentations[3].structureMap.edges[0].kind,'reference')
  for (const p of presentations.slice(4)) {
    assert(p.structureMap.edges.some(e => e.from === 'condition' && e.to === 'sequence' && e.kind === 'condition'))
    assert(p.structureMap.edges.some(e => e.from === 'must' && e.to === 'sequence' && e.kind === 'modality'))
  }
  const invalid = exam('2026-07')
  const map = invalid.items[0].analysis.syntax[0].presentation.structureMap
  map.nodes[1].id = map.nodes[0].id
  assert.throws(() => validateExam(invalid), /references/)
  const invalidEndpoint = exam('2026-07')
  invalidEndpoint.items[0].analysis.syntax[0].presentation.structureMap.edges[0].to = 'missing'
  assert.throws(() => validateExam(invalidEndpoint), /references/)
})

test('all 28 reading steps show only the revealed prefix and keep navigation within bounds', () => {
  const item = exam('2026-07').items[0]
  const sentences = item.analysis.sentences
  let state = { sentence: 0, chunks: 1 }
  assert.deepEqual(moveReading(sentences, state, 'previous'), state)
  assert.deepEqual(moveReading(sentences, state, 'previous-sentence'), state)
  for (const [i, sentence] of sentences.entries()) {
    assert.deepEqual(state, { sentence: i, chunks: 1 })
    for (let n = 1; n <= sentence.chunks.length; n++) {
      assert.equal(state.chunks,n)
      assert.deepEqual(visibleChunks(sentence,state.chunks).map(c=>c.text),boundaries[i].slice(0,n))
      state = moveReading(sentences,state,'next')
    }
    assert.equal(state.chunks,sentence.chunks.length)
    assert.equal(moveReading(sentences,state,'previous').chunks,sentence.chunks.length-1)
    assert.equal(moveReading(sentences,state,'restart').chunks,1)
    assert.equal(moveReading(sentences,state,'sentence',0).chunks,1)
    state = moveReading(sentences,state,'next-sentence')
  }
  assert.deepEqual(state,{sentence:5,chunks:6})
  assert.equal(answerResult(item,'4',false),null)
  assert.deepEqual(answerResult(item,'4',true),{correct:true,answer:'4'})
})
