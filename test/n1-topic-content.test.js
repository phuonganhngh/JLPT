import test from 'node:test'
import assert from 'node:assert/strict'
import { n1TopicLessons, n1TopicUsage, enrichN1TopicVocabulary } from '../src/n1-topic-lessons.js'
import { additionalN1Domains } from '../src/n1-domain-terms.js'
import { catalogs, availableUnits, unitItems, grammarDetectionRules, domainMap } from '../src/curriculum.js'

test('five missing domains have original complete lesson structures',()=>{
  assert.equal(n1TopicLessons.length,5)
  assert.equal(new Set(n1TopicLessons.map(l=>l.id)).size,5)
  assert.equal(Object.keys(n1TopicUsage).length,39)
  for (const lesson of n1TopicLessons) {
    assert.equal(lesson.words.length,8)
    assert.equal(lesson.patterns.length,2)
    assert.ok(lesson.drill.options[lesson.drill.answer])
    assert.ok(lesson.patterns.includes(lesson.drill.target))
    assert.ok(lesson.practice.targets.every(w=>lesson.words.includes(w)||lesson.patterns.includes(w)))
    assert.deepEqual(new Set(lesson.journey.nodes.flatMap(n=>n.words)),new Set(lesson.words))
    for(const word of lesson.words){
      const content=n1TopicUsage[word]
      assert.ok(content.en&&content.example.every(Boolean))
      assert.ok(content.collocations.every(c=>c.jp&&c.vi))
      assert.ok(additionalN1Domains({kind:'vocabulary',jp:word}).length || domainMap.some(([,words])=>words.has(word)))
    }
  }
  assert.match('疲労が深刻になってからでは遅い。',grammarDetectionRules['〜てからでは'])
})

test('new lesson targets resolve and scope remains N1 only',()=>{
  const words=[...new Set(n1TopicLessons.flatMap(l=>l.words))]
  const patterns=[...new Set(n1TopicLessons.flatMap(l=>l.patterns))]
  const data={packs:{
    n1:{level:'N1',items:[...words.map((jp,i)=>({id:'v-test-'+i,kind:'vocabulary',jp,kana:jp})),
      ...patterns.map((jp,i)=>({id:'g-test-'+i,kind:'grammar',jp}))]},
    n2:{level:'N2',items:[{id:'v-n2-test',kind:'vocabulary',jp:'アクセス'}]},
    n3:{level:'N3',items:[{id:'v-n3-test',kind:'vocabulary',jp:'アクセス'}]},
  }}
  const active=catalogs(data,'N1').filter(i=>!i.replacedBy)
  const available=availableUnits(active,'N1')
  for (const unit of n1TopicLessons) {
    assert.ok(available.some(l=>l.id===unit.id))
    const resolved=unitItems(active,unit)
    assert.equal(resolved.words.length,8)
    assert.equal(resolved.grammar.length,2)
  }
  for(const level of ['N2','N3']){
    const item=catalogs(data,level)[0]
    assert.equal(item.en,'')
    assert.deepEqual(item.domains,[])
    assert.equal(item.examples,undefined)
  }
})

test('N1 topic enrichment preserves stored values, sources and examples',()=>{
  const input={id:'v-test',kind:'vocabulary',jp:'アクセス',en:'existing',
    examples:[{jp:'既存の例文。',vi:'Ví dụ gốc.'}],collocations:[{jp:'既存',vi:'Gốc'}],
    sources:[{location:'source'}]}
  const copy=structuredClone(input), out=enrichN1TopicVocabulary(input)
  assert.deepEqual(input,copy)
  assert.equal(out.id,input.id)
  assert.equal(out.en,'existing')
  assert.deepEqual(out.sources,input.sources)
  assert.deepEqual(out.examples[0],input.examples[0])
  assert.deepEqual(out.collocations[0],input.collocations[0])
  assert.deepEqual(enrichN1TopicVocabulary(out),out)
  assert.equal(enrichN1TopicVocabulary({...input,kind:'grammar'}).examples.length,1)
})
