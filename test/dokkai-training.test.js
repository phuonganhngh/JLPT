import assert from 'node:assert/strict'
import test from 'node:test'
import fs from 'node:fs'
import { answerResult, errorLabels, validateExam, visibleChunks } from '../src/dokkai-training-data.js'

const load = period => JSON.parse(fs.readFileSync(new URL(`../data/dokkai-training/v1/exams/${period}.json`,import.meta.url)))
const makeAnalysis = item => ({
  status:'complete',
  sentences:[{text:'Fixture', chunks:['a','b'].map(text=>({
    text, meaning:'Fixture', grammarSignals:[], dependencies:[], prediction:[], updates:[],
    logicModality:[], cumulativeMeaning:'Fixture', reanalysis:[],
  }))}],
  syntax:[{sentence:1, structure:'Fixture', modifiers:[], dependencies:[], negationScope:[],
    conditions:[], contrast:[], logic:[], modality:[]}],
  discourse:{roles:['Fixture'], relationships:[], argument:['Fixture'], authorView:'Fixture',
    implications:[], map:[{from:'A',to:'B',relation:'Fixture'}]},
  questionAnalysis:{type:'Fixture', evidence:[{quote:item.passage.slice(0,8),note:'Fixture'}],
    options:item.options.map(({id}) => ({id,explanation:'Fixture',errorCodes:id===item.correctAnswer?[]:['E01','E03']})), errorCodes:[]},
  review:{vocabulary:[],grammar:[],summary:'Fixture',checklist:[{text:'Fixture',errorCodes:['E10']}]},
})

test('both batches validate against V1.0 and keep approved answers, original IDs and complete analyses', () => {
  for (const [period,key] of Object.entries({'2026-07':'4213','2025-12':'3124'})) {
    const exam=validateExam(load(period),period)
    assert.equal(exam.source.checkpoint,'ec4bd2446bb7340d1ca71cf073be280f6f3f25f5')
    assert.deepEqual(exam.items.map(q=>q.number),[45,46,47,48])
    assert.deepEqual(exam.items.map(q=>q.questionId),[45,46,47,48].map(n=>`n1-${period}-q${n}`))
    assert.equal(exam.items.map(q=>q.correctAnswer).join(''),key)
    for (const item of exam.items) {
      const { analysis } = item
      assert.equal(analysis.status, 'complete')
      const body = item.passage.replace(/^\(\d+\)\s*/, '').split('\n\n（注')[0].replaceAll('\n', '')
      assert.equal(analysis.sentences.map(sentence => sentence.text).join(''), body)
      assert.deepEqual(analysis.syntax.map(entry => entry.sentence), analysis.sentences.map((_, index) => index + 1))
      for (const sentence of analysis.sentences) {
        assert.equal(sentence.chunks.map(chunk => chunk.text).join(''), sentence.text)
      }
      assert(analysis.review.vocabulary.length && analysis.review.grammar.length)
    }
  }
})
test('corrected source uses normal text rather than extracted ruby or vertical ordering', () => {
  assert.match(load('2026-07').items[2].passage,/受け止めて/)
  const [,q46,q47,q48]=load('2025-12').items
  assert.doesNotMatch(q46.passage,/もろもろ/)
  assert.doesNotMatch(q47.passage,/こんけい|つら/)
  assert.match(q48.passage,/知性は個人の属性.*集団的にしか発動しない。/)
})
test('reveal requires explicit check and a current valid selection', () => {
  const [item]=load('2026-07').items
  assert.equal(answerResult(item,'4',false),null)
  assert.equal(answerResult(item,'',true),null)
  assert.deepEqual(answerResult(item,'4',true),{correct:true,answer:'4'})
  assert.deepEqual(answerResult(item,'1',true),{correct:false,answer:'4'})
})
test('content validation accepts complete payloads and rejects false readiness, bad evidence and wrong codes', () => {
  const exam=load('2026-07')
  const item=exam.items[0]
  assert.equal(Object.keys(errorLabels).length,10)
  assert.doesNotThrow(()=>validateExam({...exam,items:[{...item,analysis:{status:'missing'}}]}))
  assert.throws(()=>validateExam({...exam,items:[{...item,analysis:{status:'complete'}}]}))
  item.analysis=makeAnalysis(item)
  assert.equal(validateExam(exam),exam)
  assert.deepEqual(visibleChunks(item.analysis.sentences[0],1).map(x=>x.text),['a'])
  assert.deepEqual(visibleChunks(item.analysis.sentences[0],2).map(x=>x.text),['a','b'])
  const invalid=structuredClone(exam)
  invalid.items[0].analysis.questionAnalysis.evidence[0].quote='Absent'
  assert.throws(()=>validateExam(invalid))
  item.analysis.questionAnalysis.options[0].errorCodes=['E99']
  assert.throws(()=>validateExam(exam))
  assert.throws(()=>validateExam(load('2025-12'),'2026-07'))
})
