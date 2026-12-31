import test from 'node:test'
import assert from 'node:assert/strict'
import { catalogs } from '../src/curriculum.js'
import { groupEquivalentSuru } from '../src/suru-equivalents.js'
import { n1SuruPairs } from '../src/n1-suru-pairs.js'
import { enrichReviewedN1Vocabulary, reviewedN1Domains } from '../src/n1-reviewed-vocabulary.js'

test('101 reviewed redirects, retain both IDs and source records, no storage mutation',()=>{
  assert.equal(n1SuruPairs.length,101)
  assert.equal(new Set(n1SuruPairs.flat()).size,202)
  const [nounId,verbId]=n1SuruPairs.find(([id])=>id==='v-n1pdf-7e6eaf828fe97e0698b5')
  const noun={id:nounId,kind:'vocabulary',jp:'ぺこぺこ',kana:'ぺこぺこ',vi:'test noun',sources:[{source:'A'}]}
  const verb={id:verbId,kind:'vocabulary',jp:'ぺこぺこする',kana:'ぺこぺこする',vi:'test verb',sources:[{source:'B'}]}
  const map=new Map([[nounId,noun],[verbId,verb]])
  const before=structuredClone([noun,verb])
  groupEquivalentSuru(map)
  assert.deepEqual([noun,verb],before)
  assert.equal(map.size,2)
  assert.equal(map.get(verbId).replacedBy,nounId)
  assert.equal(map.get(nounId).suruId,verbId)
  assert.match(map.get(nounId).vi,/đói meo/)
  assert.deepEqual(map.get(nounId).sources,[{source:'A'},{source:'B'}])
  assert.ok(map.get(nounId).examples[0].jp)
  assert.equal(map.get(nounId).collocations.length,2)
  const after=structuredClone([...map])
  groupEquivalentSuru(map)
  assert.deepEqual([...map],after)
})
test('ID-specific corrections are N1-only, preserve old source and are idempotent',()=>{
  const input={id:'v-n1pdf-039208b5eab5b395d85b',kind:'vocabulary',jp:'曲解',kana:'きょっかい',vi:'test source',sources:[{source:'A'}]}
  const original=structuredClone(input)
  const out=enrichReviewedN1Vocabulary(input)
  assert.equal(out.vi,'diễn giải sai lệch, bóp méo ý nghĩa')
  assert.deepEqual(out.sources,input.sources)
  assert.deepEqual(input,original)
  assert.deepEqual(enrichReviewedN1Vocabulary(out),out)
  assert.equal(enrichReviewedN1Vocabulary({...input,kana:'別'}).vi,'test source')
  assert.equal(catalogs({packs:{n2:{level:'N2',items:[input]}}},'N2')[0].vi,'test source')
  const company={id:'v-n1pdf-08122043de8c870beb52',kind:'vocabulary',jp:'本社',kana:'ほんしゃ'}
  assert.ok(reviewedN1Domains(company).includes('Kinh doanh'))
  assert.deepEqual(reviewedN1Domains({...company,id:'v-other'}),[])
})
