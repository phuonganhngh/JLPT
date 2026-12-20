import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { answerResult, errorLabels, moveReading, validateExam, visibleChunks } from '../src/dokkai-training-data.js'
import { edgePoints, renderStructureMap, structureMapWidth } from '../src/dokkai-structure-map.js'

const readExam = period => readFileSync(new URL(`../data/dokkai-training/v1/exams/${period}.json`,import.meta.url))
const sha = value => createHash('sha256').update(value).digest('hex')
const batch = JSON.parse(readExam('2025-07'))
const q48 = '知を愛し求める人は、自らの無知に人一倍、敏感であるがゆえに、ふだんは意識しない日々の営みの細部にまで十分な意識を払います。そこで自分があたりまえに受け入れていたことを見つけ出し、それは本当にあたりまえなのかと疑おうとするのです。\n\nこのような仕方で「問い」を発し、あたりまえの根拠を吟味する経験を積み重ねると、一見すると透明に見える日常世界にもじつはさまざまな問題が隠れている、と感知できるようになります。'
// Canonical source fields, reconciled with p011–p014. Analytics are excluded.
const sourceChecksums = [
  'ff0fd36f03b51fdd6e0100cab7c107fa508aeee8539040f04d57c9c81282a516',
  '2dac50949718441bd4f82c4e9f8467e337b7a7d6c5e64e5ebd3ace2dde79c1f9',
  '2e4e463ef725225b8e1c4dccc1eb3c2d046fbf625ac19b2046a55c0d4e8c7254',
  '6c5778e12d9e367366ad9a6be5af3e71370192020b959574ec1a0ec3b76e2274',
]

test('Batch 03 validates against V1.0 and preserves the reconciled four-passage source', () => {
  assert.equal(validateExam(batch, '2025-07'),batch)
  assert.deepEqual(batch.source,{
    checkpoint:'ec4bd2446bb7340d1ca71cf073be280f6f3f25f5',
    path:'data/n1-exam-master/exams/2025-07/mondai-08.json',
  })
  assert.equal(batch.category,'短文')
  assert.equal(batch.items.length,4)
  assert.deepEqual(batch.items.map(item => item.questionId),[45,46,47,48].map(n=>`n1-2025-07-q${n}`))
  assert.deepEqual(batch.items.map(item => item.passageId),[1,2,3,4].map(n=>`n1-2025-07-s08-p0${n}`))
  assert.equal(batch.items.map(item => item.correctAnswer).join(''),'3134')
  assert.deepEqual(batch.items.map(item => item.analysis.sentences.length),[10,4,4,3])
  assert.equal(batch.items[3].passage,'(4) '+q48)
  assert.match(batch.items[0].sourceNotes[1],/\(1\)から\(5\)/)
  for (const [index,item] of batch.items.entries()) {
    const { passage, question, options, sourceNotes, source } = item
    assert.equal(item.analysis.status,'complete')
    assert.deepEqual(source.pages,[index+11])
    assert.deepEqual(source.answerPages,[31])
    assert.deepEqual(options.map(option=>option.id),['1','2','3','4'])
    assert.equal(sha(JSON.stringify({passage,question,options,sourceNotes,source})),sourceChecksums[index])
  }
})

test('all Batch 03 reveal steps preserve sentence order and remain within bounds', () => {
  for (const item of batch.items) {
    const sentences = item.analysis.sentences
    const body = item.passage.replace(/^\(\d\) /,'').replaceAll('\n\n','')
    assert.equal(sentences.map(sentence=>sentence.text).join(''),body)
    let state = {sentence:0,chunks:1}
    assert.deepEqual(moveReading(sentences,state,'previous-sentence'),state)
    for (const [index,sentence] of sentences.entries()) {
      assert.deepEqual(state,{sentence:index,chunks:1})
      assert(sentence.chunks.every(chunk=>chunk.text.trim() && chunk.meaning.trim() && chunk.cumulativeMeaning.trim()))
      assert.equal(sentence.chunks.map(chunk=>chunk.text).join(''),sentence.text)
      assert.deepEqual(moveReading(sentences,state,'previous'),state)
      for (let k=1;k<=sentence.chunks.length;k++) {
        assert.equal(state.chunks,k)
        assert.deepEqual(visibleChunks(sentence,state.chunks),sentence.chunks.slice(0,k))
        state=moveReading(sentences,state,'next')
      }
      assert.equal(state.chunks,sentence.chunks.length)
      assert.equal(moveReading(sentences,state,'previous').chunks,Math.max(1,sentence.chunks.length-1))
      assert.equal(moveReading(sentences,state,'restart').chunks,1)
      assert.deepEqual(moveReading(sentences,state,'sentence',0),{sentence:0,chunks:1})
      state=moveReading(sentences,state,'next-sentence')
    }
    assert.deepEqual(moveReading(sentences,state,'next-sentence'),state)
  }
})

