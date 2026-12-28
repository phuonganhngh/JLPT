import test from 'node:test'
import assert from 'node:assert/strict'
import { dictionaryEvidence } from '../src/n3-audit-evidence.js'
const item={id:'v-n3-mimi-001',jp:'音',kana:'おと'}
test('exact dictionary evidence distinguishes course link and external reading',()=>{
  assert.deepEqual(dictionaryEvidence({entries:[{jp:'音',kana:'おん',refs:[{level:'N3',id:item.id}],senses:[{}]}]},item),{linked:true,externalExact:false,unavailable:false})
  assert.deepEqual(dictionaryEvidence({entries:[{jp:'音',kana:'おと',refs:[],senses:[{}]}]},item),{linked:false,externalExact:true,unavailable:false})
  assert.deepEqual(dictionaryEvidence({entries:[],unavailable:true},item),{linked:false,externalExact:false,unavailable:true})
})

test('audit URLs resolve static resources inside the deployed project directory', async () => {
  const { auditAssetURL } = await import('../src/n3-audit-evidence.js')
  const page = 'https://example.test/JLPT/index.html?n3-audit=1#library/n3'
  assert.equal(auditAssetURL('dictionary/manifest.json', './', page),
    'https://example.test/JLPT/dictionary/manifest.json')
  assert.equal(auditAssetURL('net-kanji/static/protected-library.js', './', page),
    'https://example.test/JLPT/net-kanji/static/protected-library.js')
  assert.equal(auditAssetURL('dictionary/manifest.json', '/JLPT/', page),
    'https://example.test/JLPT/dictionary/manifest.json')
})

test('N3 original and enriched vocabulary memories render in compact detail', async () => {
  const { n3VocabularyStudy } = await import('../src/n3-learning-content.js')
  const { vocabularyMemorySection } = await import('../src/vocabulary-memory-view.js')
  for (const item of [
    { id: 'v-n3-mimi-006', jp: '先輩', kana: 'せんぱい' },
    { id: 'v-n3-original-tsuki', jp: '月', kana: 'つき' },
  ]) {
    const memory = n3VocabularyStudy({ ...item, kind: 'vocabulary' }).memory
    const html = vocabularyMemorySection(memory, item.jp, [], { compact: true })
    assert.match(html, /memory-cue/)
    assert.match(html, /memory-collocation/)
  }
})
