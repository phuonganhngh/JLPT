import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { renderExplanation, answerExplanation, bindExplanationControls, correctOnlyExplanation } from '../src/choukai-explanation.js'
const entries=JSON.parse(readFileSync(new URL('../src/choukai-explanations.json',import.meta.url),'utf8'))
test('all reviewed explanation entries render answer, evidence and practice',()=>{
  assert.ok(entries.length>=33)
  for(const x of entries){
    const html=renderExplanation(x)
    for(const marker of ['ce-answer-card',x.mondai===4?'ce-m4-logic':'ce-logic','ce-practice','data-ce-input','data-ce-action="check"','data-ce-action="hint"','data-ce-action="reveal"'])assert.ok(html.includes(marker),x.questionId+' '+marker)
    assert.equal(html.includes('role="tablist" aria-label="重要文法"'),x.grammar.length>1,x.questionId+' grammar tabs')
    assert.equal(html.includes('role="tablist" aria-label="聴解解説"'),x.mondai===4,x.questionId+' review tabs')
    if(x.mondai===4){
      for(const marker of ['ce-m4-signal','ce-m4-response'])assert.ok(html.includes(marker),x.questionId+' '+marker)
      for(const label of ['解説','語彙','文法','コツ','練習'])assert.ok(html.includes('>'+label+'</button>'),x.questionId+' '+label)
    }
    if(x.decisionMatrix)assert.ok(html.includes('判断のポイント'))
  }
})
test('review stays hidden until completion',()=>assert.equal(answerExplanation(entries,{},false),''))
test('controls register delegated handlers with abort signal',()=>{
  const events=[]
  const signal=new AbortController().signal
  bindExplanationControls({addEventListener:(type,fn,opts)=>{assert.equal(typeof fn,'function');assert.equal(opts.signal,signal);events.push(type)}},signal)
  assert.deepEqual(events,['click','input','keydown'])
})

test('M4 correct-only review reuses evidence and tips without grading or distractors',()=>{
  for(const x of entries.filter(x=>x.mondai===4 && ['verified','reviewed'].includes(x.status))){
    const q={question_id:x.questionId,answer_verification_status:'verified',correct_answer:x.correctAnswer.index,options:x.optionAnalysis.map(o=>({id:o.index}))}
    const html=correctOnlyExplanation(entries,q)
    for(const marker of ['ce-m4-logic','ce-m4-response','聴解テクニック','最大の罠','応用ポイント'])assert.ok(html.includes(marker),x.questionId+' '+marker)
    for(const marker of ['選択肢の罠','ce-practice','ce-answer-card','重要文法','重要語彙'])assert.ok(!html.includes(marker),x.questionId+' '+marker)
  }
  assert.ok(correctOnlyExplanation(entries,{}).includes('準備中'))
})
