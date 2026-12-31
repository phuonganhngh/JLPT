import test from 'node:test'
import assert from 'node:assert/strict'
import { n1GrammarContext,n1GrammarMarkers,enrichN1ContextGrammar } from '../src/n1-grammar-context.js'
import { n1GrammarContent,enrichN1Grammar } from '../src/n1-grammar-content.js'
import { renderN1GrammarContext } from '../src/n1-grammar-context-view.js'
import { catalogs } from '../src/curriculum.js'
test('152 distinct grammar targets have original examples and exact self-check answers',()=>{
  const ids=[...Object.keys(n1GrammarContent),...Object.keys(n1GrammarContext)]
  assert.equal(ids.length,152)
  assert.equal(new Set(ids).size,152)
  assert.equal(Object.keys(n1GrammarMarkers).length,152)
  for(const id of ids){
    const item={id,kind:'grammar',vi:'test source',note:'test original',examples:[{jp:'元の例文。',vi:'Ví dụ gốc.'}],sources:[{location:'test'}]}
    const before=structuredClone(item), out=enrichN1ContextGrammar(enrichN1Grammar(item))
    assert.deepEqual(item,before)
    assert.deepEqual(out.sources,item.sources)
    assert.deepEqual(out.examples[0],item.examples[0])
    assert.ok(out.vi&&out.en&&out.note)
    assert.ok(out.contextExamples.every(x=>x.jp&&x.vi))
    assert.ok(out.contextPractice?.answer)
    assert.equal(out.contextPractice.prompt.replace('（　）',out.contextPractice.answer),out.contextPractice.jp)
    assert.deepEqual(enrichN1ContextGrammar(out),out)
    const html=renderN1GrammarContext(out,s=>String(s))
    assert.match(html,/data-n1-context-practice/)
    assert.match(html,/<details><summary/)
    assert.ok(html.includes(out.contextPractice.prompt))
  }
})
test('only N1 context changes; unrelated items remain unchanged',()=>{
  const id=Object.keys(n1GrammarContext)[0],item={id,kind:'grammar',jp:'test pattern',vi:'test meaning'}
  const data={packs:{n2:{level:'N2',items:[item]}}}
  assert.equal(catalogs(data,'N2')[0].vi,'test meaning')
  assert.equal(catalogs(data,'N2')[0].contextPractice,undefined)
  assert.equal(renderN1GrammarContext(item,String),'')
  assert.equal(enrichN1ContextGrammar({...item,id:'g-unrelated'}).vi,'test meaning')
})
