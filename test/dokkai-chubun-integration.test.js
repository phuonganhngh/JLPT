import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import test from 'node:test'
import july from '../data/dokkai-training/v1/exams/2026-07.json' with {type:'json'}
import december from '../data/dokkai-training/v1/exams/2025-12.json' with {type:'json'}
import summer2025 from '../data/dokkai-training/v1/exams/2025-07.json' with {type:'json'}
import winter2024 from '../data/dokkai-training/v1/exams/2024-12.json' with {type:'json'}
import summer2024 from '../data/dokkai-training/v1/exams/2024-07.json' with {type:'json'}
import issues from '../data/dokkai-training/quality/issue-register.json' with {type:'json'}
import { evidenceForQuestion } from '../src/dokkai-evidence.js'
import { answerResult, errorLabels, moveReading, validateExam, visibleChunks } from '../src/dokkai-training-data.js'
import { resolvePedagogy } from '../src/dokkai-pedagogy.js'
import { edgePoints, structureMapWidth } from '../src/dokkai-structure-map.js'

const hash = object => createHash('sha256').update(JSON.stringify(object)).digest('hex')
const acceptedHashes = [
  "ac8f8270259d1400048dda92be83e6f57fe7338042719a98a7fb7e1f395482c0",
  "cbcca4a3bddb262e037731a62a086a617fd8713dcac7f2007cb8879506984d5d",
  "485257cc66be5609ac442d65a733e78832230d5eb8c05f9375d7264f975ecd15",
  "8c59706726822d25144ccb0ac77fbdc7d2ab12f16945788d3f11bc7b895defb2",
  "5297da953e76ec28ad6d086f54abe2f4c9726bf20b0b41904eea0ed5132b6eb5",
  "35efcfce8b9bb25583ec0c9e29887175d964cd66cb82785e57b16ecbe79aca41",
  "964f91aa530b3a9054e6c63aaa62679f5665d3df882a8eee10692c9b1640d3d1",
  "65bdee4041f2cb4cb65d16321290ad896b259a562f685fb3be13ae2179a57752",
  "1f0a8113848d1a82fb03097b1e1a1c998e84730164359e7e92f2bd3aacf591cd",
  "3453de5c552d772794949e2bbdc30f864210649d201c3e6bfd52692be95074fd",
  "4cd3808fc846455a69c49d567430f891cd794b375a2f872b0f19ed2f01793b9b",
  "258604acff16b90440c2181ec7c2e9ea3eaee04555044e94bf83830cb1d50f44",
  "40f5dae3f461e09f1f917a144ab85c8edd198286acf4af081575dd3d3bf20149",
  "8bc52abc9f4a36c6ada9863f39b2c231f49daae1fa8ed7981f01457d1a439a82",
  "66fb0fcd76027cc7dcee6839e83cf53e096b2176b4cbd74ac1786dceda694b8a",
  "eb9638268ab5839f3464c65410202e5754db16d022ffee44ffc86c9eda22ff42"
]
const historicalJuly = july.items.filter(item => item.number >= 45 && item.number <= 56)
const chubun = historicalJuly.slice(4)
const normalize = text => text.replace(/\s/gu,'')

test('integrated July preserves approved full objects, ordering, categories and provenance', () => {
  assert.equal(validateExam(july,'2026-07'),july)
  assert.equal(july.category,'短文')
  assert.match(july.source.path,/mondai-08\.json$/)
  assert.deepEqual(historicalJuly.map(i=>i.number),Array.from({length:12},(_,i)=>45+i))
  assert.equal(historicalJuly.map(i=>i.correctAnswer).join(''),'421312344321')
  assert.deepEqual([...historicalJuly,...december.items].map(hash),acceptedHashes)
  for (const item of historicalJuly) {
    assert.equal(item.questionId,`n1-2026-07-q${item.number}`)
    const row = evidenceForQuestion(item.questionId)
    assert.equal(row.passageId,item.passageId)
    assert.equal(row.category,item.number<49?'短文':'中文')
    assert.match(row.sourcePath,item.number<49?/mondai-08\.json$/:/mondai-09\.json$/)
    assert(item.source.pages.every(page=>row.sourcePages.includes(page)))
  }
})

