import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { answerResult, errorLabels, moveReading, validateExam, visibleChunks } from '../src/dokkai-training-data.js'
import { pedagogyState, resolvePedagogy } from '../src/dokkai-pedagogy.js'
import { edgePoints, renderStructureMap, structureMapWidth } from '../src/dokkai-structure-map.js'

const readExam = period => readFileSync(new URL(`../data/dokkai-training/v1/exams/${period}.json`,import.meta.url))
const sha = value => createHash('sha256').update(value).digest('hex')
const batch = JSON.parse(readExam('2024-12'))
const normalize = text => text.replace(/\s+/gu,'')
// Source fields reconciled against the locked Master and p011–p014.
const sourceChecksums = ["0dc01f2bbecba88e6af7bd2c73a867abcbadc66443a5fac0765572eb96653772","6f7d14603371fd1836f35207101e174735a9e7ed8f38c186aa5fe7649fbeb423","e1399bef0ac2a98dd0d791b2cabaa19665c695c696fc56ccf2fca61938d237fe","1d53613c11230b3d2cf596c7c1891338c9086455b114e4e9bf076ae92e90a691"]
test('Batch 04 validates against V1.0 and preserves the reconciled four-passage source', () => {
  assert.equal(validateExam(batch, '2024-12'),batch)
  assert.deepEqual(batch.source,{
    checkpoint:'ec4bd2446bb7340d1ca71cf073be280f6f3f25f5',
    path:'data/n1-exam-master/exams/2024-12/mondai-08.json',
  })
  assert.equal(batch.category,'短文')
  assert.equal(batch.items.length,4)
  assert.deepEqual(batch.items.map(item => item.questionId),[45,46,47,48].map(n=>`n1-2024-12-q${n}`))
  assert.deepEqual(batch.items.map(item => item.passageId),[1,2,3,4].map(n=>`n1-2024-12-s08-p0${n}`))
  assert.equal(batch.items.map(item => item.correctAnswer).join(''),'3412')
  assert.deepEqual(batch.items.map(item => item.analysis.sentences.length),[8,6,3,5])
  assert.match(batch.items[0].sourceNotes[1],/\(1\)から\(5\)/)
  for (const [index,item] of batch.items.entries()) {
    const { passage, question, options, sourceNotes, source } = item
    assert.equal(item.analysis.status,'complete')
    assert.deepEqual(source.pages,[index+11])
    assert.deepEqual(source.answerPages,[30])
    assert.deepEqual(options.map(option=>option.id),['1','2','3','4'])
    assert.equal(sha(JSON.stringify({passage,question,options,sourceNotes,source})),sourceChecksums[index])
  }
})

test('all Batch 04 reveal steps preserve sentence order and remain within bounds', () => {
  for (const item of batch.items) {
    const sentences = item.analysis.sentences
    const body = normalize(item.passage).slice(3)
    assert.equal(normalize(sentences.map(sentence=>sentence.text).join('')),body)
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

test('all 22 maps have valid geometry, references and renderable Japanese skeletons', () => {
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
      assert(components.every(component=>analysis.sentences[i].text.includes(component.text)))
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
  assert.equal(count,22)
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
    assert.equal(resolvePedagogy(item),null)
    assert.equal(analysis.discourse.roles.length,analysis.sentences.length)
    assert(analysis.review.vocabulary.length && analysis.review.grammar.length && analysis.review.checklist.length)
  }
})

test('production exams remain byte-identical and the four batches reconcile', () => {
  const periods = ['2026-07','2025-12','2025-07']
  const hashes = [
    '74c1ed532170fea7aa86e66648b4446bb4d5775bc7739c1b52cd394a64acfb8d',
    '8f566113e7e73d6ecc5a2d135165f33feb1fd65767f2098b391c77e26bec104f',
    'f9a570d0b37b4ca956a49a01ec38adf6c211ebd87e5b26b6d3aa2d9128cd4e54',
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
  assert.deepEqual(counts(baseline),[12,58,218,58,48])
  assert.equal(baseline.slice(-4).map(item=>item.correctAnswer).join(''),'3134')
  const newChunks=counts(batch.items)[2]
  assert.deepEqual(counts([...baseline,...batch.items]),[16,80,218+newChunks,80,64])
})

test('locked source decisions and independent quoted units are retained', () => {
  const [q45,q46,q47,q48] = batch.items
  assert.deepEqual(q45.analysis.sentences.slice(5,7).map(s=>s.text),[
    '「この問題については、OO さんが詳しい」',
    '「この問題なら、OO さんに聞けばわかる」',
  ])
  assert.equal(q46.analysis.sentences[2].text,
    'はじめに右手に冷たい水に、左手を熱いお湯に、同時につけます。')
  assert.match(q46.sourceNotes[0],/右手を冷たい水に/)
  assert.match(q47.analysis.syntax[1].presentation.scope.explanation,/không thừa nhận/)
  assert.equal(q48.passage.split('\n\n').length,4)
  assert.match(q48.analysis.sentences[1].text,/作曲家に訳家は演奏家に/)
  assert.match(q48.analysis.sentences[4].text,/意を汲み.*翻訳家＝演奏家、楽譜/)
  assert.doesNotMatch(q48.passage,/汲くみ/)
  assert(batch.items.every(item=>!item.source.images.some(path=>path.endsWith('p015.webp'))))
  const corrections = readFileSync(new URL('../docs/dokkai-training/source-corrections.md',import.meta.url),'utf8')
  for (const n of [1,2,3,4]) assert.match(corrections,new RegExp(`B04-S0${n}`))
})

test('new question work starts without prior protocol, answer, reveal or activity state', () => {
  const previous = pedagogyState()
  previous.protocol.add(0)
  previous.responses.set('initial',1)
  previous.revealed.add('0:1')
  for (const item of batch.items) {
    assert.equal(resolvePedagogy(item),null)
    const current = pedagogyState()
    assert.equal(current.protocol.size+current.responses.size+current.revealed.size,0)
    assert.equal(answerResult(item,item.correctAnswer,false),null)
  }
})
