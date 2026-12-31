import test from 'node:test'
import assert from 'node:assert/strict'
import { catalogs } from '../src/curriculum.js'
import { groupEquivalentSuru } from '../src/suru-equivalents.js'
import { n1SuruPairs } from '../src/n1-suru-pairs.js'
import { enrichReviewedN1Vocabulary, reviewedN1Domains } from '../src/n1-reviewed-vocabulary.js'

test('119 reviewed redirects, retain both IDs and source records, no storage mutation',()=>{
  assert.equal(n1SuruPairs.length,119)
  assert.equal(new Set(n1SuruPairs.flat()).size,238)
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


test('legacy semantic overlays preserve independent noun senses and both IDs',()=>{
  const cases=[
    ['v-n1pdf-177dee05e134f781dfb2','v-n1pdf-edf663f0d51cd217b04c','マスター','マスター',/chủ quán/],
    ['v-n1pdf-c68dc8874d4110328074','v-n1pdf-d4836c8130f447c3dc9e','アップ','アップ',/cận cảnh/],
    ['v-n1pdf-384915ed96f69cd3d3b4','v-n1pdf-c3328fdc485bcedb8d1a','シェア','シェア',/thị phần/],
    ['v-98a34e4c4442dd381d07','v-n1pdf-7e280d2df152a7d0c2b4','試行','しこう',/thử nghiệm/],
  ]
  for(const [id,verbId,jp,kana,meaning] of cases){
    const noun={id,kind:'vocabulary',jp,kana,vi:'source',sources:[{source:'A'}],domains:['Kinh doanh']}
    const verb={id:verbId,kind:'vocabulary',jp:jp+'する',kana:kana+'する',vi:'source verb',sources:[{source:'B'}],domains:['Marketing']}
    const items=new Map([[id,noun],[verbId,verb]])
    groupEquivalentSuru(items)
    assert.match(items.get(id).vi,meaning)
    assert.equal(items.get(verbId).replacedBy,id)
    assert.equal(items.get(id).suruId,verbId)
    assert.equal(items.size,2)
    assert.deepEqual(items.get(id).sources,[{source:'A'},{source:'B'}])
    assert.deepEqual(items.get(id).domains,['Kinh doanh','Marketing'])
    assert.equal(items.get(id).collocations.length,2)
    assert.ok(items.get(id).examples[0].vi)
    const after=structuredClone([...items])
    groupEquivalentSuru(items)
    assert.deepEqual([...items],after)
  }
})

import { reviewedSuruContent } from '../src/n1-suru-reviewed-content.js'

test('all 119 suru pairs have complete bilingual semantic overlays and preserve IDs',()=>{
  const names=["汚染","企画","危惧","拒否","拒絶","誇張","誇示","固定","固執","作用","思考","試行","施行","志向","志望","志願","支援","謝罪","謝絶","取材","修行","修業","助言","助長","是正","是認","阻止","阻害","多発","妥協","妥結","治療","派遣","派生","避難","非難","悲願","否決","否認","疲労","披露","普及","負担","負傷","浮上","腐敗","武装","捕獲","募集","募金","麻痺","魅惑","露呈","ケア","シェア","アップ","カット","キャッチ","ダウン","パンク","ガイド","リード","デビュー","オーケー","オーダー","アピール","サポート","ディベート","マスター","キャンセル","コメント","カウント","デザイン","アクセス","ミックス","リセット","アプローチ","マッサージ","エントリー","インプット","リラックス","アドバイス","リクエスト","コントロール","ロス","ジャンプ","エラー","おどおど","ぐずぐず","のびのび","ふらふら","ぶらぶら","ぺこぺこ","ちやほや","うとうと","くよくよ","くらくら","ぞくぞく","そわそわ","わくわく","じめじめ","支持","治癒","摩擦","始末","作動","オープン","マーク","タッチ","ヒット","チェンジ","ファイル","トレード","リコール","アンケート","おろおろ","はらはら","ひやひや","セーブ"]
  assert.equal(reviewedSuruContent.size,119)
  assert.equal(new Set(names).size,119)
  for(const [index,jp] of names.entries()){
    const c=reviewedSuruContent.get(jp)
    assert.ok(c?.vi && c.en && c.note,jp)
    assert.equal(c.collocations.length,2,jp)
    assert.ok(c.collocations.every(x=>x.jp && x.vi),jp)
    assert.ok(c.examples.length && c.examples.every(x=>x.jp && x.vi),jp)
    const [id,verbId]=n1SuruPairs[index]
    const noun={id,kind:'vocabulary',jp,kana:jp,sources:[{source:'A'}]}
    const verb={id:verbId,kind:'vocabulary',jp:jp+'する',kana:jp+'する',sources:[{source:'B'}]}
    const items=new Map([[id,noun],[verbId,verb]])
    groupEquivalentSuru(items)
    assert.equal(items.get(id).vi,c.vi,jp)
    assert.equal(items.get(verbId).replacedBy,id,jp)
    assert.equal(items.size,2,jp)
    assert.deepEqual(items.get(id).sources,[{source:'A'},{source:'B'}],jp)
    const after=structuredClone([...items])
    groupEquivalentSuru(items)
    assert.deepEqual([...items],after,jp)
  }
})
