import test from 'node:test'
import assert from 'node:assert/strict'
import { v4Items, v4Targets, v4RecordId, adaptV4, targetPractice, v4TaskKeys, normalizeV4Record } from '../src/n3-adventure-v4.js'
import { freshAdventureRecord, validAdventure, storeAdventureRecord, taskPassed } from '../src/n3-adventure-state.js'

test('V4 dataset counts and adapters',()=>{
  assert.equal(v4Items.size,44)
  assert.equal([...v4Items.values()].filter(x=>x.kind==='episode').length,34)
  assert.equal(v4Targets.size,36)
  for(const raw of v4Items.values()){
    const item=adaptV4(raw)
    assert.ok(item.writing.fields.length)
    for(const task of item.tasks){
      if(task.type==='branch'){
        for(let i=0;i<task.branches.length;i++)for(let j=0;j<task.branches[i].length;j++)assert.ok(taskPassed(task,[i,j]))
      }else assert.ok(taskPassed(task,task.expected))
    }
  }
  for(const label of v4Targets.keys()){
    const p=targetPractice(label)
    assert.ok(taskPassed(p.recognition,p.recognition.expected))
    assert.ok(p.production.sample)
  }
})
test('V4 record does not overwrite V3.1',()=>{
  const old={...freshAdventureRecord(),draft:['旧記録'],completed:true}
  let progress=storeAdventureRecord(undefined,'episodes','school-1',old)
  progress=storeAdventureRecord(progress,'episodes',v4RecordId('school-1'),freshAdventureRecord())
  progress=storeAdventureRecord(progress,'activities',v4RecordId('target-0'),freshAdventureRecord())
  assert.deepEqual(progress.episodes['school-1'],old)
  assert.ok(validAdventure(progress))
})

test('V4 stable task IDs preserve positional records and validate backups',()=>{
 for(const raw of v4Items.values()){
  const keys=v4TaskKeys(adaptV4(raw))
  assert.ok(keys.every(k=>typeof k==='string'&&k.length))
  assert.equal(new Set(keys).size,keys.length)
  const old={...freshAdventureRecord(),answers:{0:1},attempts:{0:1},revealed:[0],draft:['旧記録']}
  const migrated=normalizeV4Record(old,keys)
  assert.equal(migrated.answers[keys[0]],1)
  assert.deepEqual(migrated.revealed,[keys[0]])
  assert.deepEqual(migrated.draft,old.draft)
  assert.deepEqual(normalizeV4Record(migrated,keys),migrated)
  assert.ok(validAdventure(storeAdventureRecord(undefined,raw.kind==='episode'?'episodes':'activities',v4RecordId(raw.id),migrated)))
 }
})

test('V4 sync respects reveal removal alongside independent remote stage change',async()=>{
 const {mergeProgress}=await import('../src/sync-merge.js')
 const id=v4RecordId('target-0'), key='v405-r-1'
 const record={...freshAdventureRecord(),revealed:[key]}
 const wrap=r=>({adventure:{version:1,episodes:{},activities:{[id]:r}}})
 const base=wrap(record), local=wrap({...record,revealed:[]}), remote=wrap({...record,stage:2})
 const result=mergeProgress(local,remote,base).adventure
 assert.deepEqual(result.activities[id].revealed,[])
 assert.equal(result.activities[id].stage,2)
 assert.ok(validAdventure(result))
})
