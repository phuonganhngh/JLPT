import test from 'node:test'
import assert from 'node:assert/strict'
import { framework, validateRegistry } from '../src/dokkai-framework.js'
import evidence from '../data/dokkai-training/evidence/2026-07.json' with { type: 'json' }
test('locked registry and source metadata',()=>{
 assert.equal(framework.layers.flatMap(l=>l.units).length,45)
 assert.equal(evidence.items.length,22)
 assert.deepEqual(evidence.items.map(q=>q.questionId),Array.from({length:22},(_,i)=>'n1-2026-07-q'+(45+i)))
 assert.equal(evidence.items.filter(q=>q.nagareStatus==='not_applicable').length,2)
 const bad=structuredClone(framework);bad.layers[0].units[0].definitionVi='';assert.throws(()=>validateRegistry(bad))
})
