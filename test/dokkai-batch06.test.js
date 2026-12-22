import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { answerResult, errorLabels, moveReading, validateExam, visibleChunks } from '../src/dokkai-training-data.js'
import { resolvePedagogy } from '../src/dokkai-pedagogy.js'
import { edgePoints, renderStructureMap, structureMapWidth } from '../src/dokkai-structure-map.js'

const readExam = period => readFileSync(new URL(`../data/dokkai-training/v1/exams/${period}.json`,import.meta.url))
const sha = value => createHash('sha256').update(value).digest('hex')
const batch = JSON.parse(readExam('2023-12'))
const normalize = text => text.replace(/\s+/gu,'')
test('Batch 06 matches the verified source-level question and option inventory', () => {
  assert.equal(validateExam(batch,'2023-12'),batch)
  assert.deepEqual(batch.source,{
    checkpoint:'ec4bd2446bb7340d1ca71cf073be280f6f3f25f5',
    path:'data/n1-exam-master/exams/2023-12/mondai-08.json',
  })
  assert.equal(batch.category,'短文')
  assert.deepEqual(batch.items.map(item=>item.questionId),[45,46,47,48].map(n=>`n1-2023-12-q${n}`))
  assert.equal(batch.items.map(item=>item.correctAnswer).join(''),'2412')
  assert.deepEqual(batch.items.map(item=>item.analysis.sentences.length),[6,8,5,5])
  const optionHashes=[
    '10ff7c8f3a6ca641c16659ce3106ee4b45d61b392d23db93eec322dfaa882a79',
    '2286b7524665b3a5240df4b42616b55ea802a0ae27746b4dad9194ad0b869ed9',
    '784a05e0d5b1ae1d78bda7fbd14aa34240afc8752f7aa613059237152e372d16',
    'c6fbbc557fa6146d3a9b3bf82954f5c6d800a2e38e7862e3e34cb15d059aba27'
  ]
  for (const [i,item] of batch.items.entries()) {
    assert.equal(item.analysis.status,'complete')
    assert.deepEqual(item.source.pages,[11+i])
    assert.deepEqual(item.source.answerPages,[28])
    assert.equal(sha(JSON.stringify([item.question,item.options.map(o=>[o.id,o.text])])),optionHashes[i])
  }
  const [q45,q46,q47,q48]=batch.items
  assert(q45.passage.includes('金槌'))
  assert(!q45.passage.includes('かなづち'))
  assert.match(q46.passage,/宛て先[^\n]+\n件\s*名[^\n]+\n日\s*時[^\n]+/u)
  assert.match(q46.passage,/安原\s+正一様\n\n/u)
  assert.match(q46.passage,/\nLM\s*電気大木店\n担当/u)
  assert(q47.passage.includes('万人受け'))
  assert.match(q48.passage,/露にする/u)
  assert(q48.analysis.review.vocabulary.some(entry=>entry.term==='露' || entry.term.startsWith('露に')))
  const corrections=readFileSync(new URL('../docs/dokkai-training/source-corrections.md',import.meta.url),'utf8')
  for(let n=1;n<=6;n++) assert(corrections.includes(`B06-S0${n}`))
})

test('all Batch 06 reveal steps preserve sentence order and remain within bounds', () => {
  for (const item of batch.items) {
    const sentences = item.analysis.sentences
    const lines=item.passage.split('\n').filter(line=>!/^\s*$|^\(\d\)$|^[（(]注|^宛て先|^件\s*名|^日\s*時|^安原\s+正一様$|^LM\s*電気大木店$|^担当/.test(line.trim()))
    assert.equal(normalize(sentences.map(sentence=>sentence.text).join('')),normalize(lines.join('')))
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

test('all 24 maps have valid geometry, references and renderable Japanese skeletons', () => {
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
      assert(map.edges.length>0)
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
  assert.equal(count,24)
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

test('Batch 06 extends the protected twenty short lessons without academic changes', () => {
  assert.equal(sha(readExam('2023-12')),'6e266de11bbaeafcc30a3f140386cd02f6de6855c95d0807642e449db87fa302','Academically locked Batch 06 exam bytes')
  const baseline=[
    ['2026-07','74c1ed532170fea7aa86e66648b4446bb4d5775bc7739c1b52cd394a64acfb8d'],
    ['2025-12','8f566113e7e73d6ecc5a2d135165f33feb1fd65767f2098b391c77e26bec104f'],
    ['2025-07','f9a570d0b37b4ca956a49a01ec38adf6c211ebd87e5b26b6d3aa2d9128cd4e54'],
    ['2024-12','d01f3e55bedfc03f59b87ac95e0f475ac8dbd5ccda5e2a38d8e13920877ad038'],
    ['2024-07','5fc313dd0ca63712be191341be2611d48e61e57406ebd1b2fd0e9aed00b01e1a']
  ].flatMap(([period,hash])=>{
    const bytes=readExam(period)
    const exam=validateExam(JSON.parse(bytes),period)
    if (period!=='2026-07') {
      assert.equal(sha(bytes),hash)
      return exam.items
    }
    const items=exam.items.filter(item=>item.number>=45 && item.number<=48)
    assert.deepEqual(items.map(item=>item.questionId),[45,46,47,48].map(n=>`n1-2026-07-q${n}`))
    assert.equal(sha(JSON.stringify({...exam,items},null,2)+'\n'),hash)
    return items
  })
  const counts=items=>{
    const units=items.flatMap(item=>item.analysis.sentences)
    return [items.length,units.length,units.flatMap(unit=>unit.chunks).length,
      items.flatMap(item=>item.analysis.syntax).filter(entry=>entry.presentation).length,
      items.flatMap(item=>item.analysis.questionAnalysis.options).length]
  }
  assert.deepEqual(counts(baseline),[20,99,350,99,80])
  assert.equal(baseline.filter(item=>resolvePedagogy(item)!==null).length,8)
  assert.deepEqual(counts([...baseline,...batch.items]),[24,123,350+counts(batch.items)[2],123,96])
})
