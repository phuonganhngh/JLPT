import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { lookupDictionary, dictionarySelection, deinflect, createDictionarySupplement, createJMdict, mergeDictionaryResults } from '../src/shared-dictionary.js'
import { saveDictionaryCard, dueDictionaryCards, gradeDictionaryCard, emptyDictionaryDeck } from '../src/dictionary-deck.js'
import { dictionaryDetailLink, dictionaryRoute } from '../src/dictionary-ui.js'

const jp = (jp, kana, vi, id = jp) => ({ id, kind:'vocabulary',jp,kana,vi,pos:'名詞' })
const data = {
  N1:[jp('経費','けいひ','chi phí','n1-expense'), jp('共通','きょうつう','chung','n1-common'), jp('異義','いぎ','nghĩa khác','n1-homograph')],
  N3:[jp('先輩','せんぱい','người đi trước','n3-senior'), jp('共通','きょうつう','chung','n3-common'), jp('異義','いぎ','ý kiến trái chiều','n3-homograph')],
}
const jmdict = createJMdict('https://fixtures.invalid/', async url => {
  try {
    return new Response(await readFile(new URL('../public/dictionary/' + url.split('/').at(-1),import.meta.url)))
  } catch { return new Response(null,{status:404}) }
})

test('covers the 11 lookup cases against the pinned release and local course fixtures', async () => {
  const scenarios = [
    ['経費','exact',r=>r.entries.some(x=>x.refs.some(ref=>ref.level==='N1') && x.vi.length && x.senses.length)],
    ['先輩','exact',r=>r.entries.some(x=>x.refs.some(ref=>ref.level==='N3') && x.vi.length)],
    ['共通','exact',r=>r.entries.find(x=>x.refs.length===2)?.vi.length===1],
    ['猫','exact',r=>r.entries.some(x=>!x.refs.length && !x.vi.length && x.senses.some(s=>s.en.includes('cat')))],
    ['龘龘龘','empty',r=>r.entries.length===0],
    ['食べました','inflected',r=>r.entries.some(x=>x.jp==='食べる')],
    ['はし','exact',r=>['橋','箸','端'].every(jp=>r.entries.some(x=>x.jp===jp))],
    ['上','exact',r=>r.entries.some(x=>x.senses.length>2)],
    ['経費と先輩','phrase',r=>r.entries.some(x=>x.jp==='経費')&&r.entries.some(x=>x.jp==='先輩')],
    ['私は昨日学校へ行きました。','ignored',r=>!r.entries.length],
    ['', 'ignored',r=>!r.entries.length],
  ]
  for (const [query,type,check] of scenarios) {
    const result = await lookupDictionary(query,data,jmdict)
    assert.equal(result.type,type,query)
    assert.ok(check(result),query)
  }
  assert.ok(deinflect('書きました').includes('書く'))
  assert.ok(deinflect('行った').includes('行く'))
  assert.equal(dictionarySelection('私はご飯を食べました'),'')
})

test('distinct course meanings keep their own guarded references and ambiguous English stays separate', async () => {
  const results = await lookupDictionary('異義',data,jmdict)
  assert.equal(results.entries.filter(entry=>entry.refs.length).length,2)
  assert.ok(results.entries.every(entry=>entry.refs.length<2))
  const local = [{jp:'生',kana:'せい',vi:'sinh',ref:{id:'x',level:'N1'},pos:'名詞'}, {jp:'生',kana:'せい',vi:'nguyên',ref:{id:'y',level:'N3'},pos:'形容詞'}]
  const external = [{jp:'生',kana:'せい',refs:[],vi:[],senses:[{id:'jm-a-0',pos:'noun',en:['life']}]}]
  const merged=mergeDictionaryResults(local,external)
  assert.equal(merged[0].senses.length,1)
  assert.equal(merged[1].senses.length,0)
  assert.deepEqual(dictionaryRoute(dictionaryDetailLink('N3',merged[1])),{ level:'N3',id:'y',jp:'生',kana:'せい' })
  assert.equal(dictionaryRoute('#dictionary-detail/n2/id/a/b'),undefined)
})

