import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { explanationFor, answerExplanation, renderExplanation } from '../src/choukai-explanation.js'
const read = p => JSON.parse(readFileSync(new URL(p, import.meta.url),'utf8'))
const entries = read('../src/choukai-explanations.json')
const questions = read('../public/choukai/lessons.json').questions
test('all explanations match stable IDs and official keys',()=>{
  assert.equal(new Set(entries.map(x=>x.questionId)).size,entries.length)
  for(const x of entries) {
    const q=questions.find(q=>q.question_id===x.questionId)
    assert.equal(explanationFor(entries,q),x)
    assert.equal(x.optionAnalysis[x.correctAnswer.index-1].ja,x.correctAnswer.ja)
    assert.ok(x.keyEvidence.every(v=>v.ja.includes(v.highlight)))
  }
})
test('explanations gated until completed; reject mismatched key and draft',()=>{
  const q=questions.find(q=>q.question_id===entries[0].questionId)
  assert.equal(answerExplanation(entries,q,false),'')
  assert.match(answerExplanation(entries,q,true),/聴解解説/)
  assert.equal(explanationFor(entries,{...q,correct_answer:'99'}),null)
  assert.equal(explanationFor([{...entries[0],status:'draft'}],q),null)
  assert.match(answerExplanation([],q,true),/準備中/)
})
test('renderer escapes content and omits empty optional sections',()=>{
  const x={...entries[0],question:{ja:'<script>alert(1)</script>',vi:'test'},conversationFlow:[],grammar:[],vocabulary:[],spokenForms:[],comparisons:[],decisionMatrix:null}
  const html=renderExplanation(x)
  assert.ok(!html.includes('<script>'))
  assert.ok(!html.includes('話の流れ'))
  assert.ok(!html.includes('重要語彙・文法'))
  assert.ok(!html.includes('判断のポイント'))
})