test('all chubun instances reconstruct and retain valid syntax and evidence', () => {
  const unique = new Map()
  let units=0
  let chunks=0
  for (const item of chubun) {
    const {sentences,syntax,questionAnalysis} = item.analysis
    const body = item.passage.replace(/^\(\d+\)\s*/,'').split('\n\n（注')[0]
    assert.equal(normalize(sentences.map(s=>s.text).join('')),normalize(body))
    let count=0
    assert.equal(sentences.length,syntax.length)
    for (const [i,sentence] of sentences.entries()) {
      assert.equal(normalize(sentence.chunks.map(c=>c.text).join('')),normalize(sentence.text))
      assert.equal(syntax[i].sentence,i+1)
      const map=syntax[i].presentation.structureMap
      const nodes=new Map(map.nodes.map(node=>[node.id,node]))
      assert.equal(nodes.size,map.nodes.length)
      for (const node of nodes.values()) {
        assert(node.x>=0 && node.y>=0 && node.x+node.width<=structureMapWidth && node.y+node.height<=map.height)
      }
      for (const edge of map.edges) {
        assert(nodes.has(edge.from) && nodes.has(edge.to))
        assert(edgePoints(edge,nodes).every(p=>p.x>=0 && p.x<=structureMapWidth && p.y>=0 && p.y<=map.height))
      }
      let state={sentence:i,chunks:1}
      for (let k=1;k<=sentence.chunks.length;k++) {
        assert.deepEqual(visibleChunks(sentence,state.chunks),sentence.chunks.slice(0,k))
        state=moveReading(sentences,state,'next')
      }
      assert.equal(moveReading(sentences,state,'restart').chunks,1)
      count+=sentence.chunks.length
    }
    assert(questionAnalysis.evidence.every(entry=>item.passage.includes(entry.quote)))
    assert(questionAnalysis.options.every(option=>option.errorCodes.every(code=>Object.hasOwn(errorLabels,code))))
    units+=sentences.length
    chunks+=count
    const previous=unique.get(item.passageId)
    if (previous) assert.deepEqual([sentences,syntax],previous)
    else unique.set(item.passageId,[sentences,syntax])
  }
  assert.equal(unique.size,4)
  assert.equal(units,96)
  assert.equal(chunks,348)
  assert.equal([...unique.values()].reduce((n,[units])=>n+units.length,0),48)
  assert.equal([...unique.values()].reduce((n,[units])=>n+units.reduce((k,s)=>k+s.chunks.length,0),0),174)
})

test('chubun falls back without sidecars and preserves source issues and mapping scopes', () => {
  assert([...july.items.slice(0,4),...december.items].every(item=>resolvePedagogy(item)))
  for (const item of chubun) {
    assert.equal(resolvePedagogy(item),null)
    assert.equal(answerResult(item,item.correctAnswer,false),null)
    assert.equal(answerResult(item,item.correctAnswer,true).correct,true)
  }
  for (const [q,id,scope] of [[54,'L3.04','local'],[55,'L3.04','local'],[56,'L3.03','passage']]) {
    assert(evidenceForQuestion(`n1-2026-07-q${q}`).targets.some(t=>t.targetType==='nagare' && t.targetId===id && t.scope===scope))
  }
  assert.deepEqual(evidenceForQuestion('n1-2026-07-q56').distractors.find(t=>t.optionId==='2'),{optionId:'2',targetId:null,status:'pending'})
  assert.deepEqual(issues.items.filter(e=>/^DATA-0[1-6]$/.test(e.id)).map(e=>e.status),
    ['open','open','closed','open','open','verified'])
})

test('consolidated inventory distinguishes protected short passages, question instances and unique passages', () => {
  const historical = [...july.items.slice(0,4),...december.items,...summer2025.items,...winter2024.items]
  const short = [...historical,...summer2024.items]
  const all = [...short,...chubun]
  const readingCounts = items => [
    items.length,
    items.flatMap(item=>item.analysis.sentences).length,
    items.flatMap(item=>item.analysis.sentences).flatMap(sentence=>sentence.chunks).length,
    items.flatMap(item=>item.analysis.syntax).filter(entry=>entry.presentation?.structureMap).length
  ]
  const counts = items => [...readingCounts(items),items.flatMap(item=>item.analysis.questionAnalysis.options).length]
  const unique = items => [...new Map(items.map(item=>[item.passageId,item])).values()]
  assert.deepEqual(counts(historical),[16,80,287,80,64])
  assert.deepEqual(counts(short),[20,99,350,99,80])
  assert.deepEqual(counts(chubun),[8,96,348,96,32])
  assert.deepEqual(counts(all),[28,195,698,195,112])
  assert.deepEqual(readingCounts(unique(chubun)),[4,48,174,48])
  assert.deepEqual(readingCounts(unique(all)),[24,147,524,147])
})