test('dictionary deck isolates levels, prevents duplicates and grades via FSRS with stale protection', async () => {
  const result = await lookupDictionary('経費',data,jmdict)
  const entry=result.entries[0]
  const n1=emptyDictionaryDeck(), n3=emptyDictionaryDeck()
  const now=new Date('2026-12-11T09:00:00Z')
  assert.equal(saveDictionaryCard(n1,entry,now).created,true)
  assert.equal(saveDictionaryCard(n1,entry,now).created,false)
  assert.equal(saveDictionaryCard(n3,entry,now).created,true)
  const [[key,card]]=dueDictionaryCards(n1,now)
  assert.equal(gradeDictionaryCard(n1,key,'Good',card.reps,now),true)
  assert.equal(gradeDictionaryCard(n1,key,'Easy',card.reps,now),false)
  assert.equal(dueDictionaryCards(n1,now).length,0)
  assert.equal(dueDictionaryCards(n3,now).length,1)
  assert.deepEqual(n1.events.map(({itemId, rating}) => [itemId, rating]), [[card.itemId, 'Good']])
  assert.deepEqual(n3.events,[])
  assert.equal(dueDictionaryCards(JSON.parse(JSON.stringify(n1)),new Date('2027-01-01')).length,1)
})

test('missing JMdict data does not hide installed vocabulary or fabricate a Vietnamese gloss', async () => {
  const result=await lookupDictionary('先輩',data,async()=>{throw Error('offline')})
  assert.ok(result.unavailable)
  assert.deepEqual(result.entries[0].vi,['người đi trước'])
})


test('public reference and Vietnamese data work with locked packs and retain the exact guarded ID', async () => {
  const fetcher = async url => new Response(await readFile(new URL('../public/dictionary/' + url.split('/').at(-1), import.meta.url)))
  const supplemental = createDictionarySupplement('https://fixtures.invalid/',fetcher)
  const supplement = await supplemental()
  assert.equal(supplement.catalogs.N1.length,7702)
  assert.equal(supplement.catalogs.N3.length,313)
  for (const [query, level] of [['経費','N1'], ['先輩','N3']]) {
    const result = await lookupDictionary(query, {}, jmdict, supplemental)
    const entry = result.entries.find(entry => entry.refs.some(ref => ref.level === level))
    assert.ok(entry?.vi.length && entry.senses.length, query)
    const route = dictionaryRoute(dictionaryDetailLink(level,entry))
    assert.equal(route.level,level)
    assert.ok(route.id)
    assert.equal(route.jp, query)
  }
  const onlyWordnet = await lookupDictionary('猫',{},jmdict,supplemental)
  assert.ok(onlyWordnet.entries.some(entry => entry.vi.includes('mèo') && !entry.refs.length))
  const installed = await lookupDictionary('先輩',data,jmdict,supplemental)
  assert.ok(installed.entries.some(entry=>entry.vi.includes('người đi trước')))
})

test('shared editorial meanings combine locked references for a real term while ambiguous senses stay separate', async () => {
  const supplement = createDictionarySupplement('https://fixtures.invalid/',async url =>
    new Response(await readFile(new URL('../public/dictionary/' + url.split('/').at(-1),import.meta.url))))
  const result = await lookupDictionary('上司',{},jmdict,supplement)
  const item = result.entries.find(entry => entry.vi.includes('cấp trên ở nơi làm việc'))
  assert.deepEqual(new Set(item.refs.map(ref=>ref.level)),new Set(['N1','N3']))
  const raw = await lookupDictionary('生',{},jmdict,supplement)
  assert.ok(new Set(raw.entries.map(entry=>entry.kana)).size > 1)
})
