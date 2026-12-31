import test from 'node:test'
import assert from 'node:assert/strict'
import { inventoryN1Vocabulary } from '../src/n1-effective-audit.js'

test('N1 audit separates raw records, active entries, redirects and review candidates without mutation',()=>{
  const make=(id,jp,kana,extra={})=>({id,kind:'vocabulary',jp,kana,sources:[{source:'fixture'}],domains:[],...extra})
  const a=make('v-a','Ａ','あ',{domains:['Kinh doanh']})
  const b=make('v-b','A','あ',{sources:[]})
  const c=make('v-c','別','あ')
  const d=make('v-d','Aする','あする',{replacedBy:'v-a'})
  const e=make('v-e','欠','',{replacedBy:'v-missing'})
  const f=make('v-f','','')
  const ctx={items:[a,b,c,d,e,f],data:{packs:{n1:{level:'N1',items:[a,b,c,d,e,f,a]},n2:{level:'N2',items:[a]}}}}
  const before=structuredClone(ctx)
  const out=inventoryN1Vocabulary(ctx)
  assert.equal(out.rawRecords,7)
  assert.equal(out.catalogRecords,6)
  assert.equal(out.activeRecords,4)
  assert.equal(out.redirects,2)
  assert.deepEqual(out.duplicateRawIds,[['v-a','v-a']])
  assert.deepEqual(out.duplicateSpellingReading,[['v-a','v-b']])
  assert.deepEqual(out.homographCandidates,[['v-a','v-b']])
  assert.deepEqual(out.homophoneCandidates,[['v-a','v-b','v-c']])
  assert.deepEqual(out.missingSourceIds,['v-b'])
  assert.deepEqual(out.missingReadingIds,['v-f'])
  assert.deepEqual(out.missingSpellingIds,['v-f'])
  assert.deepEqual(out.invalidRedirectIds,['v-e'])
  assert.deepEqual(out.untaggedIds,['v-b','v-c','v-f'])
  assert.deepEqual(out.academicReviewPendingIds,['v-a','v-b','v-c','v-f'])
  assert.deepEqual(ctx,before)
  assert.equal(JSON.stringify(out).includes('fixture'),false)
  assert.equal(JSON.stringify(out).includes('Kinh doanh'),false)
})