test('all 21 maps have valid geometry, references and renderable Japanese skeletons', () => {
  let count=0
  for (const {analysis} of batch.items) {
    assert.equal(analysis.syntax.length,analysis.sentences.length)
    for (const [i,entry] of analysis.syntax.entries()) {
      assert.equal(entry.sentence,i+1)
      const { skeleton, components, structureMap:map } = entry.presentation
      assert.match(skeleton,/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u)
      const nodes=new Map(map.nodes.map(node=>[node.id,node]))
      assert.equal(nodes.size,map.nodes.length)
      assert.equal(new Set(components.map(component=>component.id)).size,components.length)
      assert.deepEqual([...nodes.keys()],components.map(component=>component.id))
      assert(map.edges.some(edge=>edge.kind!=='sequence'))
      for (const n of nodes.values()) {
        assert(n.x>=0 && n.y>=0 && n.x+n.width<=structureMapWidth && n.y+n.height<=map.height)
      }
      for (const edge of map.edges) {
        assert(nodes.has(edge.from)&&nodes.has(edge.to))
        assert(edgePoints(edge,nodes).every(p=>p.x>=0 && p.x<=structureMapWidth && p.y>=0 && p.y<=map.height))
      }
      assert.match(renderStructureMap(map),/<desc id="dt-map-description">/)
      count++
    }
  }
  assert.equal(count,21)
  const invalid=structuredClone(batch)
  invalid.items[0].analysis.syntax[0].presentation.structureMap.edges[0].to='missing'
  assert.throws(()=>validateExam(invalid),/references/)
})

test('all option analyses use exact evidence and keep the official answer gated', () => {
  for (const item of batch.items) {
    const {analysis,correctAnswer}=item
    assert.deepEqual(analysis.questionAnalysis.options.map(o=>o.id),item.options.map(o=>o.id))
    assert(analysis.questionAnalysis.evidence.length>=2)
    assert(analysis.questionAnalysis.evidence.every(e=>item.passage.includes(e.quote)))
    for (const option of analysis.questionAnalysis.options) {
      assert(option.explanation.trim())
      if (option.id!==correctAnswer) assert(option.errorCodes.length>0)
      assert(option.errorCodes.every(code=>Object.hasOwn(errorLabels,code)))
    }
    assert.equal(answerResult(item,correctAnswer,false),null)
    assert.deepEqual(answerResult(item,correctAnswer,true),{correct:true,answer:correctAnswer})
    assert.equal(analysis.discourse.roles.length,analysis.sentences.length)
    assert(analysis.review.vocabulary.length && analysis.review.grammar.length && analysis.review.checklist.length)
  }
})

test('production short-passage baseline remains exact and the three batches reconcile', () => {
  const periods = ['2026-07','2025-12']
  const hashes = [
    '74c1ed532170fea7aa86e66648b4446bb4d5775bc7739c1b52cd394a64acfb8d',
    '8f566113e7e73d6ecc5a2d135165f33feb1fd65767f2098b391c77e26bec104f',
  ]
  const baseline = periods.flatMap((period,i)=>{
    const original=readExam(period)
    const exam=validateExam(JSON.parse(original),period)
    const approved=exam.items.filter(item=>item.number>=45 && item.number<=48)
    const baseline=period==='2026-07' ? JSON.stringify({...exam,items:approved},null,2)+'\n' : original
    assert.equal(sha(baseline),hashes[i])
    return approved
  })
  const counts = items => {
    const sentences=items.flatMap(item=>item.analysis.sentences)
    return [items.length,sentences.length,sentences.flatMap(s=>s.chunks).length,
      items.flatMap(item=>item.analysis.syntax).filter(entry=>entry.presentation).length,
      items.flatMap(item=>item.analysis.questionAnalysis.options).length]
  }
  assert.deepEqual(counts(baseline),[8,37,151,37,32])
  const newChunks=counts(batch.items)[2]
  assert.deepEqual(counts([...baseline,...batch.items]),[12,58,151+newChunks,58,48])
})
