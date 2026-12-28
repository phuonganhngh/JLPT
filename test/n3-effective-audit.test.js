import test from 'node:test'
import assert from 'node:assert/strict'
import { dictionaryEvidence } from '../src/n3-effective-audit.js'
const item={id:'v-n3-mimi-001',jp:'音',kana:'おと'}
test('exact dictionary evidence distinguishes course link and external reading',()=>{
  assert.deepEqual(dictionaryEvidence({entries:[{jp:'音',kana:'おん',refs:[{level:'N3',id:item.id}],senses:[{}]}]},item),{linked:true,externalExact:false,unavailable:false})
  assert.deepEqual(dictionaryEvidence({entries:[{jp:'音',kana:'おと',refs:[],senses:[{}]}]},item),{linked:false,externalExact:true,unavailable:false})
  assert.deepEqual(dictionaryEvidence({entries:[],unavailable:true},item),{linked:false,externalExact:false,unavailable:true})
})
