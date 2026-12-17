import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { renderExplanation, answerExplanation, bindExplanationControls } from '../src/choukai-explanation.js'
const entries=JSON.parse(readFileSync(new URL('../src/choukai-explanations.json',import.meta.url),'utf8'))
test('all reviewed explanation entries render answer, evidence and practice',()=>{
  assert.ok(entries.length>=33)
  for(const x of entries){
    const html=renderExplanation(x)
    for(const marker of ['ce-answer-card','ce-logic','ce-practice','data-ce-input','data-ce-action="check"','data-ce-action="hint"','data-ce-action="reveal"'])assert.ok(html.includes(marker),x.questionId+' '+marker)
    if(x.grammar.length>1)assert.ok(html.includes('role="tablist"'))
    else assert.ok(!html.includes('role="tablist"'))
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
