import test from 'node:test'
import assert from 'node:assert/strict'
import library from '../src/n3-library-enrichment.json' with { type: 'json' }

test('N3 library enrichment covers exactly the Revision 26 audit targets', () => {
  const excluded = new Set([6,39,95,98,101,102,108,109,110,111])
  const expected = Array.from({length:111}, (_,i)=>i+1).filter(n=>!excluded.has(n)).map(n=>'g-n3-riki-'+String(n).padStart(3,'0'))
  assert.deepEqual(library.grammar.map(n=>n.id), expected)
  for (const n of library.grammar) {
    assert.ok(n.connection && n.tip && n.explanation)
    assert.ok(n.examples.length)
    assert.ok(n.examples.every(e=>e.length===4 && e.every(Boolean)))
    assert.equal(new Set(n.choices).size,n.choices.length)
    assert.ok(n.choices[n.answer])
    assert.ok(n.production?.answer)
    assert.ok(n.production.question.includes('（　）'))
    assert.notEqual(n.question,n.production.question)
    for (const [a,b,c] of n.examples) {
      assert.notEqual(n.question.replace('（　）',n.choices[n.answer]),a+b+c)
      assert.notEqual(n.production.question.replace('（　）',n.production.answer),a+b+c)
    }
    assert.ok(n.question.includes('（　）'))
  }
  assert.deepEqual(library.vocabulary.map(n=>n.id), ['523','525','534','546','550','813'].map(n=>'v-n3-mimi-'+n))
  for (const n of library.vocabulary) {
    assert.ok(n.jp && n.kana && n.en)
    assert.ok(n.example.every(Boolean))
    assert.ok(n.usage.every(e=>e.every(Boolean)))
  }
})

import { n3GrammarStudy, n3VocabularyStudy } from '../src/n3-learning-content.js'

test('library notes resolve for verified forms and reject mismatched forms', () => {
  for (const n of library.grammar) {
    const item = { id:n.id, kind:'grammar', jp:n.form }
    const note = n3GrammarStudy(item)
    assert.ok(note, n.id)
    assert.equal(note.question,n.question,n.id)
    assert.equal(n3GrammarStudy({...item,jp:'unrelated-form'}),undefined,n.id)
  }
  for (const n of library.vocabulary) {
    const item = {id:n.id,kind:'vocabulary',jp:n.jp,kana:n.kana}
    assert.deepEqual(n3VocabularyStudy(item)?.example,n.example,n.id)
    assert.equal(n3VocabularyStudy({...item,kana:'unrelated-reading'}),undefined,n.id)
  }
})

import { acceptsGrammarProduction, grammarMemory } from '../src/grammar-memory.js'
import { readFileSync } from 'node:fs'

test('library grammar renders its independent production prompt and grades authored answers', () => {
  const views = readFileSync(new URL('../src/views.js', import.meta.url), 'utf8')
  assert.ok(views.includes('escape(memory.production?.question ?? memory.question)'))
  for (const { id, form, production } of library.grammar) {
    const memory = grammarMemory({ id, jp: form, kind: 'grammar' }, 'N3')
    assert.deepEqual(memory.production, production, id)
    assert.ok(acceptsGrammarProduction(memory, ` ${production.answer}。 `), id)
    for (const variant of production.acceptedAnswers ?? []) {
      assert.ok(acceptsGrammarProduction(memory, variant), id)
    }
    assert.equal(acceptsGrammarProduction(memory, 'これは対象外'), false, id)
  }
})
