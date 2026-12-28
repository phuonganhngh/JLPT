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
    assert.equal(n.choices[n.answer],n.examples[0][1])
    assert.ok(n.question.includes('（　）'))
  }
  assert.deepEqual(library.vocabulary.map(n=>n.id), ['523','525','534','546','550','813'].map(n=>'v-n3-mimi-'+n))
  for (const n of library.vocabulary) {
    assert.ok(n.jp && n.kana && n.en)
    assert.ok(n.example.every(Boolean))
    assert.ok(n.usage.every(e=>e.every(Boolean)))
  }
})
