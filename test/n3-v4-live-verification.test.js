import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { curriculumReport, progressFingerprint, liveReport } from '../src/n3-v4-live-verification.js'
import { v4RecordId } from '../src/n3-adventure-v4.js'
test('curriculum report fails closed without unlocked items and resolves known target',()=>{
 const empty=curriculumReport(new Map())
 assert.equal(empty.total,36)
 assert.equal(empty.passed,0)
 const item={id:'v-n3-mimi-006',kind:'vocabulary',jp:'先輩',kana:'せんぱい',secret:'never export'}
 const report=curriculumReport(new Map([[item.id,item]]))
 assert.equal(report.passed,1)
 assert.equal(report.rows.find(r=>r.label==='先輩').pass,true)
 assert.ok(!JSON.stringify(report).includes('never export'))
})
test('fingerprint stable across key order, changes with draft and ignores legacy records',async()=>{
 const id=v4RecordId('target-0')
 const record={stage:1,answers:{b:1,a:0},draft:['private draft'],completed:false}
 const wrap=r=>({activities:{[id]:r,legacy:{draft:['ignored']}}})
 const a=await progressFingerprint(wrap(record))
 const b=await progressFingerprint(wrap({...record,answers:{a:0,b:1}}))
 assert.deepEqual(a,b)
 assert.notEqual(a.fingerprint,(await progressFingerprint(wrap({...record,draft:['changed']}))).fingerprint)
 assert.match(a.fingerprint,/^[a-f0-9]{64}$/)
 assert.ok(!JSON.stringify(a).includes('private draft'))
})
test('report exports only allowlisted fields and never certifies live sync',async()=>{
 const oldStorage=globalThis.localStorage, oldDocument=globalThis.document
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>null}})
 globalThis.document={querySelector:()=>null}
 try{
 const report=await liveReport({byId:new Map(),data:{adventure:{},token:'secret-token',packs:{private:'secret-pack'}}})
 assert.equal(report.liveSyncVerified,false)
 assert.equal(report.curriculum.passed,0)
 assert.ok(!JSON.stringify(report).includes('secret-'))
 }finally{Object.defineProperty(globalThis,'localStorage',{configurable:true,value:oldStorage});globalThis.document=oldDocument}
})
test('Windows launcher binds loopback and selects isolated preview mode',async()=>{
 const s=await readFile(new URL('../scripts/start-v4-live.cmd',import.meta.url),'utf8')
 assert.match(s,/npm ci/)
 assert.match(s,/--mode hosted-sync-preview --host 127\.0\.0\.1/)
 assert.doesNotMatch(s,/git push|deploy|--host 0\.0\.0\.0/)
})
